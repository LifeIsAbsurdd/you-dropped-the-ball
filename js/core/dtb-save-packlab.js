// Ball skins (setBallSkin), debounced economy save (scheduleEconomySave), redo pricing (useRedo), pack open (openOwnedPack) & dev pack lab (drawPackLabScreen)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.p1 = p1;
  _C.setBallSkin = setBallSkin;
  _C.g1 = g1;
  _C.scheduleEconomySave = scheduleEconomySave;
  _C.lk = lk;
  _C.ma = ma;
  _C.rp = rp;
  _C.sp = sp;
  _C.Og = Og;
  _C.useRedo = useRedo;
  _C.m2 = m2;
  _C.b2 = b2;
  _C.rk = rk;
  _C.w2 = w2;
  _C._0 = _0;
  _C.Ig = Ig;
  _C.Lg = Lg;
  _C.cp = cp;
  _C.Ua = Ua;
  _C.Kr = Kr;
  _C.fp = fp;
  _C.w1 = w1;
  _C.up = up;
  _C.Hg = Hg;
  _C.fk = fk;
  _C.Bg = Bg;
  _C.uk = uk;
  _C.Ng = Ng;
  _C.openOwnedPack = openOwnedPack;
  _C.dk = dk;
  _C._g = _g;
  _C.Yg = Yg;
  _C.qc = qc;
  _C.v1 = v1;
  _C.Gg = Gg;
  _C.nk = nk;
  _C.Vg = Vg;
  _C.Kg = Kg;
  _C.dp = dp;
  _C.Ug = Ug;
  _C.hk = hk;
  _C.drawPackLabScreen = drawPackLabScreen;
  _C.drawUiButton = drawUiButton;
  _C.zg = zg;
  _C.pk = pk;

_C.We = "rgb(238,230,216)";

_C.currentScreen = _C.Ts.has("play") || _C.Ts.has("dev") ? null : "main";
_C.uiHitboxes = {};
_C.Yr = null;
_C.xi = null;

const tk = {
      Y: "1000110001010100010000100",
      O: "0111010001100011000110001",
      U: "1000110001100011000110001",
      D: "1111010001100011000110001",
      R: "1111010001100011111010100",
      P: "1111010001100011111010000",
      E: "1111110000100001111010000",
      T: "1111100100001000010000100",
      H: "1000110001100011111110001",
      B: "1111010001100011111010001",
      A: "0111010001100011111110001",
      L: "1000010000100001000010000",
      X: "1000110001010100010001010",
      2: "0111010001000010001000100",
    },
    ek = {
      Y: "0010000100",
      O: "1000101110",
      U: "1000101110",
      D: "1000111110",
      R: "1001010001",
      P: "1000010000",
      E: "1000011111",
      T: "0010000100",
      H: "1000110001",
      B: "1000111110",
      A: "1000110001",
      L: "1000011111",
      X: "1000110001",
      2: "0100011111",
    },
    Mg = (t, e, n) => (tk[t] + ek[t])[e * 5 + n] === "1";

function p1(t, e, n, l, o, i, c, s) {
    l = Math.max(1, Math.round(l * 2) / 2);
    const f = t.length * 6 * l - l,
      u = Math.round(e - f / 2),
      d = 0.5,
      h = [
        [-d, 0],
        [d, 0],
        [0, -d],
        [0, d],
        [-d, -d],
        [d, -d],
        [-d, d],
        [d, d],
        [0, d * 2],
      ];
    for (const [y, x] of h)
      for (let g = 0; g < t.length; g++)
        for (let b = 0; b < 7; b++)
          for (let m = 0; m < 5; m++)
            Mg(t[g], b, m) && ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(u + (g * 6 + m) * l + y, n + b * l + x, l, l));
    for (let y = 0; y < t.length; y++)
      for (let x = 0; x < 7; x++)
        for (let g = 0; g < 5; g++) {
          if (!Mg(t[y], x, g)) continue;
          const b = u + (y * 6 + g) * l,
            m = n + x * l,
            k = y * 6 + g + x;
          ((_C.ctx2d.fillStyle = s != null && k >= s && k < s + 2 ? "rgb(255,255,250)" : x < 2 ? c : x > 4 ? i : o),
            _C.ctx2d.fillRect(b, m, l, l));
        }
    return { x: u, y: n, w: f, h: 7 * l };
  }

_C.Oo = [
    { id: "light", name: "LIGHT" },
    {
      id: "brown",
      name: "BROWN",
      ramp: [
        [34, 18, 14],
        [74, 42, 27],
        [116, 72, 46],
        [166, 112, 78],
      ],
    },
    {
      id: "yellow",
      name: "YELLOW",
      ramp: [
        [104, 66, 22],
        [186, 136, 40],
        [238, 198, 68],
        [255, 236, 140],
      ],
    },
  ];

_C.activeSkin = "light";

try {
    const t = localStorage.getItem(_C.F5);
    _C.Oo.some((e) => e.id === t) && (_C.activeSkin = t);
  } catch {}

const lp = [
    ["SPR", "handAcid"],
    ["SPR", "handHeavy"],
    ["SPR", "handFeather"],
    ["IMG", "hand_held"],
    ["IMG", "hand_open"],
    ["IMG", "hand_open1"],
    ["IMG", "hand_open2"],
    ["SPR", "handGrenadeArt"],
    ["SPR", "handGrenade"],
  ];

_C.Ga = null;

_C.H0 = {};

function nk(t, e) {
    const n = document.createElement("canvas");
    ((n.width = t.width), (n.height = t.height));
    const l = n.getContext("2d");
    l.drawImage(t, 0, 0);
    const o = l.getImageData(0, 0, n.width, n.height),
      i = o.data,
      c = 28,
      s = 184.4;
    for (let f = 0; f < i.length; f += 4) {
      if (i[f + 3] === 0) continue;
      const u = i[f],
        d = i[f + 1],
        h = i[f + 2],
        y = Math.max(u, d, h),
        x = Math.min(u, d, h);
      if (y < 41 || (y - x) / y < 0.1) continue;
      let b =
        y === x
          ? 0
          : y === u
            ? ((d - h) / (y - x)) * 60
            : y === d
              ? (2 + (h - u) / (y - x)) * 60
              : (4 + (u - d) / (y - x)) * 60;
      if ((b < 0 && (b += 360), !(b >= 325 || b < 25))) continue;
      let m = _C.at((0.299 * u + 0.587 * d + 0.114 * h - c) / (s - c), 0, 1) * (e.length - 1);
      const k = Math.min(e.length - 2, m | 0),
        v = m - k;
      for (let A = 0; A < 3; A++) i[f + A] = Math.round(e[k][A] * (1 - v) + e[k + 1][A] * v);
    }
    return (l.putImageData(o, 0, 0), n);
  }

function setBallSkin(t) {
    (_C.Oo.some((n) => n.id === t) || (t = "light"), (_C.activeSkin = t));
    try {
      localStorage.setItem(_C.F5, t);
    } catch {}
    if (!_C.Ga) {
      _C.Ga = {};
      for (const [n, l] of lp) _C.Ga[l] = (n === "IMG" ? _C.j : _C.fe)[l];
    }
    const e = _C.Oo.find((n) => n.id === t);
    if (e.ramp && !_C.H0[t]) {
      _C.H0[t] = {};
      for (const [, n] of lp) _C.Ga[n] && (_C.H0[t][n] = nk(_C.Ga[n], e.ramp));
    }
    for (const [n, l] of lp) {
      const o = e.ramp ? _C.H0[t][l] : _C.Ga[l];
      o !== void 0 && ((n === "IMG" ? _C.j : _C.fe)[l] = o);
    }
  }

_C.Gr = 10;
_C.Va = 1e3;
_C._s = _C.Oe + "v51.packBank";
_C.x2 = _C.Oe + "v51.packHeld";
_C.y1 = _C.Oe + "v64.packCol";
_C.g2 = _C.Oe + "v51.packOpened";
_C.N0 = [0.65, 0.25, 0.085, 0.015];
_C.ap = 4;
_C.Ka = [
      { id: 1, name: "LEFTOVERS", r: 0, album: "holidays-folklore", flavor: "", number: "001", needsUpdate: false },
      { id: 2, name: "EXPIRED COUPON", r: 0, album: "holidays-folklore", flavor: "", number: "002", needsUpdate: true },
      { id: 3, name: "OFFICE CAKE", r: 0, album: "holidays-folklore", flavor: "", number: "003", needsUpdate: true },
      {
        id: 4,
        name: "BROKEN RESOLUTION",
        r: 0,
        album: "holidays-folklore",
        flavor: "",
        number: "004",
        needsUpdate: true,
      },
      { id: 5, name: "EASTER BUNNY", r: 1, album: "holidays-folklore", flavor: "", number: "005", needsUpdate: true },
      { id: 6, name: "LOCH NESS", r: 1, album: "holidays-folklore", flavor: "", number: "006", needsUpdate: true },
      {
        id: 7,
        name: "THE GREEN ASSHOLE",
        r: 2,
        album: "holidays-folklore",
        flavor: "",
        number: "007",
        needsUpdate: true,
      },
      { id: 8, name: "DRACULA", r: 2, album: "holidays-folklore", flavor: "", number: "008", needsUpdate: true },
      { id: 9, name: "BIGFOOT", r: 2, album: "holidays-folklore", flavor: "", number: "009", needsUpdate: true },
      { id: 10, name: "SANTA CLAUS", r: 3, album: "holidays-folklore", flavor: "", number: "010", needsUpdate: true },
      { id: 11, name: "RED SHIRT", r: 0, album: "cartoons-movies", flavor: "", number: "011", needsUpdate: false },
      { id: 12, name: "PLOT HOLE", r: 0, album: "cartoons-movies", flavor: "", number: "012", needsUpdate: false },
      {
        id: 13,
        name: "CONTINUITY ERROR",
        r: 0,
        album: "cartoons-movies",
        flavor: "",
        number: "013",
        needsUpdate: false,
      },
      {
        id: 14,
        name: "BACKGROUND EXTRA",
        r: 0,
        album: "cartoons-movies",
        flavor: "",
        number: "014",
        needsUpdate: false,
      },
      { id: 15, name: "ATLANTA JONES", r: 1, album: "cartoons-movies", flavor: "", number: "015", needsUpdate: false },
      { id: 16, name: "KING MONKEY", r: 1, album: "cartoons-movies", flavor: "", number: "016", needsUpdate: false },
      { id: 17, name: "IGGY", r: 2, album: "cartoons-movies", flavor: "", number: "017", needsUpdate: false },
      { id: 18, name: "JIM BONDAGE", r: 2, album: "cartoons-movies", flavor: "", number: "018", needsUpdate: false },
      { id: 19, name: "SUGAR DADDY", r: 2, album: "cartoons-movies", flavor: "", number: "019", needsUpdate: false },
      { id: 20, name: "JACK SKELLY", r: 3, album: "cartoons-movies", flavor: "", number: "020", needsUpdate: false },
      { id: 21, name: "STRIP MALL", r: 0, album: "landmarks", flavor: "", number: "021", needsUpdate: true },
      { id: 22, name: "TRAFFIC CONE", r: 0, album: "landmarks", flavor: "", number: "022", needsUpdate: false },
      { id: 23, name: "POTHOLE", r: 0, album: "landmarks", flavor: "", number: "023", needsUpdate: false },
      { id: 24, name: "BROKEN DOWN CAR", r: 0, album: "landmarks", flavor: "", number: "024", needsUpdate: false },
      { id: 25, name: "TAJ MAHAL", r: 1, album: "landmarks", flavor: "", number: "025", needsUpdate: false },
      { id: 26, name: "GREAT WALL", r: 1, album: "landmarks", flavor: "", number: "026", needsUpdate: false },
      { id: 27, name: "TWIN TOWERS", r: 1, album: "landmarks", flavor: "", number: "027", needsUpdate: false },
      { id: 28, name: "KING TUT", r: 2, album: "landmarks", flavor: "", number: "028", needsUpdate: false },
      { id: 29, name: "EIFFEL TOWER", r: 2, album: "landmarks", flavor: "", number: "029", needsUpdate: false },
      { id: 30, name: "BOLLYWOOD", r: 2, album: "landmarks", flavor: "", number: "030", needsUpdate: false },
      { id: 31, name: "THE PYRAMIDS", r: 3, album: "landmarks", flavor: "", number: "031", needsUpdate: true },
      { id: 32, name: "DMV TICKET", r: 0, album: "celebrities-memes", flavor: "", number: "032", needsUpdate: true },
      { id: 33, name: "INFLUENCER", r: 0, album: "celebrities-memes", flavor: "", number: "033", needsUpdate: false },
      {
        id: 34,
        name: "PARKING TICKET",
        r: 0,
        album: "celebrities-memes",
        flavor: "",
        number: "034",
        needsUpdate: false,
      },
      { id: 35, name: "HOMELESS", r: 0, album: "celebrities-memes", flavor: "", number: "035", needsUpdate: false },
      { id: 36, name: "CHEF TANTRUM", r: 1, album: "celebrities-memes", flavor: "", number: "036", needsUpdate: false },
      { id: 37, name: "THE GENERAL", r: 1, album: "celebrities-memes", flavor: "", number: "037", needsUpdate: false },
      { id: 38, name: "DRANK MAN", r: 1, album: "celebrities-memes", flavor: "", number: "038", needsUpdate: false },
      { id: 39, name: "HIPS", r: 2, album: "celebrities-memes", flavor: "", number: "039", needsUpdate: false },
      { id: 40, name: "CLEOPATRA", r: 2, album: "celebrities-memes", flavor: "", number: "040", needsUpdate: false },
      { id: 41, name: "MONA LISA", r: 3, album: "celebrities-memes", flavor: "", number: "041", needsUpdate: false },
      {
        id: 42,
        name: "LAWN CROP CIRCLE",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "042",
        needsUpdate: true,
      },
      {
        id: 43,
        name: "CONSPIRACY BOARD",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "043",
        needsUpdate: true,
      },
      {
        id: 44,
        name: "WEATHER BALLOON",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "044",
        needsUpdate: true,
      },
      {
        id: 45,
        name: "TIN FOIL HAT",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "045",
        needsUpdate: true,
      },
      { id: 46, name: "AREA 51", r: 1, album: "aliens-conspiracies", flavor: "", number: "046", needsUpdate: true },
      { id: 47, name: "ROSWELL", r: 1, album: "aliens-conspiracies", flavor: "", number: "047", needsUpdate: true },
      { id: 48, name: "THE SAUCER", r: 1, album: "aliens-conspiracies", flavor: "", number: "048", needsUpdate: true },
      { id: 49, name: "THE GREYS", r: 2, album: "aliens-conspiracies", flavor: "", number: "049", needsUpdate: true },
      {
        id: 50,
        name: "MEN IN SUITS",
        r: 2,
        album: "aliens-conspiracies",
        flavor: "",
        number: "050",
        needsUpdate: true,
      },
    ];
_C.x1 = [
      { id: "holidays-folklore", name: "Holidays & Folklore", cards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
      { id: "cartoons-movies", name: "Cartoons & Movies", cards: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
      { id: "landmarks", name: "Landmarks", cards: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31] },
      { id: "celebrities-memes", name: "Celebrities & Memes", cards: [32, 33, 34, 35, 36, 37, 38, 39, 40, 41] },
      { id: "aliens-conspiracies", name: "Aliens & Conspiracies", cards: [42, 43, 44, 45, 46, 47, 48, 49, 50] },
    ];
_C.Ag = {
      1: "./assets/img_075.webp",
      2: "./assets/img_076.webp",
      3: "./assets/img_077.webp",
      4: "./assets/img_078.webp",
      5: "./assets/img_079.webp",
      6: "./assets/img_080.webp",
      7: "./assets/img_081.webp",
      8: "./assets/img_082.webp",
      9: "./assets/img_083.webp",
      10: "./assets/img_084_10.webp",
      11: "./assets/img_085_11.webp",
      12: "./assets/img_086_12.webp",
      13: "./assets/img_087_13.webp",
      14: "./assets/img_088_14.webp",
      15: "./assets/img_089_15.webp",
      16: "./assets/img_090_16.webp",
      17: "./assets/img_091_17.webp",
      18: "./assets/img_092_18.webp",
      19: "./assets/img_093_19.webp",
      20: "./assets/img_094_20.webp",
      21: "./assets/img_095_21.webp",
      22: "./assets/img_096_22.webp",
      23: "./assets/img_097_23.webp",
      24: "./assets/img_098_24.webp",
      25: "./assets/img_099_25.webp",
      26: "./assets/img_100_26.webp",
      27: "./assets/img_101_27.webp",
      28: "./assets/img_102_28.webp",
      29: "./assets/img_103_29.webp",
      30: "./assets/img_104_30.webp",
      31: "./assets/img_105_31.webp",
      32: "./assets/img_106_32.webp",
      33: "./assets/img_107_33.webp",
      34: "./assets/img_108_34.webp",
      35: "./assets/img_109_35.webp",
      36: "./assets/img_110_36.webp",
      37: "./assets/img_111_37.webp",
      38: "./assets/img_112_38.webp",
      39: "./assets/img_113_39.webp",
      40: "./assets/img_114_40.webp",
      41: "./assets/img_115_41.webp",
      42: "./assets/img_116_42.webp",
      43: "./assets/img_117_43.webp",
      44: "./assets/img_118_44.webp",
      45: "./assets/img_119_45.webp",
      46: "./assets/img_120_46.webp",
      47: "./assets/img_121_47.webp",
      48: "./assets/img_122_48.webp",
      49: "./assets/img_123_49.webp",
      50: "./assets/img_124_50.webp",
    };
const KT = 2 / 3;
_C.Tg = 40;
_C.Ys = new Map();

_C.Rg = 0;

function g1(t) {
    let e = _C.Ys.get(t);
    if (e) return (_C.Ys.delete(t), _C.Ys.set(t, e), e);
    const n = _C.Ag[t];
    return n
      ? ((e = new Image()),
        (e.src = n),
        _C.Rg++,
        _C.Ys.set(t, e),
        (window.__perfCards || (window.__perfCards = [])).push(e),
        _C.Ys.size > _C.Tg && _C.Ys.delete(_C.Ys.keys().next().value),
        e)
      : null;
  }

_C.ht = _C.Va;
_C._e = 0;
_C.hn = [];
_C.ye = null;
_C.ga = null;
_C.lr = 0;
_C.W0 = null;
_C.m1 = null;
_C.Il = null;
_C.Ut = null;

try {
    const t = localStorage.getItem(_C._s);
    (t != null && isFinite(+t) ? (_C.ht = +t) : ((_C.ht = _C.Va), localStorage.setItem(_C._s, String(_C.Va))),
      (_C._e = Math.max(0, +localStorage.getItem(_C.x2) || 0)),
      (_C.hn = JSON.parse(localStorage.getItem(_C.y1) || "[]")),
      Array.isArray(_C.hn) || (_C.hn = []),
      (_C.hn = _C.hn.filter((e) => e && e.id != null)),
      (_C.lr = Math.max(0, +localStorage.getItem(_C.g2) || 0)));
  } catch {
    ((_C.ht = _C.Va), (_C._e = 0), (_C.hn = []), (_C.lr = 0));
  }

const Eg = _C.Oe + "v109.cardSet";
_C.ip = _C.Oe + "v109.legacyCards";

_C.b1 = { mapped: 0, deleted: [], ran: !1 };

(function () {
    try {
      const t = new Map(_C.Ka.map((o) => [String(o.name).toUpperCase(), o])),
        e = localStorage.getItem(Eg) !== "s1",
        n = [];
      for (const o of _C.hn)
        if (o)
          if (e) {
            const i = t.get(String(o.name || "").toUpperCase());
            i
              ? (n.push({ id: i.id, name: i.name, r: i.r, album: i.album, holo: !!o.holo }), _C.b1.mapped++)
              : _C.b1.deleted.push(o.name || "?");
          } else _C.Ka.some((i) => i.id === o.id) ? n.push(o) : _C.b1.deleted.push(o.name || "?");
      _C.b1.ran = e;
      const l = n.length !== _C.hn.length;
      ((_C.hn = n),
        localStorage.getItem(_C.ip) != null && localStorage.removeItem(_C.ip),
        (e || l) && (localStorage.setItem(Eg, "s1"), localStorage.setItem(_C.y1, JSON.stringify(_C.hn.slice(-240)))));
    } catch {}
  })();

const Pg = _C.Oe + "v96.worthBump";

try {
    localStorage.getItem(Pg) ||
      (_C.ht < _C.Va && (_C.ht = _C.Va), localStorage.setItem(Pg, "1"), localStorage.setItem(_C._s, String(_C.ht)));
  } catch {}

if (!1)
    try {
      _C.ht < 1e3 && ((_C.ht = 1e3), localStorage.setItem(_C._s, String(_C.ht)));
    } catch {}

let _eeTimer = null;

function _eeFlush() {
    if (_eeTimer) {
      clearTimeout(_eeTimer);
      _eeTimer = null;
    }
    try {
      (localStorage.setItem(_C._s, String(_C.ht)),
        localStorage.setItem(_C.x2, String(_C._e)),
        localStorage.setItem(_C.y1, JSON.stringify(_C.hn.slice(-2000))),
        localStorage.setItem(_C.g2, String(_C.lr)),
        typeof _C.v122SaveCol === "function" && _C.v122SaveCol());
    } catch {}
  }

function scheduleEconomySave() {
    if (_eeTimer) return;
    _eeTimer = setTimeout(_eeFlush, 180);
  }

try {
    window.addEventListener("pagehide", _eeFlush);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) _eeFlush();
    });
  } catch {}

_C.ok = {
    bands: [
      { lo: 1, hi: 9, cost: 5 },
      { lo: 11, hi: 19, cost: 7 },
      { lo: 21, hi: 29, cost: 9 },
    ],
    bosses: [
      { lvl: 10, cost: 25 },
      { lvl: 20, cost: 30 },
    ],
    bandStep: 2,
    bossStep: 5,
    bossEvery: 10,
    firstBoss: 10,
  };

function lk(t) {
    return _C.Au;
  }

function ak() {
    return _C.Pn > 0;
  }

function ma() {
    const t = ak(),
      e = t ? 0 : _C.Au,
      n = t || _C.ht >= e;
    return {
      free: t,
      cost: e,
      can: n,
      need: t ? 0 : Math.max(0, e - _C.ht),
      left: _C.Pn,
      max: _C.Pl,
      boss: !!(_C.B && _C.B.boss),
      lv: _C.levelIndex + 1,
    };
  }

function rp(t) {
    return (
      (t = t || _C.ma()),
      t.free ? "REDO " + t.left + "/" + t.max : t.can ? "REDO " + _C.formatWorth(t.cost) : "NEED " + _C.formatWorth(t.cost)
    );
  }

function sp() {
    return "REDOS " + _C.Pn + "/" + _C.Pl;
  }

function Og(t, e, n, l) {
    const o = "YOUR WORTH",
      i = " " + _C.formatWorth(_C.ht),
      c = Math.min(n, 1.5),
      s = _C.wt(o, c, "S") + _C.wt(i, n, "T"),
      f = t - s / 2;
    (_C.an(o, f, e + (n > c ? 3 : 0), c, _C.tt, l, "S"), _C.an(i, f + _C.wt(o, c, "S"), e, n, _C.Bn, l, "T"));
  }

function ik() {
    _C.levelIndex >= 2 && (_C.B = _C.getLevelConfig(_C.levelIndex, !1));
    const t = _C.runBank;
    return ((_C.runBank = _C.li), (_C.Qn = _C.di), _C.Is(), (_C.Ce[_C.levelIndex] = _C.w0()[_C.levelIndex]), (_C.K = null), (_C.gn = null), _C.Kl(), _C.rebuildLevelPhysics(), _C.oi(), t);
  }

function useRedo() {
    const t = _C.ma();
    if (!t.can) return !1;
    t.free ? _C.Pn-- : ((_C.ht -= t.cost), _C.scheduleEconomySave());
    const e = ik();
    return (
      _C.oi(),
      (_C.kn = { txt: t.free ? "REDO " + _C.Pn + "/" + _C.Pl : "REDO " + _C.formatWorth(t.cost), f: _C.simFrame, t: performance.now() }),
      (_C.R.redo = _C.R.redo || []).push({ level: t.lv, free: t.free, cost: t.cost, left: _C.Pn, from: e, to: _C.runBank, worth: _C.ht }),
      !0
    );
  }

function m2() {
    _C.currentScreen || _C.nr("restart");
  }

function b2() {
    if (_C.kr && _C.Se) {
      _C.pw();
      return;
    }
    if (_C.Se && _C.Xe != null) {
      ((_C.Pn = _C.Pl), (_C.K = null), (_C.gn = null), _C.Ii(0));
      return;
    }
    if (_C.Se && _C.te != null) {
      ((_C.Pn = _C.Pl), (_C.K = null), (_C.gn = null), _C.$o(0));
      return;
    }
    (_C.Kl(), (_C.gn = null), _C.r1());
  }

function rk() {
    const t = _C.levelIndex + 1;
    if (((_C.K = null), (_C.gn = null), _C.kr && _C.Se)) {
      _C.pw();
      return;
    }
    if (_C.Se && (_C.Xe != null || _C.te != null)) {
      _C.b2();
      return;
    }
    (_C.r1(),
      (_C.kn = { txt: "LEVEL " + (_C.Ke + 1), f: _C.simFrame, t: performance.now() }),
      (_C.R.checkRestart = _C.R.checkRestart || []).push({ from: t, to: _C.Ke + 1, bank: _C.runBank, redoLeft: _C.Pn }));
  }

const Cg = "./assets/vid_001_pack_bg.mp4";
_C.sk = 4;

_C.yo = null;
_C.Ll = "none";
_C.Fg = 0;

function w2() {
    if (!(_C.yo || _C.Ll === "failed" || !Cg))
      try {
        const n =
            Cg.startsWith("./") || Cg.startsWith("data:")
              ? Cg
              : (() => {
                  const t = atob(Cg),
                    e = new Uint8Array(t.length);
                  for (let o = 0; o < t.length; o++) e[o] = t.charCodeAt(o);
                  return URL.createObjectURL(new Blob([e], { type: "video/mp4" }));
                })(),
          l = document.createElement("video");
        ((l.muted = !0),
          (l.defaultMuted = !0),
          (l.playsInline = !0),
          l.setAttribute("playsinline", ""),
          l.setAttribute("webkit-playsinline", ""),
          (l.preload = "auto"),
          (l.loop = !1),
          (l.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none"),
          l.addEventListener("error", () => {
            _C.Ll = "failed";
          }),
          l.addEventListener("loadeddata", () => {
            _C.Ll === "loading" && (_C.Ll = "ready");
          }),
          (_C.Ll = "loading"),
          (_C.yo = l),
          _C.Fg++,
          document.body.appendChild(l),
          (l.src = n),
          l.load());
      } catch {
        ((_C.Ll = "failed"), (_C.yo = null));
      }
  }

function _0() {
    try {
      _C.yo && _C.yo.pause();
    } catch {}
  }

function Ig() {
    const t = _C.ye;
    (_C._0(),
      !(!t || t.phase !== "clip") &&
        ((t.clip = !1),
        (t.phase = "sealed"),
        (t.taps = 0),
        (t.t0 = _C.Ua()),
        (_C.R.packs = _C.R.packs || []).push("clip fallback")));
  }

function Lg(t) {
    const e = _C.ye;
    !e ||
      e.phase !== "clip" ||
      ((e.skipped = !!t),
      (e.burstMs = t ? 350 : 600),
      _C.hp(),
      t && _C._0(),
      (_C.R.packs = _C.R.packs || []).push(t ? "clip skip" : "clip split"));
  }

function cp(t) {
    const e = _C.yo;
    if (!e || e.readyState < 2 || !e.videoWidth) return !1;
    const n = _C.X,
      l = (n * e.videoWidth) / e.videoHeight;
    return (
      _C.ctx2d.save(),
      (_C.ctx2d.globalAlpha = t),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.drawImage(e, (_C.S - l) / 2, 0, l, n),
      _C.ctx2d.restore(),
      !0
    );
  }

_C.Gs = ["COMMON", "RARE", "EPIC", "LEGENDARY"];
_C.v2 = {
      COMMON: "rgb(180,186,194)",
      RARE: "rgb(80,160,255)",
      EPIC: "rgb(186,110,255)",
      LEGENDARY: "rgb(255,200,70)",
    };

function Ua() {
    return _C.W0 ?? performance.now();
  }

function Dg(t) {
    return (
      (t = t | 0),
      () => {
        t = (t + 1831565813) | 0;
        let e = Math.imul(t ^ (t >>> 15), 1 | t);
        return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
      }
    );
  }

function Kr(t) {
    return _C.Ka.find((e) => e.id === t) || null;
  }

function ck(t) {
    const e = t();
    let n = 0;
    for (let l = 0; l < _C.N0.length; l++) if (((n += _C.N0[l]), e < n)) return l;
    return _C.N0.length - 1;
  }

function Qc(t) {
    let e = ck(t),
      n = _C.Ka.filter((o) => o.r === e);
    n.length || ((e = 0), (n = _C.Ka.filter((o) => o.r === 0)));
    const l = n[(t() * n.length) | 0];
    return {
      id: l.id,
      name: l.name,
      r: e,
      album: l.album,
      flavor: l.flavor,
      holo: !1,
      seed: (t() * 1e9) | 0,
      face: 0,
      flip: 0,
    };
  }

function fp() {
    const t = Dg((Math.random() * 1e9) | 0);
    let e = _C.m1 ? _C.m1.map((o) => ({ ...o, face: 0, flip: 0, holo: !!o.holo })) : [Qc(t), Qc(t), Qc(t)];
    _C.m1 = null;
    const n = e[0].r >= e[1].r && e[0].r >= e[2].r ? 0 : e[1].r >= e[2].r ? 1 : 2;
    if (n !== 1) {
      const o = e[1];
      ((e[1] = e[n]), (e[n] = o));
    }
    const l = _C.lr === 0;
    return (
      e.forEach((o, i) => {
        (((l && i === 1) || (!l && t() < (i === 1 ? 0.12 : 0.03))) && (o.holo = !0), (o.face = 0), (o.flip = 0));
      }),
      e
    );
  }

function w1() {
    const t = new Set();
    for (const e of _C.hn) e && e.id != null && t.add(e.id);
    return t;
  }

function up() {
    return _C.w1().size;
  }

function Hg(t) {
    let e = 0;
    for (const n of _C.hn) n && n.id === t && e++;
    return e;
  }

function fk(t) {
    return _C.hn.some((e) => e && e.id === t && e.holo);
  }

function Bg() {
    const t = new Map();
    for (const e of _C.hn) {
      if (!(e && e.holo)) continue;
      const n = t.get(e.id) || { id: e.id, n: 0, name: e.name, r: e.r, src: _C.Kr(e.id) };
      (n.n++, t.set(e.id, n));
    }
    return [...t.values()];
  }

function uk(t) {
    const e = _C.w1();
    let n = 0;
    for (const l of t.cards) e.has(l) && n++;
    return { n, total: t.cards.length };
  }

function Ng() {
    return _C.ht < _C.Gr
      ? ((_C.ga = { txt: "NEED " + _C.formatWorth(_C.Gr - _C.ht), f: performance.now() }), (_C.dt += 1), _C.playSfxCue("thunk", 0.5), !1)
      : ((_C.ht -= _C.Gr),
        _C._e++,
        _C.scheduleEconomySave(),
        (_C.ga = { txt: "PACK BOUGHT", f: performance.now() }),
        (_C.dt += 2),
        _C.playSfxCue("coin"),
        (_C.R.packs = _C.R.packs || []).push("buy"),
        !0);
  }

function openOwnedPack() {
    if (_C._e <= 0) return ((_C.ga = { txt: "BUY A PACK FIRST", f: performance.now() }), _C.playSfxCue("thunk", 0.5), !1);
    _C._e--;
    const t = _C.fp();
    return (
      _C.scheduleEconomySave(),
      t.forEach((e) => _C.g1(e.id)),
      (_C.ye = {
        phase: "sealed",
        taps: 0,
        need: _C.ap,
        t0: _C.Ua(),
        cards: t,
        fx: [],
        added: !1,
        burstAt: null,
        dealAt: null,
        msg: null,
      }),
      (_C.Ut = null),
      (_C.currentScreen = "packOpen"),
      _C.ensureAudioContext(),
      (_C.dt += 1),
      _C.playSfxCue("tink", 0.6),
      (_C.R.packs = _C.R.packs || []).push("open"),
      _C.w2(),
      (_C.ye.phase = "wait"),
      !0
    );
  }

function dk() {
    const t = _C.ye;
    if (!t || t.phase !== "wait") return !1;
    const e = _C.yo;
    if (e && _C.Ll !== "failed" && !e.error && e.readyState >= 2)
      try {
        e.currentTime = 0;
        const n = e.play();
        return (
          n &&
            n.catch &&
            n.catch(() => {
              ((_C.Ll = "failed"), _C.ye === t && t.phase === "clip" && _C.Ig());
            }),
          Object.assign(t, { phase: "clip", clip: !0, clipWall: performance.now(), snd3: !1, snd35: !1, skipped: !1 }),
          (_C.dt += 1),
          _C.playSfxCue("thunk", 0.5),
          !0
        );
      } catch {
        _C.Ll = "failed";
      }
    return (
      (t.phase = "sealed"),
      (t.taps = 0),
      (t.t0 = _C.Ua()),
      (_C.dt += 1),
      _C.playSfxCue("thunk", 0.5),
      (_C.R.packs = _C.R.packs || []).push("tap old opening"),
      !0
    );
  }

function _g() {
    !_C.ye ||
      _C.ye.added ||
      _C.ye.lab ||
      (_C.lr++,
      _C.ye.cards.forEach((t) => _C.hn.push({ id: t.id, name: t.name, r: t.r, album: t.album, holo: !!t.holo })),
      (_C.ye.added = !0),
      _C.scheduleEconomySave());
  }

function Yg() {
    _C._0();
    const t = _C.ye && _C.ye.lab;
    (_C.ye && !_C.ye.added && (_C._e++, _C.scheduleEconomySave()), (_C.ye = null), (_C.Ut = null), (_C.currentScreen = t ? "packLab" : "pack"));
  }

_C.Ie = { page: 0, picks: [], per: 15 };

function qc() {
    const t = [];
    for (const e of _C.Ka)
      (t.push({ id: e.id, name: e.name, r: e.r, album: e.album, flavor: e.flavor, holo: !1, src: e }),
        t.push({ id: e.id, name: e.name, r: e.r, album: e.album, flavor: e.flavor, holo: !0, src: e }));
    return t;
  }

function v1(t) {
    return t ? _C.Ie.picks.findIndex((e) => e.id === t.id && !!e.holo == !!t.holo) : -1;
  }

function Gg(t) {
    if (!t || t.id == null) return !1;
    const e = _C.v1(t);
    if (e >= 0) return (_C.Ie.picks.splice(e, 1), !1);
    _C.Ie.picks.length >= 3 && _C.Ie.picks.shift();
    const n = _C.Kr(t.id) || t;
    return (
      _C.Ie.picks.push({ id: n.id, name: n.name, r: n.r, album: n.album, flavor: n.flavor || t.flavor, holo: !!t.holo }),
      !0
    );
  }

function Vg(t) {
    const e = (l) => {
        const o = _C.Kr(l.id) || l;
        return {
          id: o.id,
          name: o.name,
          r: o.r,
          album: o.album,
          flavor: o.flavor,
          holo: !!l.holo,
          seed: (Math.random() * 1e9) | 0,
          face: 0,
          flip: 0,
        };
      },
      n = t.map(e);
    return n.length <= 0
      ? null
      : n.length === 1
        ? [e(t[0]), e(t[0]), e(t[0])]
        : n.length === 2
          ? [n[0], n[1], e(t[0])]
          : n.slice(0, 3);
  }

function Kg(t) {
    t = t || (_C.Ie.picks.length ? _C.Ie.picks.slice() : null);
    let e;
    if (t && t.length) e = _C.Vg(t);
    else {
      const n = Dg((Math.random() * 1e9) | 0);
      e = [Qc(n), Qc(n), Qc(n)];
      const l = e[0].r >= e[1].r && e[0].r >= e[2].r ? 0 : e[1].r >= e[2].r ? 1 : 2;
      if (l !== 1) {
        const o = e[1];
        ((e[1] = e[l]), (e[l] = o));
      }
      e.forEach((o, i) => {
        (n() < (i === 1 ? 0.12 : 0.03) && (o.holo = !0), (o.face = 0), (o.flip = 0));
      });
    }
    return (
      (_C.ye = {
        phase: "sealed",
        taps: 0,
        need: _C.ap,
        t0: _C.Ua(),
        cards: e,
        fx: [],
        added: !0,
        burstAt: null,
        dealAt: null,
        msg: null,
        lab: !0,
      }),
      _C.w2(),
      (_C.ye.phase = "wait"),
      (_C.Ut = null),
      (_C.currentScreen = "packOpen"),
      _C.ensureAudioContext(),
      (_C.dt += 1),
      _C.playSfxCue("tink", 0.6),
      e
    );
  }

function dp() {
    ((_C.K = null),
      (_C.currentScreen = "packLab"),
      (_C.Ie.page = _C.Ie.page || 0),
      (_C.Ie.picks = _C.Ie.picks || []),
      (_C.Ut = null),
      (_C.ye = null),
      (_C.R.menu = _C.R.menu || []).push("dev pack lab"));
  }

function Ug() {
    ((_C.Ut = null), _C.ye && _C.ye.lab && (_C.ye = null), (_C.currentScreen = "main"));
  }

function hk() {
    let t = {};
    try {
      t = {
        bank: localStorage.getItem(_C._s),
        held: localStorage.getItem(_C.x2),
        col: localStorage.getItem(_C.y1),
        open: localStorage.getItem(_C.g2),
      };
    } catch {
      t = {};
    }
    return { worth: _C.ht, held: _C._e, colN: _C.hn.length, opened: _C.lr, ls: t };
  }

function drawPackLabScreen() {
    const t = _C.qc(),
      e = _C.Ie.per || 15,
      n = Math.max(1, Math.ceil(t.length / e));
    ((_C.Ie.page = (((_C.Ie.page || 0) % n) + n) % n),
      _C.drawPixelText("PACK LAB", _C.S / 2, 8, 2.5, _C.We, 1),
      _C.drawPixelText("TEST ONLY - DOES NOT SAVE", _C.S / 2, 28, 1.5, _C.jn, 1),
      (_C.uiHitboxes.labTray = []));
    const l = 38,
      o = 57,
      i = 8,
      c = _C.S / 2 - (3 * l + 2 * i) / 2,
      s = 42;
    for (let k = 0; k < 3; k++) {
      const v = c + k * (l + i),
        A = s,
        T = _C.Ie.picks[k];
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
        _C.ctx2d.fillRect(v + 2, A + 3, l, o),
        T
          ? (_C.A2(v, A, l, o, T.id, T.holo),
            T.holo && (_C.ctx2d.save(), _C.ctx2d.translate(v + l / 2, A + o / 2), _C.drawCardHoloOverlay(l, o), _C.ctx2d.restore()),
            (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
            _C.ctx2d.fillRect(v - 1, A - 1, l + 2, 1),
            _C.ctx2d.fillRect(v - 1, A + o, l + 2, 1),
            _C.ctx2d.fillRect(v - 1, A - 1, 1, o + 2),
            _C.ctx2d.fillRect(v + l, A - 1, 1, o + 2))
          : ((_C.ctx2d.fillStyle = "rgb(12,10,16)"),
            _C.ctx2d.fillRect(v, A, l, o),
            (_C.ctx2d.fillStyle = "rgba(238,230,216,0.3)"),
            _C.ctx2d.fillRect(v, A, l, 1),
            _C.ctx2d.fillRect(v, A + o - 1, l, 1),
            _C.ctx2d.fillRect(v, A, 1, o),
            _C.ctx2d.fillRect(v + l - 1, A, 1, o),
            _C.drawPixelText(String(k + 1), v + l / 2, A + o / 2 - 6, 1.5, "rgb(70,76,88)", 1)),
        _C.uiHitboxes.labTray.push({ x: v, y: A, w: l, h: o, i: k }));
    }
    _C.uiHitboxes.cards = [];
    const f = 5,
      u = 46,
      d = 69,
      h = 4,
      y = (_C.S - (f * u + (f - 1) * h)) / 2,
      x = 106;
    t.slice(_C.Ie.page * e, _C.Ie.page * e + e).forEach((k, v) => {
      const A = v % f,
        T = (v / f) | 0,
        C = y + A * (u + h),
        H = x + T * (d + h),
        I = k.src || _C.Kr(k.id),
        D = _C.v1(k);
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
        _C.ctx2d.fillRect(C + 2, H + 3, u, d),
        I &&
          (_C.A2(C, H, u, d, k.id, k.holo),
          k.holo && (_C.ctx2d.save(), _C.ctx2d.translate(C + u / 2, H + d / 2), _C.drawCardHoloOverlay(u, d), _C.ctx2d.restore())),
        D >= 0 &&
          ((_C.ctx2d.fillStyle = "rgb(236,190,90)"),
          _C.ctx2d.fillRect(C - 2, H - 2, u + 4, 2),
          _C.ctx2d.fillRect(C - 2, H + d, u + 4, 2),
          _C.ctx2d.fillRect(C - 2, H, 2, d),
          _C.ctx2d.fillRect(C + u, H, 2, d),
          (_C.ctx2d.fillStyle = "rgba(0,0,0,0.7)"),
          _C.ctx2d.fillRect(C + u - 14, H + 2, 12, 12),
          _C.drawPixelText(String(D + 1), C + u - 8, H + 3, 1.5, _C.jn, 1)),
        _C.uiHitboxes.cards.push({ x: C, y: H, w: u, h: d, id: k.id, has: !0, src: I, holo: !!k.holo, r: k.r, name: k.name }));
    });
    const b = _C.Ie.page + 1;
    (_C.drawPixelText(b + " / " + n, _C.S / 2, 370, 1.5, _C.he, 1),
      _C.drawUiButton(16, 364, 70, 22, "PREV", "labPrev", n > 1),
      _C.drawUiButton(_C.S - 86, 364, 70, 22, "NEXT", "labNext", n > 1));
    const m = _C.Ie.picks.length > 0;
    (_C.drawUiButton(16, 396, 80, 28, "CLEAR", "labClear", m),
      _C.drawUiButton(104, 396, 168, 28, _C.Ie.picks.length ? "OPEN PICKED PACK" : "OPEN TEST PACK", "labOpen", !0),
      _C.drawUiButton(_C.S / 2 - 70, 444, 140, 28, "BACK", "back", !0));
  }

function drawUiButton(t, e, n, l, o, i, c) {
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
        t + n / 2,
        e + l / 2 - 6,
        o.length > 14 ? 1.5 : 2,
        c ? _C.tt : "rgb(200,208,216)",
        1,
        o.length > 12 ? "S" : "T",
        n - 8,
      ),
      (_C.uiHitboxes[i] = { x: t, y: e, w: n, h: l, lab: o }));
  }

function zg(t, e, n, l, o, i) {
    (_C.drawUiButton(t, e, n, l, o, i, !1), _C.ctx2d.save(), _C.ctx2d.beginPath(), _C.ctx2d.rect(t + 2, e + 2, n - 4, l - 4), _C.ctx2d.clip());
    const c = 7;
    for (let h = -l; h < n + l; h += c * 2)
      ((_C.ctx2d.fillStyle = "rgba(232,196,40,0.55)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(t + h, e),
        _C.ctx2d.lineTo(t + h + c, e),
        _C.ctx2d.lineTo(t + h + c - l, e + l),
        _C.ctx2d.lineTo(t + h - l, e + l),
        _C.ctx2d.closePath(),
        _C.ctx2d.fill());
    _C.ctx2d.restore();
    const s = n - 12,
      f = 13,
      u = t + (n - s) / 2,
      d = e + l - f - 4;
    ((_C.ctx2d.fillStyle = "rgba(16,18,24,0.88)"),
      _C.ctx2d.fillRect(u, d, s, f),
      _C.drawPixelText("UNDER CONSTRUCTION", t + n / 2, d + 3, 1, "rgb(255,220,100)", 1, "S", s - 4),
      (_C.uiHitboxes[i].shut = !0),
      (_C.uiHitboxes[i].tag = "UNDER CONSTRUCTION"));
  }

function pk() {
    (_C.Hl("COMING SOON", 2e3), _C.playSfxCue("thunk", 0.5));
  }

_C.V122HB = new Image();

_C.V122HB.src = "./assets/img_125_src.webp";

const k2 = { x: 0.09, y: 0.16, w: 0.82, h: 0.67 };

function yk(t, e) {
    return { x: -t / 2 + k2.x * t, y: -e / 2 + k2.y * e, w: k2.w * t, h: k2.h * e };
  }

_C.V122HM = ["CLASSIC", "COSMOS", "CRACKED ICE", "SUNBURST", "DIAGONAL"];

_C.v122hm = 0;
})();
