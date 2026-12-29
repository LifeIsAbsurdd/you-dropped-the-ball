// Level loader (Y4), #led level editor UI, buttons & floor/plate builders
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.ac = ac;
  _C.ue = ue;
  _C.Ci = Ci;
  _C.Cd = Cd;
  _C.Fd = Fd;
  _C.HA = HA;
  _C.Qy = Qy;
  _C.Rf = Rf;
  _C.U4 = U4;
  _C.NA = NA;
  _C.WA = WA;
  _C.YA = YA;
  _C.GA = GA;
  _C.VA = VA;
  _C.KA = KA;
  _C.UA = UA;
  _C.XA = XA;
  _C.J4 = J4;
  _C.zA = zA;
  _C.jA = jA;
  _C.$A = $A;
  _C.q4 = q4;
  _C.Pf = Pf;
  _C.is = is;
  _C.Aa = Aa;
  _C.JA = JA;
  _C.Fi = Fi;
  _C.Dd = Dd;
  _C.lu = lu;
  _C.ic = ic;
  _C.Z4 = Z4;
  _C.ss = ss;
  _C.tw = tw;

function ac() {
    ((_C.pn = JSON.parse(JSON.stringify(_C.B))), (_C.vl = !0), (_C.jo.style.display = "block"), _C._4());
  }

function ue() {
    ((_C.vl = !1), (_C.jo.style.display = "none"));
  }

(_C.oa.addEventListener("pointerdown", (t) => {
    t.stopPropagation();
    const e = _C.getHudButtons().find((n) => n.act === "gear");
    e && (_C.Yi = { x: e.x + e.w / 2, y: e.y + e.h / 2 });
  }),
    _C.oa.addEventListener("pointerup", () => {
      _C.Yi = null;
    }),
    _C.oa.addEventListener("click", (t) => {
      (t.stopPropagation(), _C.Kf(), _C.vl ? _C.ue() : _C.ac());
    }),
    _C.jo.addEventListener("pointerdown", (t) => t.stopPropagation()),
    _C.jo.addEventListener("click", (t) => {
      t.stopPropagation();
      const e = t.target.closest("b");
      if (!e) return;
      (e.dataset.k !== "snd" || !_C.Ot.sound) && _C.Kf();
      const n = e.dataset.k,
        l = +e.dataset.d,
        o = +e.dataset.i;
      if (n === "w") _C.pn.ball.weight = _C.at(_C.Or(_C.pn.ball.weight + 0.25 * l), -1, 10);
      else if (n === "wr")
        ((_C.pn.water = _C.pn.water || { resistance: 0.5 }),
          (_C.pn.water.resistance = _C.at(_C.Or(_C.pn.water.resistance + 0.25 * l), 0, 1)));
      else if (n === "gap") _C.pn.layerGap = _C.at(_C.Or((_C.pn.layerGap != null ? _C.pn.layerGap : 3) + 0.25 * l), 1, 8);
      else if (n === "n") _C.pn.balls = _C.at(_C.pn.balls + l, 1, 20);
      else if (n === "T") _C.pn.layers[o].T = _C.at(_C.Or(_C.pn.layers[o].T + 0.25 * l), 1, 10);
      else if (n === "S") _C.pn.layers[o].S = _C.at(_C.Or(_C.pn.layers[o].S + 0.25 * l), 0, 10);
      else if (n === "add") _C.pn.layers.length < 6 && _C.pn.layers.push({ T: 1, S: 1 });
      else if (n === "del") _C.pn.layers.length > 1 && _C.pn.layers.pop();
      else if (n === "reset") _C.pn = _C.getLevelConfig(_C.levelIndex, !1);
      else if (n === "close") {
        _C.ue();
        return;
      } else if (n === "skin") _C.setBallSkin(e.dataset.s);
      else if (n === "layout") _C.R5(e.dataset.s);
      else if (n === "bank") {
        (_C.ue(), _C.nr("newgame"));
        return;
      } else if (n === "home") {
        (_C.ue(), _C.lh());
        return;
      } else if (n === "restart") {
        (_C.ue(), _C.m2());
        return;
      } else if (n === "cam") {
        ((_C.cameraMode = _C.cameraMode === "always" ? "never" : "always"), _C.cameraMode === "never" && ((_C.Wo = null), (_C.Cl = !1)));
        try {
          localStorage.setItem(_C.eh, _C.cameraMode);
        } catch {}
      } else if (n === "snd") ((_C.Ot.sound = !_C.Ot.sound), _C.Gi(), _C.Ot.sound ? (_C.ensureAudioContext(), (_C.dt += 1), _C.playSfxCue("coin")) : _C.stopAmbientLoop());
      else if (n === "vol")
        ((_C.Ot.vol = _C.at(Math.round((_C.Ot.vol + 0.1 * l) * 10) / 10, 0, 1)),
          l > 0 && _C.Ot.vol > 0 && (_C.Ot.sound = !0),
          _C.Gi(),
          _C.ensureAudioContext(),
          (_C.dt += 1),
          _C.playSfxCue("clink", 0.8));
      else if (n === "shk") ((_C.Ot.shake = !_C.Ot.shake), _C.Gi());
      else if (n === "vib") {
        if (((_C.Ot.vib = !_C.Ot.vib), _C.Gi(), _C.Ot.vib && navigator.vibrate))
          try {
            navigator.vibrate(20);
          } catch {}
      } else if (n === "dlv") _C.Rd = _C.at(_C.Rd + l, 1, _C.dn);
      else if (n === "dsky") ((_C.Cs = _C.at(_C.Fl() + l, 0, _C.Fa.length - 1)), _C.Gu(!1));
      else if (n === "dskya") ((_C.Cs = null), _C.Gu(!1));
      else if (n === "dsktr") {
        (_C.ue(), _C.Eh());
        return;
      } else if (n === "dreq" || n === "drnext" || n === "drprev") {
        (_C.ue(), _C.c0({ dreq: "req", drnext: "rnext", drprev: "rprev" }[n]));
        return;
      } else if (n === "dboss" || n === "dbnext" || n === "dbprev") {
        (_C.ue(), _C.c0({ dboss: "boss", dbnext: "bossnext", dbprev: "bossprev" }[n]));
        return;
      } else if (n === "dnext" || n === "dplay") {
        (_C.ue(), _C.c0(n === "dnext" ? "next" : "play"));
        return;
      } else if (n === "dmap" || n === "dreseed" || n === "dgo" || n === "dexit") {
        (_C.ue(),
          (n === "dgo" || n === "dmap") && (_C.Cs = null),
          _C.c0({ dmap: "map", dreseed: "reseed", dgo: "go", dexit: "exit" }[n], _C.Rd));
        return;
      } else if (n === "dlaser") ((_C.Qn = !_C.Qn), (_C.di = _C.Qn), _C.Is());
      else if (n === "dcash" || n === "dballs" || n === "ditems")
        _C.c0({ dcash: "cash", dballs: "balls", ditems: "items" }[n]);
      else if (n === "apply") {
        ((_C.B = _C.pn), _C.ue(), _C.rebuildLevelPhysics());
        return;
      }
      _C._4();
    }));

const Y4 = window.YDTB_LEVELS_11_19 || [];

Y4.forEach((t, e) => {
    const n = JSON.parse(t.slice(6));
    _C.Hn.push({
      name: "L" + (11 + e) + ": " + String(n.name).toUpperCase(),
      lvl: 10 + e,
      cfg: () => {
        const l = _C.Rf(_C.is(t));
        return (delete l.editor, JSON.parse(JSON.stringify(l)));
      },
    });
  });

function Ci(t) {
    const e = t === !0 || t === "map";
    ((_C.Se = !0),
      (_C.Ue = e),
      (_C.te = null),
      (_C.Xe = null),
      (_C.currentScreen = null),
      (_C.K = null),
      _C.Kl(),
      (_C.runBank = Math.max(_C.runBank, 5e3)),
      e ? _C.startLevel(9) : t === "req" ? _C.$o(0) : t === "boss" ? _C.Ii(0) : _C.startLevel(0),
      (_C.R.menu = _C.R.menu || []).push(e ? "dev map" : t === "req" ? "dev req" : t === "boss" ? "dev boss" : "dev build"));
  }

_C.kr = null;
_C.Ed = 0;
_C.jy = null;

_C.Tf = _C.Oe + "v90.led.draft";
const G4 = _C.Oe + "v90.led.drafts";
_C.eu = "YDTB1:";
_C.kl = 105.25;
_C.Pd = 489.5 - 105.25;
const $y = (t) => Math.round(t * 100) / 100;
const qt = {
      x: ["x", "X", 0, 288, 1],
      y: ["y", "Y", 110, 4e3, 1],
      val: ["value", "VALUE $", 0, 1e5, 5],
      len: ["len", "LENGTH", 8, 288, 2],
      tilt: ["tilt", "TILT", -1.5, 1.5, 0.05],
      ang: ["ang", "ANGLE", -1.5, 1.5, 0.05],
      hp: ["hp", "HITS", 1, 40, 1],
      P: ["P", "PERIOD S", 0.5, 20, 0.1],
      ph: ["ph", "PHASE", 0, 6.3, 0.1],
      W: ["W", "WEIGHT", 0.5, 10, 0.25],
      S: ["S", "STRENGTH", 0.5, 10, 0.25],
      T: ["T", "WALL", 1, 10, 0.25],
      w: ["w", "WIDTH", 10, 288, 2],
      h: ["h", "HEIGHT", 4, 400, 2],
    };
const ze = [qt.x, qt.y];
_C.Ma = {
      pane: {
        c: "g",
        n: "PANE",
        f: [
          qt.y,
          ["hits", "HITS", 1, 60, 1],
          ["T", "THICKNESS", 1, 10, 0.25],
          ["metal", "METAL", "b"],
          ["boss", "BOSS PANE", "b"],
          ["jack", "JACKPOT $", 0, 1e5, 25],
        ],
        mv: "pane",
      },
      dpane: {
        c: "g",
        n: "GLASS PIECE",
        f: [...ze, qt.len, ["th", "THICK", 4, 20, 1], qt.tilt, qt.hp, ["grp", "GROUP", 1, 9, 1]],
      },
      cup: {
        c: "t",
        n: "CUP",
        fl: 1,
        f: [
          qt.x,
          ["scale", "SIZE", 0.5, 2.5, 0.05],
          ["hits", "HITS", 1, 99999, 1],
          qt.val,
          qt.W,
          qt.S,
          qt.T,
          ["jack", "JACKPOT CUP", "b"],
        ],
        mv: "cup",
      },
      bowl: {
        c: "t",
        n: "BOWL",
        fl: 1,
        f: [
          qt.x,
          ["w", "WIDTH", 30, 200, 2],
          ["d", "DEPTH", 12, 80, 1],
          ["t", "RIM", 3, 10, 1],
          ["pal", "COLOR", [0, 1, 2]],
          ["hits", "HITS", 1, 99999, 1],
          qt.val,
          qt.W,
          qt.S,
          qt.T,
        ],
        mv: "cup",
      },
      vessel: { c: "t", n: "VESSEL", fl: 1, f: [qt.x, ["v", "TYPE", ["bucket", "vase", "jar"]], qt.val] },
      shot: { c: "t", n: "SHOT GLASS", f: [...ze, qt.val, ["float", "FLOATS", "b"], ["onFloor", "ON FLOOR", "b"]] },
      hippo: { c: "t", n: "HIPPO", f: [...ze, qt.val, ["face", "FACING", [1, -1]], ["floor", "ON FLOOR", "b"]] },
      piggy: { c: "t", n: "PIGGY BANK", f: [...ze, qt.hp, qt.val], mv: "obj" },
      diamond: {
        c: "t",
        n: "DIAMOND",
        f: [...ze, ["hw", "HALF W", 6, 20, 0.5], ["hh", "HALF H", 8, 24, 0.5], qt.hp, qt.val],
      },
      ring: { c: "t", n: "RING", f: [...ze, ["rw", "SIZE", 10, 30, 0.5], qt.val] },
      slot: { c: "t", n: "SLOT", f: [...ze, qt.val] },
      wheel: { c: "t", n: "COLOR WHEEL", f: [...ze] },
      star: { c: "t", n: "STAR", f: [...ze, qt.val] },
      paddle: {
        c: "p",
        n: "PADDLE",
        f: [
          ...ze,
          qt.len,
          qt.tilt,
          ["sticky", "GOO", "b"],
          ["fan", "FAN", "b"],
          ["fanK", "FAN POWER", 1, 10, 0.5],
          ["fanOn", "FAN ON S", 0, 6, 0.1],
          ["fanOff", "FAN OFF S", 0, 6, 0.1],
        ],
        mv: "obj",
      },
      slab: { c: "p", n: "SLAB", f: [...ze, qt.len, ["h", "THICK", 4, 30, 1], qt.tilt] },
      ice: { c: "p", n: "ICE", f: [...ze, qt.len, qt.ang] },
      rotor: { c: "p", n: "ROTOR", f: [...ze, ["len", "LENGTH", 20, 200, 2]] },
      conveyor: { c: "p", n: "CONVEYOR", f: [...ze, qt.len, ["belt", "BELT SPEED", -4, 4, 0.1]] },
      trapdoor: { c: "p", n: "TRAPDOOR", f: [...ze, qt.len, ["s", "OPENS", [1, -1]], qt.P, qt.ph] },
      pendulum: {
        c: "p",
        n: "PENDULUM",
        f: [...ze, ["L", "ROPE", 20, 120, 1], ["A", "SWING", 0.1, 1.5, 0.05], qt.P, qt.ph],
      },
      spinner: {
        c: "p",
        n: "SPINNER",
        f: [
          ...ze,
          ["R", "RADIUS", 8, 40, 0.5],
          ["bars", "BARS", [1, 2]],
          ["w", "SPIN", -0.15, 0.15, 0.005],
          ["sticky", "GOO", "b"],
        ],
      },
      ghost: { c: "p", n: "GHOST PANE", f: [...ze, qt.len, qt.hp], mv: "obj" },
      round: { c: "b", n: "BUMPER", f: [...ze, ["r", "RADIUS", 4, 20, 0.5]], mv: "obj" },
      pad: { c: "b", n: "PAD", f: [...ze, ["len", "LENGTH", 10, 80, 1], qt.ang] },
      shark: { c: "h", n: "SHARK", f: [...ze, qt.hp, qt.val], mv: "objreq" },
      megalodon: { c: "h", n: "BIG SHARK", f: [...ze, qt.hp, qt.val], mv: "objreq" },
      hole: { c: "h", n: "BLACK HOLE", f: [...ze], mv: "obj" },
      spikes: { c: "h", n: "SPIKES", f: [...ze, qt.w] },
      pool: { c: "h", n: "ACID POOL", f: [...ze, qt.w, ["d", "DEPTH", 6, 40, 1], ["hp", "BURN", 0.2, 5, 0.1]] },
      goo: { c: "h", n: "GOO", f: [...ze, qt.w] },
      magnet: {
        c: "h",
        n: "MAGNET",
        f: [...ze, ["R", "REACH", 20, 120, 1], ["on", "ON S", 0.2, 6, 0.1], ["off", "OFF S", 0, 6, 0.1]],
      },
      vent: { c: "h", n: "VENT", f: [...ze, qt.w, qt.h, ["s", "BLOWS", [1, -1]]] },
      flip: { c: "h", n: "FLIP ZONE", f: [...ze, qt.w, qt.h] },
      geyser: {
        c: "h",
        n: "GEYSER",
        f: [...ze, ["w", "WIDTH", 10, 60, 1], qt.h, ["on", "ON S", 0.2, 6, 0.1], ["off", "OFF S", 0, 6, 0.1], qt.ph],
      },
      pup: { c: "u", n: "POWER-UP", f: [...ze, ["typ", "TYPE", ["acid", "heavy", "ball"]]] },
      gold: { c: "u", n: "GOLD BALL", f: [...ze] },
      splitter: { c: "u", n: "SPLITTER", f: [...ze] },
      worm: { c: "u", n: "WORMHOLE", f: [...ze, ["pair", "PAIR", 1, 9, 1]] },
      portal: { c: "u", n: "PORTAL", f: [...ze, ["x2", "EXIT X", 0, 288, 1], ["y2", "EXIT Y", 110, 4e3, 1]] },
      raw: { c: "r", n: "OTHER", f: [...ze] },
    };
_C.DA = () => ({ ax: "x", A: 40, P: 4, ph: 0 });
_C.Jy = [
      [
        "GLASS",
        [
          ["pane", "PANE", { hits: 4, T: 5 }],
          ["metal", "METAL PANE", { _t: "pane", hits: 20, T: 5, metal: !0 }],
          ["bosspane", "BOSS PANE", { _t: "pane", hits: 8, T: 6, boss: !0, jack: 250 }],
          ["dpane", "GLASS PIECE", { len: 40, th: 8, tilt: 0, hp: 6, grp: 1 }],
        ],
      ],
      [
        "TARGETS",
        [
          ["cup", "CUP", { scale: 1, value: 30, W: 3, S: 4, T: 5 }],
          ["bowl", "BOWL", { w: 64, d: 28, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 40 }],
          ["bucket", "BUCKET", { _t: "vessel", v: "bucket", value: 30 }],
          ["vase", "VASE", { _t: "vessel", v: "vase", value: 55 }],
          ["jar", "JAR", { _t: "vessel", v: "jar", value: 40 }],
          ["shot", "SHOT GLASS", { value: 60 }],
          ["fshot", "FLOAT SHOT", { _t: "shot", value: 60, float: !0 }],
          ["hippo", "HIPPO", { value: 45, face: 1 }],
          ["piggy", "PIGGY BANK", { hp: 5, value: 80 }],
          ["diamond", "DIAMOND", { hw: 11, hh: 15, hp: 6, value: 500 }],
          ["ring", "RING", { rw: 18, value: 15 }],
          ["slot", "SLOT", { value: 25 }],
          ["wheel", "COLOR WHEEL", {}],
          ["star", "STAR", { value: 5 }],
          [
            "jackcup",
            "JACKPOT CUP",
            { _t: "cup", scale: 0.9, value: 80, W: 3, S: 5, T: 6, jack: !0, move: { A: 70, P: 3.85, ph: 0 } },
          ],
        ],
      ],
      [
        "PLATFORMS",
        [
          ["paddle", "PADDLE", { len: 50, tilt: 0 }],
          ["mpaddle", "MOVING PADDLE", { _t: "paddle", len: 50, tilt: 0, mv: { ax: "x", A: 60, P: 4, ph: 0 } }],
          ["fan", "FAN PADDLE", { _t: "paddle", len: 42, tilt: 0, fan: !0, fanK: 6 }],
          ["gpaddle", "GOO PADDLE", { _t: "paddle", len: 46, tilt: 0, sticky: !0 }],
          ["slab", "SLAB", { len: 80, h: 10, tilt: 0 }],
          ["ice", "ICE", { len: 56, ang: 0.3 }],
          ["rotor", "ROTOR", { len: 80 }],
          ["conveyor", "CONVEYOR", { len: 64, belt: 1.6 }],
          ["trapdoor", "TRAPDOOR", { len: 48, s: 1, P: 4, ph: 0 }],
          ["pendulum", "PENDULUM", { L: 50, A: 0.75, P: 3, ph: 0 }],
          ["spinner", "SPINNER", { R: 20, bars: 1, w: 0.04 }],
          ["ghost", "GHOST PANE", { len: 40, hp: 6, mv: { ax: "x", A: 40, P: 4, ph: 0 } }],
        ],
      ],
      [
        "BUMPERS",
        [
          ["round", "BUMPER", { r: 9 }],
          ["mround", "MOVING BUMPER", { _t: "round", r: 8, mv: { ax: "x", A: 40, P: 3.5, ph: 0 } }],
          ["pad", "PAD", { len: 32, ang: 0.5 }],
        ],
      ],
      [
        "HAZARDS",
        [
          ["shark", "SHARK", { hp: 2, value: 25, mv: { ax: "x", A: 200, P: 4, ph: 0 } }],
          ["megalodon", "BIG SHARK", { hp: 5, value: 150, mv: { ax: "x", A: 200, P: 4, ph: 0 } }],
          ["hole", "BLACK HOLE", {}],
          ["spikes", "SPIKES", { w: 40 }],
          ["pool", "ACID POOL", { w: 56, d: 16, hp: 1.2 }],
          ["goo", "GOO", { w: 48 }],
          ["magnet", "MAGNET", { R: 56, on: 2, off: 1.3 }],
          ["vent", "VENT", { w: 70, h: 70, s: 1 }],
          ["flip", "FLIP ZONE", { w: 80, h: 50 }],
          ["geyser", "GEYSER", { w: 22, h: 100, on: 2.2, off: 1.6, ph: 0 }],
        ],
      ],
      [
        "POWER-UPS",
        [
          ["acid", "ACID BALLOON", { _t: "pup", typ: "acid" }],
          ["heavy", "HEAVY BALL", { _t: "pup", typ: "heavy" }],
          ["extra", "+1 BALL", { _t: "pup", typ: "ball" }],
          ["gold", "GOLD BALL", {}],
          ["splitter", "SPLITTER", {}],
          ["worm", "WORMHOLE PAIR", { pair: 1 }],
          ["portal", "PORTAL", {}],
        ],
      ],
    ];
_C.Od = {};

for (const [, t] of _C.Jy) for (const [e, n, l] of t) _C.Od[e] = { id: e, n, _t: l._t || e, p: l };

_C.V4 = {
    g: ["rgba(150,210,235,0.55)", "rgb(200,240,255)"],
    t: ["rgba(236,190,90,0.45)", "rgb(255,220,130)"],
    p: ["rgba(150,120,90,0.7)", "rgb(220,190,150)"],
    b: ["rgba(230,100,170,0.55)", "rgb(255,170,220)"],
    h: ["rgba(230,80,60,0.5)", "rgb(255,150,130)"],
    u: ["rgba(90,210,120,0.5)", "rgb(170,255,190)"],
    r: ["rgba(140,140,150,0.5)", "rgb(210,210,220)"],
  };

_C.$ = {
    open: !1,
    doc: null,
    sel: null,
    tool: null,
    cat: 0,
    undo: [],
    camY: 0,
    sheet: null,
    msg: null,
    nid: 1,
    drag: null,
    saveT: 0,
  };

function Cd() {
    return {
      fmt: "ydtb-level",
      v: 1,
      name: "MY LEVEL",
      lv: 11,
      len: 1.5,
      balls: 5,
      bank: 2e3,
      debt: 80,
      weight: 1,
      res: 0.5,
      grid: 8,
      waterH: null,
      wind: null,
      wzone: null,
      els: [
        { _t: "pane", y: 220, hits: 4, T: 5 },
        { _t: "pane", y: 380, hits: 6, T: 5 },
        { _t: "cup", x: 64, scale: 1, value: 30, W: 3, S: 4, T: 5 },
        { _t: "bowl", x: 210, w: 64, d: 28, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 40 },
      ],
    };
  }

_C.la = (t) => Math.round((_C.kl + _C.Pd * t.len) * 2) / 2;

function Fd(t) {
    for (const e of t.els) e.id || (e.id = _C.$.nid++);
    return t;
  }

function HA(t, e) {
    const n = _C.at(+t.T || 5, 1, 10),
      l = (+t.hits || 1) / (2.75 + 0.25 * n);
    return _C.Ss({ T: n, S: l }, (e && e.weight) || 1) / 2;
  }

function Qy(t) {
    return t.els.filter((e) => e._t === "pane").sort((e, n) => e.y - n.y);
  }

function Rf(t) {
    const e = _C.kl,
      n = _C.la(t),
      l = t.weight || 1,
      o = Qy(t);
    let i,
      c,
      s = [],
      f,
      u = !1;
    if (o.length) {
      i = o.map((A) => {
        const T = _C.at(+A.T || 5, 1, 10),
          C = { T, S: Math.max(0.01, (+A.hits || 1) / (2.75 + 0.25 * T)) };
        return (A.metal && (C.metal = !0), A.boss && ((C.boss = !0), (C.jack = +A.jack || 0)), C);
      });
      const k = i.map((A) => _C.Ss(A, l) / 2);
      let v = Math.max(e + 20, o[0].y);
      c = v - e;
      for (let A = 1; A < o.length; A++) {
        const T = Math.max(v + k[A - 1] + 4, o[A].y);
        (s.push(+(T - v - k[A - 1]).toFixed(2)), (v = T));
      }
      f = v + k[k.length - 1];
    } else ((i = [{ T: 1, S: 0 }]), (c = 370 - e), (f = 373.5), (u = !0));
    const d = Math.round((f + 10) * 2) / 2,
      h = Math.max(n, d + 40),
      y = (k) => {
        let v = -1,
          A = 1e9;
        return (
          o.forEach((T, C) => {
            const H = Math.abs(T.y - k);
            H < A && ((A = H), (v = C));
          }),
          v
        );
      },
      x = [],
      g = [],
      b = [];
    for (const k of t.els) {
      const v = Q4(k);
      if (k._t !== "pane") {
        if (k._t === "cup" || k._t === "bowl") {
          x.push(v);
          continue;
        }
        if (k._t === "round" || k._t === "pad") {
          g.push(v);
          continue;
        }
        if (k._t === "raw") {
          b.push(v);
          continue;
        }
        if (k._t === "spikes" || k._t === "pool" || k._t === "goo") {
          const A = y(k.y);
          if (A < 0) continue;
          v.pane = A;
        }
        (k._t === "hippo" && k.floor && (v.y = h - _C.$d), b.push(v));
      }
    }
    const m = {
      name: (t.name || "MY LEVEL").toUpperCase(),
      lvl: t.lv | 0 || 11,
      design: !0,
      editor: !0,
      goal: +t.debt || 0,
      debt: +t.debt || 0,
      ball: { weight: l },
      balls: Math.max(1, t.balls | 0),
      layerGap: 3,
      world: { fall: c, waterDepth: h - d },
      gaps: s,
      layers: i,
      hideAir: u,
      cups: x,
      bumpers: g,
      objs: b,
      lengthK: t.len,
      complexity: +((i.length + x.length + b.length) / _C.bn.p1).toFixed(2),
      attrs: { budget: 0, spent: 0, count: 0, list: [] },
    };
    return (
      o.some((k) => k.mv) &&
        (m.paneMv = o.map((k) => (k.mv ? { A: +k.mv.A || 0, P: +k.mv.P || 4, ph: +k.mv.ph || 0 } : null))),
      t.waterH != null
        ? ((m.noWater = !1),
          (m.water = { resistance: +t.res }),
          (m.waterH = _C.at(+t.waterH, 10, h - d)),
          (m.waterTop = !0))
        : ((m.noWater = !0), (m.water = { resistance: +t.res })),
      t.wind && (m.wind = { k: +t.wind.k || 1, P: +t.wind.P || 7, gust: +t.wind.gust || 2.5, ph: 0, seed: 7 }),
      t.wzone &&
        (m.wzone = { top: +t.wzone.top, bot: +t.wzone.bot, gust: +t.wzone.gust, pause: +t.wzone.pause, k: +t.wzone.k }),
      x.some((k) => k.jack) && (m.jackpot = !0),
      m
    );
  }

const BA = 'YDTB1:{"fmt":"ydtb-level","v":1,"name":"MY LEVEL","lv":11,"len":1.5,"balls":5,"bank":0,"debt":80,"weight":1,"res":0.5,"grid":8,"waterH":248,"wind":null,"wzone":null,"panes":[{"hits":10,"T":5,"y":136},{"hits":4,"T":5,"y":168}],"cups":[{"x":56,"scale":1,"value":30,"W":3,"S":4,"T":5},{"kind":"bowl","x":208,"w":80,"d":39,"t":5,"pal":1,"W":4.5,"S":4.5,"T":5,"value":40}],"bumpers":[{"kind":"round","r":9,"x":192,"y":392},{"kind":"round","r":9,"x":144,"y":384},{"kind":"round","r":9,"x":200,"y":328},{"kind":"round","r":9,"x":272,"y":496},{"kind":"round","r":18,"x":80,"y":368},{"kind":"round","r":9,"x":24,"y":400},{"kind":"round","r":9,"x":96,"y":424},{"kind":"round","r":9,"x":152,"y":464},{"kind":"round","r":9,"x":248,"y":448},{"kind":"round","r":9,"x":184,"y":512},{"kind":"round","r":9,"x":144,"y":568}],"objs":[{"k":"paddle","len":74,"tilt":0,"mv":{"ax":"x","A":60,"P":4,"ph":0},"x":44,"y":219}]}';
_C.Id = { vplate: 1, vdiv: 1, vbtn: 1 };

let K4 = !1;

const nu = { R: "236,86,74", G: "98,212,114", Y: "246,206,76", B: "90,156,250", "+": "226,242,250" },
    Zt = {
      chuteVy: 1.2,
      pitch: 48,
      dw: 18,
      ew: 9,
      wallH: 40,
      plateH: 12,
      openMs: 850,
      wrongMs: 900,
      hitMs: 650,
      flashMs: 320,
    };

let Sl = {
      name: "COLOR VAULT",
      len: 3.5,
      balls: 9,
      debt: 155,
      prize: 160,
      bonus: 3,
      floors: [
        { top: 405, socks: ["G", "Y", "R", "B", "G", "+"], seq: ["R", "G"] },
        { top: 805, socks: ["B", "R", "Y", "G", "B", "Y"], seq: ["Y", "B", "R"] },
        { top: 1205, socks: ["Y", "G", "B", "R", "G", "B"], seq: ["G", "R", "Y"] },
      ],
      slabs: [
        { x: 195, y: 345, len: 63.2, tilt: 2.82, h: 8 },
        { x: 33, y: 512.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 120, y: 530, len: 44.7, tilt: 2.678, h: 8 },
        { x: 223, y: 572.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 257, y: 532.5, len: 55.9, tilt: 2.678, h: 8 },
        { x: 33, y: 912.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 120, y: 930, len: 44.7, tilt: 2.678, h: 8 },
        { x: 223, y: 972.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 257, y: 932.5, len: 55.9, tilt: 2.678, h: 8 },
        { x: 60, y: 1347.5, len: 153.1, tilt: 0.67, h: 16 },
        { x: 228, y: 1347.5, len: 153.1, tilt: 2.472, h: 16 },
        { x: 116, y: 1410, len: 36, tilt: 1.571, h: 8 },
        { x: 172, y: 1410, len: 36, tilt: 1.571, h: 8 },
      ],
      bumpers: [],
    },
    ou = null;

function ti() {
    return (
      (!ou || ou.objs !== _C.boardObjects) &&
        (ou = {
          objs: _C.boardObjects,
          fl: Sl.floors.map(() => ({
            prog: 0,
            open: !1,
            openT: -1e9,
            wrongT: -1e9,
            hitJ: -1,
            hitT: -1e9,
            openF: null,
            chJ: -1,
            chT: -1e9,
          })),
          bonusUsed: !1,
          btn: !1,
          btnT: -1e9,
          btnF: null,
          log: [],
        }),
      ou
    );
  }

function U4() {
    const t = Sl,
      e = Math.round((_C.kl + _C.Pd * t.len) * 2) / 2,
      n = {
        fmt: "ydtb-level",
        v: 1,
        name: t.name,
        lv: 10,
        len: t.len,
        balls: t.balls,
        bank: 0,
        debt: t.debt,
        weight: 1,
        res: 0.5,
        grid: 8,
        waterH: null,
        wind: null,
        wzone: null,
        panes: [],
        cups: [],
        bumpers: t.bumpers.map((o) => ({ kind: "round", r: o.r || 9, x: o.x, y: o.y })),
        objs: t.slabs.map((o) => ({ k: "slab", len: o.len, h: o.h || 8, tilt: o.tilt || 0, x: o.x, y: o.y })),
      },
      l = _C.Rf(_C.is(_C.eu + JSON.stringify(n)));
    return (
      delete l.editor,
      (l.name = t.name),
      (l.lvl = 10),
      (l.vault = !0),
      t.floors.forEach((o, i) => {
        l.objs.push({ k: "vplate", fl: i, x: 144, y: o.top + Zt.wallH + Zt.plateH / 2, len: 288, h: Zt.plateH });
        for (let c = 0; c <= 6; c++) {
          const s = c === 0 || c === 6,
            f = s ? Zt.ew : Zt.dw,
            u = c === 0 ? f / 2 : c === 6 ? 288 - f / 2 : c * Zt.pitch;
          l.objs.push({ k: "vdiv", fl: i, d: c, x: u, y: o.top + Zt.wallH / 2, w: f, h: Zt.wallH });
        }
      }),
      l.objs.push({ k: "vbtn", x: 144, y: e - 5 }),
      JSON.parse(JSON.stringify(l))
    );
  }

function NA(t) {
    return t.k === "vplate"
      ? [["r", 0, 0, t.len, t.h]]
      : t.k === "vdiv"
        ? [
            ["r", 0, 0, t.w, t.h],
            ["c", 0, -t.h / 2, t.w / 2],
          ]
        : t.k === "vbtn"
          ? [
              ["r", 0, 0, 48, 10],
              ["r", 0, -8, 40, 6],
            ]
          : null;
  }

function Ef(t) {
    if (!(!_C.ut || !_C.Ot.sound))
      try {
        t === "ok"
          ? (_C.playToneOsc(880, 0.09, 0.09, "square"), _C.playToneOsc(1319, 0.13, 0.08, "square", 0.07))
          : t === "wrong"
            ? (_C.playToneOsc(233, 0.16, 0.11, "square"), _C.playToneOsc(156, 0.26, 0.11, "square", 0.13))
            : t === "open"
              ? ([392, 523, 659, 784].forEach((e, n) => _C.playToneOsc(e, 0.32, 0.09, "triangle", n * 0.08)),
                _C.playNoiseBurst(0.7, "lowpass", 420, 0.8, 0.22, 0.28))
              : t === "bonus"
                ? (_C.playToneOsc(660, 0.08, 0.09, "square"),
                  _C.playToneOsc(990, 0.1, 0.09, "square", 0.07),
                  _C.playToneOsc(1320, 0.16, 0.09, "square", 0.14))
                : t === "dud"
                  ? _C.playToneOsc(300, 0.12, 0.06, "sine", 0, 200)
                  : t === "btn" &&
                    (_C.playNoiseBurst(0.05, "bandpass", 2200, 2, 0.3),
                    [523, 659, 784, 1047].forEach((e, n) => _C.playToneOsc(e, 0.35, 0.11, "triangle", 0.05 + n * 0.09)));
      } catch {}
  }

function WA(t, e, n) {
    const l = ti(),
      o = Sl;
    for (let i = 0; i < o.floors.length; i++) {
      const c = l.fl[i],
        s = o.floors[i].top,
        f = s + Zt.wallH;
      if (c.open) {
        if (!((t.vch | 0) & (1 << i)) && n > f - 10 && n < f + 10 && e > 0 && e < 288) {
          const u = _C.at(Math.floor(e / Zt.pitch), 0, 5),
            d = Ld(u) + qy(u) / 2;
          ((t.vch = t.vch | 0 | (1 << i)),
            _C.ot.setPosition(t, { x: d, y: Math.max(n, f - 4) }),
            _C.ot.setVelocity(t, { x: 0, y: Zt.chuteVy }),
            _C.ot.setAngularVelocity(t, 0),
            (c.chJ = u),
            (c.chT = performance.now()),
            l.log.push({ f: _C.simFrame, fl: i, j: u, chute: !0 }));
        }
        X4(t, e, n, s);
        continue;
      }
      if (n > s + Zt.wallH - 16 && n < s + Zt.wallH + 6) {
        const u = _C.at(Math.floor(e / Zt.pitch), 0, 5);
        return (_C.Hs(t, "VAULT"), _A(i, u), !0);
      }
      X4(t, e, n, s);
      break;
    }
    if (!l.btn && l.fl.every((i) => i.open) && Math.abs(e - 144) < 22 && n > _C.xt - 16 - _C.Et - 3 && n < _C.xt) {
      ((l.btn = !0),
        (l.btnT = performance.now()),
        (l.btnF = _C.simFrame),
        l.log.push({ f: _C.simFrame, btn: !0 }),
        Ef("btn"),
        _C.awardBonusMoney(o.prize, 144, _C.xt - 46, "VAULT OPEN!"),
        _C.de.length && _C.de[_C.de.length - 1].txt[0] === "+" && _C.de.pop());
      for (let i = 0; i < 22; i++)
        _C.At.push({
          t: "coin",
          x: 144 + (_C._() * 2 - 1) * 8,
          y: _C.xt - 20,
          vx: (_C._() * 2 - 1) * 1.3,
          vy: -1 - _C._() * 1.6,
          life: 70,
          max: 70,
        });
    }
    return !1;
  }

function X4(t, e, n, l) {
    if (n > l - 26 && n < l - 4 && t.speed < 0.3) {
      const o = Math.round(e / Zt.pitch),
        i = e - o * Zt.pitch;
      if (o > 0 && o < 6 && Math.abs(i) < 4) {
        const c = Math.abs(i) > 0.3 ? Math.sign(i) : t.no % 2 ? 1 : -1;
        _C.ot.setVelocity(t, { x: c * 0.9, y: t.velocity.y });
      } else
        e < Zt.ew + _C.Et + 2
          ? _C.ot.setVelocity(t, { x: 0.9, y: t.velocity.y })
          : e > 288 - Zt.ew - _C.Et - 2 && _C.ot.setVelocity(t, { x: -0.9, y: t.velocity.y });
    }
  }

function _A(t, e) {
    const n = ti(),
      l = Sl,
      o = l.floors[t],
      i = n.fl[t],
      c = o.socks[e],
      s = performance.now();
    if (((i.hitJ = e), (i.hitT = s), n.log.push({ f: _C.simFrame, fl: t, j: e, c, prog: i.prog }), c === "+")) {
      n.bonusUsed
        ? Ef("dud")
        : ((n.bonusUsed = !0),
          (_C.ballsLeft += l.bonus),
          (_C.ci += l.bonus),
          (_C.zc = _C.simFrame),
          (_C.Je = { txt: "+" + l.bonus + " BALLS", t: s, col: "rgb(127,227,255)" }),
          Ef("bonus"));
      return;
    }
    c === o.seq[i.prog]
      ? (i.prog++, i.prog >= o.seq.length ? z4(t) : Ef("ok"))
      : ((i.prog = c === o.seq[0] ? 1 : 0),
        (i.wrongT = s),
        Ef("wrong"),
        (_C.Je = { txt: "WRONG ORDER", t: s, col: "rgb(240,120,110)" }));
  }

function z4(t) {
    const e = ti(),
      n = e.fl[t];
    ((n.open = !0), (n.openT = performance.now()), (n.openF = _C.simFrame));
    for (const o of _C.boardObjects) o.k === "vplate" && o.fl === t && o.body && (_C.jt.remove(_C.xe, o.body), (o.body = null));
    ((_C.Je = {
      txt: e.fl.every((o) => o.open) ? "ALL FLOORS OPEN" : "FLOOR " + (t + 1) + " OPEN",
      t: n.openT,
      col: "rgb(150,255,170)",
    }),
      Ef("open"),
      (_C.me = Math.max(_C.me, 2)));
    for (let o = 0; o < 24; o++)
      _C.At.push({
        t: "spark",
        x: _C._() * 288,
        y: Sl.floors[t].top + Zt.wallH + Zt.plateH / 2,
        vx: (_C._() * 2 - 1) * 1.2,
        vy: -_C._() * 1.2,
        life: 30 + _C._() * 20,
        max: 50,
      });
  }

const vR = (t) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));

function Ld(t) {
    return t * Zt.pitch + (t === 0 ? Zt.ew : Zt.dw / 2);
  }

function qy(t) {
    return (t + 1) * Zt.pitch - (t === 5 ? Zt.ew : Zt.dw / 2) - Ld(t);
  }

function j4(t, e, n) {
    const l = ti(),
      o = l.fl[t],
      i = Sl.floors[t];
    return n - o.wrongT < Zt.wrongMs
      ? Math.floor((n - o.wrongT) / 150) % 2
        ? ["70,30,30", 0.9]
        : ["240,90,80", 1]
      : o.open
        ? Math.floor((n - o.openT) / 110) % 2
          ? [nu[i.seq[e]], 1]
          : ["255,255,240", 1]
        : e < o.prog
          ? [nu[i.seq[e]], 1]
          : [nu[i.seq[e]], 0.28];
  }

function Zy(t, e, n) {
    const l = ti(),
      o = l.fl[t],
      i = Sl.floors[t],
      c = i.top,
      s = c + Zt.wallH;
    if (n !== "plate") {
      (_C.ctx2d.save(), (_C.ctx2d.shadowColor = "rgba(0,0,0,0)"));
      const h = (y, x, g, b, m, k = 0, v = Math.PI * 2) => {
        ((_C.ctx2d.fillStyle = m), _C.ctx2d.beginPath(), _C.ctx2d.ellipse(y, x, g, b, 0, k, v), _C.ctx2d.fill());
      };
      for (let y = 0; y < 6; y++) {
        const x = Ld(y),
          g = qy(y),
          b = i.socks[y],
          m = b === "+" && l.bonusUsed,
          k = m ? "120,126,134" : nu[b],
          v = o.hitJ === y && e - o.hitT < Zt.hitMs,
          A = v ? 1 - (e - o.hitT) / Zt.hitMs : 0,
          T = x + g / 2,
          C = o.open,
          H = C && o.chJ === y && e - o.chT < Zt.hitMs,
          I = H ? 1 - (e - o.chT) / Zt.hitMs : 0;
        _C.fillRect2d("rgba(6,8,12,0.62)", x, c - 2, g, Zt.wallH + 2);
        const D = g / 2 - 3.5,
          W = 4.2,
          z = c + 12,
          q = s - 3;
        if ((h(T + 1, s - 0.5, D + 1.5, 2.2, "rgba(0,0,0,0.45)"), C)) {
          (_C.fillRect2d("rgba(8,10,16,0.9)", T - D + 3, z, 2 * D - 6, s - z),
            _C.fillRect2d("rgba(" + k + ",0.5)", T - D + 3, z, 1.5, s - z),
            _C.fillRect2d("rgba(" + k + ",0.35)", T + D - 4.5, z, 1.5, s - z));
          for (let it = 0; it < 3; it++) {
            const rt = z + 8 + it * 7;
            ((_C.ctx2d.fillStyle = "rgba(" + k + "," + (0.35 + 0.55 * I + 0.1 * it).toFixed(2) + ")"),
              _C.ctx2d.beginPath(),
              _C.ctx2d.moveTo(T - 4, rt),
              _C.ctx2d.lineTo(T + 4, rt),
              _C.ctx2d.lineTo(T, rt + 3.5),
              _C.ctx2d.closePath(),
              _C.ctx2d.fill());
          }
          ((_C.ctx2d.fillStyle = "rgb(62,68,80)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T - D, z),
            _C.ctx2d.lineTo(T - D + 3, s),
            _C.ctx2d.lineTo(T - D + 5.5, s),
            _C.ctx2d.lineTo(T - D + 2.5, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill(),
            (_C.ctx2d.fillStyle = "rgb(46,50,60)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T + D, z),
            _C.ctx2d.lineTo(T + D - 3, s),
            _C.ctx2d.lineTo(T + D - 5.5, s),
            _C.ctx2d.lineTo(T + D - 2.5, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill());
        } else {
          ((_C.ctx2d.fillStyle = "rgb(52,57,68)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T - D, z),
            _C.ctx2d.lineTo(T - D + 3, q - 2),
            _C.ctx2d.quadraticCurveTo(T, q + 3, T + D - 3, q - 2),
            _C.ctx2d.lineTo(T + D, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill(),
            (_C.ctx2d.fillStyle = "rgb(96,104,118)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T - D + 0.8, z),
            _C.ctx2d.lineTo(T - D + 3.6, q - 2),
            _C.ctx2d.lineTo(T - D + 5, q - 1.5),
            _C.ctx2d.lineTo(T - D + 2.4, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill(),
            (_C.ctx2d.fillStyle = "rgb(34,38,46)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T + D - 0.8, z),
            _C.ctx2d.lineTo(T + D - 3.6, q - 2),
            _C.ctx2d.lineTo(T + D - 5, q - 1.5),
            _C.ctx2d.lineTo(T + D - 2.4, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill(),
            _C.ctx2d.save(),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(T - D + 2.2, z),
            _C.ctx2d.lineTo(T - D + 4.4, q - 3),
            _C.ctx2d.quadraticCurveTo(T, q + 1.5, T + D - 4.4, q - 3),
            _C.ctx2d.lineTo(T + D - 2.2, z),
            _C.ctx2d.closePath(),
            _C.ctx2d.clip(),
            _C.fillRect2d("rgb(12,14,20)", T - D, z, 2 * D, s - z));
          const it = _C.ctx2d.createLinearGradient(0, z + 6, 0, q);
          (it.addColorStop(0, "rgba(" + k + "," + (0.55 + 0.35 * A).toFixed(2) + ")"),
            it.addColorStop(1, "rgba(" + k + "," + (0.95).toFixed(2) + ")"),
            (_C.ctx2d.fillStyle = it),
            _C.ctx2d.fillRect(T - D, z + 7, 2 * D, s - z),
            _C.fillRect2d("rgba(255,255,255," + (0.18 + 0.4 * A).toFixed(2) + ")", T - D + 5, q - 5, 5, 1.5),
            _C.ctx2d.restore(),
            b === "+" &&
              _C.drawPixelText(
                m ? "USED" : "+" + Sl.bonus,
                T,
                z + 13,
                1,
                m ? "rgb(150,156,162)" : "rgb(225,246,255)",
                1,
                "S",
                2 * D - 8,
              ));
        }
        (h(T, z, D + 1.2, W + 1.2, "rgb(28,31,38)"),
          h(T, z, D + 0.4, W + 0.5, "rgb(160,168,182)"),
          h(T, z + 0.6, D - 0.6, W - 0.4, "rgb(96,104,118)"),
          h(T, z + 0.4, D - 1.8, W - 1.4, C ? "rgb(6,8,12)" : "rgb(10,12,18)"),
          C || h(T, z + 1.2, D - 2.6, W - 2.2, "rgba(" + k + ",0.35)"),
          (_C.ctx2d.fillStyle = "rgb(214,220,230)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.ellipse(T, z, D - 0.2, W, 0, Math.PI * 1.08, Math.PI * 1.55),
          _C.ctx2d.lineTo(T + (D - 1.6) * Math.cos(Math.PI * 1.55), z + (W - 0.9) * Math.sin(Math.PI * 1.55)),
          _C.ctx2d.ellipse(T, z, D - 1.6, W - 0.9, 0, Math.PI * 1.55, Math.PI * 1.08, !0),
          _C.ctx2d.closePath(),
          _C.ctx2d.fill());
      }
      _C.ctx2d.restore();
      for (let y = 0; y <= 6; y++) {
        const x = y === 0 || y === 6,
          g = x ? Zt.ew : Zt.dw,
          b = y === 0 ? g / 2 : y === 6 ? 288 - g / 2 : y * Zt.pitch,
          m = b - g / 2;
        (_C.fillRect2d("rgb(30,34,42)", m, c, g, Zt.wallH),
          _C.fillRect2d("rgb(96,104,118)", m + 1, c, g - 2, Zt.wallH),
          _C.fillRect2d("rgb(150,158,172)", m + 1, c, 1.5, Zt.wallH),
          _C.fillRect2d("rgb(60,66,78)", m + g - 2.5, c, 1.5, Zt.wallH),
          (_C.ctx2d.fillStyle = "rgb(30,34,42)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(b, c, g / 2, Math.PI, 0),
          _C.ctx2d.fill(),
          (_C.ctx2d.fillStyle = "rgb(110,118,132)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(b, c + 0.5, g / 2 - 1, Math.PI, 0),
          _C.ctx2d.fill(),
          (_C.ctx2d.fillStyle = "rgb(176,184,198)"),
          _C.ctx2d.fillRect(b - g / 4 - 1, c - g / 2 + 2.5, 2, 1.5));
        for (let k = c + 8; k < s - 4; k += 12)
          (_C.fillRect2d("rgb(40,44,52)", b - 1, k, 2, 2), _C.fillRect2d("rgb(190,196,210)", b - 1, k, 1, 1));
      }
    }
    if (n === "row") return;
    (_C.fillRect2d("rgb(30,34,42)", 0, s, 288, Zt.plateH),
      _C.fillRect2d("rgb(88,94,108)", 0, s + 1, 288, Zt.plateH - 2),
      _C.fillRect2d("rgb(150,158,172)", 0, s + 1, 288, 1.5),
      _C.ctx2d.save(),
      (_C.ctx2d.shadowColor = "rgba(0,0,0,0)"));
    for (let h = 0; h < 288; h += 8) _C.fillRect2d(h % 16 ? "rgb(34,30,26)" : "rgb(206,166,52)", h, s + Zt.plateH - 4, 8, 2.5);
    const f = i.seq.length,
      u = f * 9 + (f - 1) * 7 + 10,
      d = 144 - u / 2;
    _C.fillRect2d("rgb(18,20,26)", d, s + 1.5, u, 7);
    for (let h = 0; h < f; h++) {
      const y = d + 5 + h * 16,
        [x, g] = j4(t, h, e);
      (_C.fillRect2d("rgba(" + x + "," + g + ")", y, s + 2.5, 9, 5),
        g >= 1 && _C.fillRect2d("rgba(255,255,255,0.6)", y + 1, s + 3, 3, 1),
        h < f - 1 &&
          (_C.fillRect2d("rgba(127,227,255,0.55)", y + 11, s + 4, 2, 2), _C.fillRect2d("rgba(127,227,255,0.55)", y + 13, s + 4.5, 1, 1)));
    }
    _C.ctx2d.restore();
  }

function YA(t) {
    const e = performance.now();
    if (t.k === "vbtn") {
      const u = ti(),
        d = u.btn ? Math.min(1, (e - u.btnT) / 120) : 0,
        h = u.fl.every((b) => b.open),
        y = t.y;
      (_C.fillRect2d("rgb(30,34,42)", t.x - 24, y - 5, 48, 10),
        _C.fillRect2d("rgb(96,104,118)", t.x - 23, y - 4, 46, 8),
        _C.fillRect2d("rgb(150,158,172)", t.x - 23, y - 4, 46, 1.5));
      const x = y - 11 + 3 * d,
        g = u.btn ? "120,240,150" : "232,70,60";
      if (
        (_C.fillRect2d("rgb(70,20,18)", t.x - 20, x, 40, 6),
        _C.fillRect2d("rgb(" + g + ")", t.x - 19, x, 38, 4.5),
        _C.fillRect2d("rgba(255,255,255,0.55)", t.x - 16, x + 1, 10, 1.5),
        _C.ctx2d.save(),
        (_C.ctx2d.shadowColor = "rgba(0,0,0,0)"),
        _C.drawPixelText("PUSH", t.x, y - 2.5, 1, h && !u.btn ? "rgb(127,227,255)" : "rgb(150,156,162)", 1, "S", 44),
        h && !u.btn)
      ) {
        const b = 0.25 + 0.2 * Math.sin(e / 260);
        ((_C.ctx2d.fillStyle = "rgba(232,70,60," + b.toFixed(2) + ")"), _C.ctx2d.fillRect(t.x - 21, x - 2, 42, 1));
      }
      _C.ctx2d.restore();
      return;
    }
    if (t.k !== "vplate") return;
    const n = ti().fl[t.fl];
    if (!n) return;
    let l = 0;
    if ((n.open && (l = 1), !n.open)) {
      Zy(t.fl, e);
      return;
    }
    Zy(t.fl, e, "row");
    const o = Sl.floors[t.fl].top,
      i = o + Zt.wallH,
      c = Zt.plateH,
      s = 46;
    _C.ctx2d.save();
    const f = _C.ctx2d.createLinearGradient(0, i, 0, i + s);
    (f.addColorStop(0, "rgba(2,3,6,0.96)"),
      f.addColorStop(0.55, "rgba(4,6,11,0.8)"),
      f.addColorStop(1, "rgba(6,8,14,0)"),
      (_C.ctx2d.fillStyle = f),
      _C.ctx2d.fillRect(0, i, 288, s),
      _C.fillRect2d("rgba(0,0,0,0.55)", 0, i, 288, 2));
    for (const u of [0, 1]) {
      const d = u ? 284 : 0;
      (_C.fillRect2d("rgb(30,34,42)", d, i, 4, s - 8), _C.fillRect2d("rgb(80,86,100)", d + (u ? 0 : 1), i, 1.5, s - 8));
    }
    for (let u = 0; u < 3; u++) {
      const d = i + 8 + u * 10;
      _C.fillRect2d("rgba(120,130,150," + (0.22 - 0.06 * u).toFixed(2) + ")", 8, d, 272, 1);
    }
    if ((_C.ctx2d.restore(), !(l >= 1)))
      for (const u of [-1, 1])
        (_C.ctx2d.save(),
          _C.ctx2d.beginPath(),
          _C.ctx2d.rect(u < 0 ? -200 : 144, 0, 344, 99999),
          _C.ctx2d.clip(),
          _C.ctx2d.translate(u * l * 150, 0),
          (_C.ctx2d.globalAlpha = 1 - 0.35 * l),
          Zy(t.fl, e, "plate"),
          _C.ctx2d.restore());
  }

function GA() {
    const t = ti(),
      e = Sl;
    _C.ctx2d.save();
    for (let n = 0; n < e.floors.length; n++) {
      const l = t.fl[n].open,
        o = e.floors[n],
        i = o.top;
      for (let c = 0; c < 6; c++) {
        const s = Ld(c),
          f = qy(c),
          u = o.socks[c],
          d = u === "+" && t.bonusUsed ? "120,126,134" : nu[u];
        (_C.fillRect2d("rgba(" + d + "," + (l ? 0.08 : 0.13) + ")", s, i + 16, f, Zt.wallH - 16),
          _C.fillRect2d("rgba(255,255,255,0.16)", s, i + 16, f, 1),
          _C.fillRect2d("rgba(255,255,255,0.10)", s + 2, i + 17, 1, Zt.wallH - 18));
      }
    }
    _C.ctx2d.restore();
  }

function VA() {
    if (_C.Ao || (_C.E && _C.E.intro)) return;
    _C.ctx2d.save();
    const t = _C.ctx2d.createLinearGradient(0, 0, 0, 64);
    (t.addColorStop(0, "rgba(5,8,14,0.94)"),
      t.addColorStop(0.86, "rgba(5,8,14,0.9)"),
      t.addColorStop(1, "rgba(5,8,14,0)"),
      (_C.ctx2d.fillStyle = t),
      _C.ctx2d.fillRect(0, 0, _C.S, 64),
      _C.ctx2d.restore());
  }

function KA() {
    const t = ti(),
      e = Sl,
      n = performance.now();
    if ((_C.kn && _C.kn.t != null && n - _C.kn.t < _C.o2) || t.btn) return;
    const l = t.fl.findIndex((x) => !x.open),
      o = 45,
      i = 12,
      c = "rgb(127,227,255)";
    if ((_C.ctx2d.save(), l < 0)) {
      const x = "DROP ON THE BUTTON",
        g = _C.wt(x, 1, "S"),
        b = g + 12;
      (_C.fillRect2d("rgba(6,10,14,0.62)", 144 - b / 2, o, b, i),
        (_C.ctx2d.strokeStyle = "rgba(127,227,255,0.35)"),
        (_C.ctx2d.lineWidth = 0.5),
        _C.ctx2d.strokeRect(144 - b / 2 + 0.25, o + 0.25, b - 0.5, i - 0.5),
        _C.drawPixelText(x, 144, o + 3, 1, c, 1, "S", b - 8),
        _C.ctx2d.restore());
      return;
    }
    const s = e.floors[l],
      f = s.seq.length,
      u = "FLOOR " + (l + 1),
      d = _C.wt(u, 1, "S"),
      h = 6 + d + 6 + f * 9 + (f - 1) * 7 + 6,
      y = 144 - h / 2;
    (_C.fillRect2d("rgba(6,10,14,0.62)", y, o, h, i),
      (_C.ctx2d.strokeStyle = "rgba(127,227,255,0.35)"),
      (_C.ctx2d.lineWidth = 0.5),
      _C.ctx2d.strokeRect(y + 0.25, o + 0.25, h - 0.5, i - 0.5),
      _C.drawPixelText(u, y + 6 + d / 2, o + 3, 1, c, 1, "S"));
    for (let x = 0; x < f; x++) {
      const g = y + 6 + d + 6 + x * 16,
        [b, m] = j4(l, x, n);
      (_C.fillRect2d("rgba(" + b + "," + m + ")", g, o + 3, 9, 6),
        m >= 1 && _C.fillRect2d("rgba(255,255,255,0.6)", g + 1, o + 3.5, 3, 1),
        x < f - 1 &&
          (_C.fillRect2d("rgba(127,227,255,0.6)", g + 11, o + 5, 2, 2), _C.fillRect2d("rgba(127,227,255,0.6)", g + 13, o + 5.5, 1, 1)));
    }
    _C.ctx2d.restore();
  }

let $4 = null,
    aa = null;

function UA() {
    const t = ti(),
      e = performance.now();
    $4 !== t && (($4 = t), (aa = null));
    for (let o = 0; o < t.fl.length; o++) {
      const i = t.fl[o];
      i.open && i.vSeen !== !0 && ((i.vSeen = !0), e - i.openT < 400 && (aa = { i: o, t0: e, from: _C.vt, mid: null }));
    }
    if (!aa && !_C.nt && _C.rn && _C.If == null && !_C.Wo && Math.abs(_C.Vo) < 0.05)
      for (const i of Sl.floors) {
        const c = i.top - Zt.dw / 2 - 2 - _C.vt,
          s = i.top + Zt.wallH + Zt.plateH - _C.vt;
        if (s > 458 && c < _C.X) {
          const f = s - 458,
            u = c - _C.X;
          let d = Math.abs(f) <= Math.abs(u) ? f : u;
          const h = _C.at(_C.vt + d, 0, _C.wn());
          ((d = h - _C.vt), Math.abs(d) > 0.3 ? ((_C.vt += d * Math.min(1, 0.2)), (_C.Ol = _C.simFrame)) : (_C.vt = h));
          break;
        }
      }
    if (!aa) return;
    const n = e - aa.t0;
    if (n > 2100 || _C.nt || _C.rn || _C.Wo) {
      aa = null;
      return;
    }
    const l = _C.at(Sl.floors[aa.i].top - _C.X * 0.58, 0, _C.wn());
    if (n < 450) {
      const o = n / 450,
        i = o * o * (3 - 2 * o);
      _C.vt = aa.from + (l - aa.from) * i;
    } else if (n < 1400) _C.vt = l;
    else {
      aa.mid == null && (aa.mid = _C.vt);
      const o = (n - 1400) / 700,
        i = o * o * (3 - 2 * o);
      _C.vt = aa.mid * (1 - i);
    }
    _C.vt = _C.at(_C.vt, 0, _C.wn());
  }

function XA() {
    return {
      def: () => JSON.parse(JSON.stringify(Sl)),
      setDef(t) {
        return ((Sl = t), (ou = null), !0);
      },
      cfg: () => _C.U4(),
      st: () => {
        const t = ti();
        return {
          vault: !!(_C.B && _C.B.vault),
          fl: t.fl.map((e) => ({ prog: e.prog, open: e.open, openF: e.openF })),
          bonusUsed: t.bonusUsed,
          btn: t.btn,
          btnF: t.btnF,
          log: t.log.slice(),
          ballsLeft: _C.ballsLeft,
          extraBalls: _C.ci,
          bank: _C.runBank,
          earned: _C.levelEarned,
          state: _C.dropState,
          frame: _C.simFrame,
          FY: _C.xt,
          hand: +_C.et.x.toFixed(2),
          camY: +_C.vt.toFixed(1),
          flying: _C.activeBalls.length,
          balls: _C.activeBalls.map((e) => ({
            no: e.no,
            x: +e.position.x.toFixed(1),
            y: +e.position.y.toFixed(1),
            sp: +e.speed.toFixed(3),
          })),
        };
      },
      setBalls(t) {
        return ((_C.ballsLeft = t), _C.dropState !== "aim" && ((_C.dropState = "aim"), _C._r()), _C.ballsLeft);
      },
      clearBalls() {
        for (const t of _C.activeBalls.slice()) _C.Hs(t, "TEST");
        return !0;
      },
      resetBtn() {
        const t = ti();
        return ((t.btn = !1), !0);
      },
      forceOpen(t) {
        return (z4(t), !0);
      },
      jit(t) {
        return ((K4 = !!t), K4);
      },
      reseed(t) {
        return ((_C.Gh = _C.createSeededRng(t >>> 0)), !0);
      },
      lastRel() {
        const t = _C.activeBalls[_C.activeBalls.length - 1];
        return t ? { x: t.position.x, vx: t.velocity.x, a: t.angle, w: t.angularVelocity } : null;
      },
      spawn(t, e, n, l) {
        (_C.ballsLeft++, (_C.dropState = "aim"), (_C.et.x = _C.et.tx = t), (_C.et.vx = 0), _C.dropCurrentBall());
        const o = _C.ge;
        return (_C.ot.setPosition(o, { x: t, y: e }), _C.ot.setVelocity(o, { x: n || 0, y: l || 0 }), o.no);
      },
      camHold: () => aa && { ...aa },
      cam(t) {
        return ((_C.rn = !0), (_C.Cl = !1), (_C.vt = t), (_C.Ol = _C.simFrame), _C.vt);
      },
      plates: () =>
        _C.boardObjects.filter((t) => _C.Id[t.k]).map((t) => ({ k: t.k, fl: t.fl, d: t.d, x: t.x, y: t.y, body: !!t.body })),
    };
  }

function J4() {
    if (!_C.B || !_C.B.vault) return 1;
    const t = Sl;
    let e = 1;
    for (const n of t.floors) {
      const l = n.top - _C.vt;
      n.top + Zt.wallH + Zt.plateH - _C.vt - Zt.plateH > 466 && l < 506 && (e = Math.min(e, 0.22));
    }
    return e;
  }

function zA() {
    return _C.B && _C.B.vault ? Math.max(0, Math.min(1, 1 - _C.vt / 36)) : 1;
  }

function jA(t) {
    const e = Y4[t - 11],
      n = _C.Rf(_C.is(e));
    return (delete n.editor, (n.lvl = t), JSON.parse(JSON.stringify(n)));
  }

function $A() {
    const t = _C.Rf(_C.is(BA));
    return (
      (t.name = (t.name || "MY LEVEL").toUpperCase()),
      (t.lvl = 11),
      delete t.editor,
      JSON.parse(JSON.stringify(t))
    );
  }

function Q4(t) {
    if (t._t === "raw") return JSON.parse(JSON.stringify(t.raw || { k: "star", x: t.x, y: t.y }));
    const e = {};
    t._t === "bowl"
      ? (e.kind = "bowl")
      : t._t === "round"
        ? (e.kind = "round")
        : t._t === "pad"
          ? (e.kind = "pad")
          : t._t !== "cup" && t._t !== "pane" && (e.k = t._t);
    for (const n in t) {
      if (n === "id" || n === "_t" || n === "raw") continue;
      const l = t[n];
      l == null || l === !1 || (e[n] = typeof l == "number" ? $y(l) : l);
    }
    (t._t === "vessel" && (e.floorV = !0),
      t._t === "paddle" &&
        (t.fan
          ? ((e.fan = 1), t.fanOn > 0 || (delete e.fanOn, delete e.fanOff))
          : (delete e.fanK, delete e.fanOn, delete e.fanOff)),
      t._t === "pane" && !t.boss && delete e.jack,
      e.mv && (e.mv = Object.fromEntries(Object.entries(e.mv).map(([n, l]) => [n, typeof l == "number" ? $y(l) : l]))),
      e.move && (e.move = Object.fromEntries(Object.entries(e.move).map(([n, l]) => [n, $y(l)]))));
    for (const n of ["sticky", "float", "onFloor", "floor", "metal", "boss", "jack"])
      e[n] === !0 && (e[n] = n === "jack" && t._t === "pane" ? e[n] : !0);
    return e;
  }

function q4(t) {
    const e = {
      fmt: "ydtb-level",
      v: 1,
      name: t.name,
      lv: t.lv,
      len: t.len,
      balls: t.balls,
      bank: t.bank,
      debt: t.debt,
      weight: t.weight,
      res: t.res,
      grid: t.grid,
      waterH: t.waterH,
      wind: t.wind ? { ...t.wind } : null,
      wzone: t.wzone ? { ...t.wzone } : null,
      panes: [],
      cups: [],
      bumpers: [],
      objs: [],
    };
    for (const n of t.els) {
      const l = Q4(n);
      n._t === "pane"
        ? e.panes.push(l)
        : n._t === "cup" || n._t === "bowl"
          ? e.cups.push(l)
          : n._t === "round" || n._t === "pad"
            ? e.bumpers.push(l)
            : e.objs.push(l);
    }
    return (e.panes.sort((n, l) => n.y - l.y), e);
  }

function Pf(t) {
    return _C.eu + JSON.stringify(_C.q4(t || _C.$.doc));
  }

function is(t) {
    ((t = String(t || "").trim()), t.startsWith(_C.eu) && (t = t.slice(_C.eu.length)));
    const e = JSON.parse(t);
    if (!e || e.fmt !== "ydtb-level") throw new Error("NOT A LEVEL CODE");
    if ((e.v | 0) > 1) throw new Error("NEWER FORMAT V" + e.v);
    const n = { ..._C.Cd(), els: [] };
    for (const l of ["name", "lv", "len", "balls", "bank", "debt", "weight", "res", "grid", "waterH", "wind", "wzone"])
      l in e && (n[l] = e[l]);
    n.len = _C.at(+n.len || 1, 1, 8);
    for (const l of e.panes || []) n.els.push({ _t: "pane", ...l });
    for (const l of e.cups || []) {
      const o = { ...l };
      (delete o.kind, n.els.push({ _t: l.kind === "bowl" ? "bowl" : "cup", ...o }));
    }
    for (const l of e.bumpers || []) {
      const o = { ...l };
      (delete o.kind, n.els.push({ _t: l.kind === "pad" ? "pad" : "round", ...o }));
    }
    for (const l of e.objs || []) {
      const o = { ...l };
      (delete o.k,
        delete o.pane,
        delete o.floorV,
        o.fan && (o.fan = !0),
        _C.Ma[l.k] && l.k !== "raw"
          ? n.els.push({ _t: l.k, ...o })
          : n.els.push({ _t: "raw", x: +l.x || 144, y: +l.y || 200, raw: l }));
    }
    return _C.Fd(n);
  }

function Aa(t) {
    clearTimeout(_C.$.saveT);
    const e = () => {
      try {
        localStorage.setItem(_C.Tf, _C.Pf());
      } catch {}
    };
    t ? e() : (_C.$.saveT = setTimeout(e, 250));
  }

function JA() {
    try {
      const t = localStorage.getItem(_C.Tf);
      if (t) return _C.is(t);
    } catch {}
    return _C.Fd(_C.Cd());
  }

function Fi() {
    try {
      return JSON.parse(localStorage.getItem(G4) || "{}") || {};
    } catch {
      return {};
    }
  }

function Dd(t) {
    try {
      localStorage.setItem(G4, JSON.stringify(t));
    } catch {}
  }

function lu() {
    (_C.$.undo.push(JSON.stringify(_C.$.doc)), _C.$.undo.length > 80 && _C.$.undo.shift());
  }

function ic(t, e) {
    (e || _C.lu(), t(), _C.Aa(), _C.r0());
  }

function Z4() {
    const t = _C.$.undo.pop();
    return t
      ? ((_C.$.doc = JSON.parse(t)), _C.$.sel && !_C.$.doc.els.some((e) => e.id === _C.$.sel) && (_C.$.sel = null), _C.Aa(), _C.fn(), !0)
      : (_C.Ln("NOTHING TO UNDO"), !1);
  }

_C.rs = (t) => {
    const e = +_C.$.doc.grid || 0;
    return e ? Math.round(t / e) * e : Math.round(t * 2) / 2;
  };

function ss(t, e) {
    const n = e.split(".");
    let l = t;
    for (const o of n) {
      if (l == null) return;
      l = l[o];
    }
    return l;
  }

function tw(t, e, n) {
    const l = e.split(".");
    let o = t;
    for (let i = 0; i < l.length - 1; i++) (o[l[i]] == null && (o[l[i]] = {}), (o = o[l[i]]));
    o[l[l.length - 1]] = n;
  }
})();
