// Rent & bills (refreshRentStatus, getBillsForDate, payBillByKind, payElectricBill), worldtimeapi sync, paycheck (drawPaycheckScreen), transitions (transitionToScreen) & furniture shop
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.ki = ki;
  _C.xf = xf;
  _C.refreshRentStatus = refreshRentStatus;
  _C.getBillsForDate = getBillsForDate;
  _C.qp = qp;
  _C.nb = nb;
  _C.payBillByKind = payBillByKind;
  _C.Zp = Zp;
  _C.payElectricBill = payElectricBill;
  _C.ob = ob;
  _C.rb = rb;
  _C.sb = sb;
  _C.ny = ny;
  _C.Q2 = Q2;
  _C.t8 = t8;
  _C.V1 = V1;
  _C.getSyncedNow = getSyncedNow;
  _C.td = td;
  _C.syncWorldTimeApi = syncWorldTimeApi;
  _C.isDaytimeHours = isDaytimeHours;
  _C.n8 = n8;
  _C.drawPaycheckScreen = drawPaycheckScreen;
  _C.u8 = u8;
  _C.ry = ry;
  _C.k8 = k8;
  _C.handleCardPickTap = handleCardPickTap;
  _C.od = od;
  _C.bb = bb;
  _C.transitionToScreen = transitionToScreen;
  _C.xr = xr;
  _C.startScreenTransition = startScreenTransition;
  _C.ld = ld;
  _C.ad = ad;
  _C.clearHoverState = clearHoverState;
  _C.vb = vb;
  _C.kb = kb;
  _C.O8 = O8;
  _C.gr = gr;
  _C.Sb = Sb;
  _C._l = _l;
  _C.uy = uy;
  _C.Mb = Mb;
  _C.Tb = Tb;
  _C.dy = dy;
  _C.nl = nl;
  _C.z1 = z1;
  _C.F8 = F8;
  _C.J0 = J0;
  _C.Pb = Pb;
  _C.Cb = Cb;
  _C.Fb = Fb;
  _C.drawRoomOverlay = drawRoomOverlay;
  _C.xy = xy;
  _C.Db = Db;
  _C.sd = sd;
  _C.cd = cd;
  _C.Hb = Hb;
  _C.ka = ka;
  _C.addItemToStoreCart = addItemToStoreCart;
  _C.V8 = V8;
  _C.Xn = Xn;
  _C.Nb = Nb;
  _C.U8 = U8;
  _C.Wb = Wb;
  _C.Tn = Tn;
  _C.Ge = Ge;
  _C.q0 = q0;
  _C.my = my;
  _C.J8 = J8;
  _C.Q8 = Q8;
  _C.nd = nd;
  _C.v8 = v8;
  _C.w8 = w8;
  _C.yb = yb;

function ki(t) {
    const e = t.getDay();
    return e === 3 || e === 6;
  }

function QS(t) {
    let e = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const n = _C.wi();
    for (e < n && (e = new Date(n.getTime())); !ki(e);) e = _C.dr(e, 1);
    return e;
  }

function xf() {
    const t = _C.xo(),
      e = _C.wi(),
      n = new Set(_C.ao.elecPaid || []),
      l = [];
    for (let u = e; u < t; u = _C.dr(u, 1)) {
      const d = _C.we(u);
      ki(u) && !n.has(d) && !_C.yf(d) && l.push(u);
    }
    const o = QS(t),
      i = n.has(_C.we(o)) || _C.yf(_C.we(o)),
      c = ki(t) && t >= e && _C.we(t) === _C.we(o) && !i,
      s = l.length > 0,
      f = (l.length + (c ? 1 : 0)) * _C.H1;
    return { missed: l, upcoming: o, upPaid: i, dueToday: c, overdue: s, owe: f, paid: n };
  }

function refreshRentStatus() {
    const t = _C.xf();
    return ((_C.so = _C.j0 == null ? !t.overdue : !!_C.j0), t);
  }

function getBillsForDate(t) {
    t || (t = _C.we(_C.xo()));
    const e = _C.e0(t),
      n = _C.xo(),
      l = new Set(_C.ao.rentPaid || []),
      o = new Set(_C.ao.elecPaid || []),
      i = [];
    if (e.getDay() === 0 && e >= _C.hf()) {
      const c = _C.pf(t),
        s = l.has(t) || c <= 0,
        f = e > n,
        u = e < n && !s,
        d = s ? 0 : f ? _C.jp(c) : c;
      i.push({
        kind: "rent",
        iso: t,
        paid: s,
        early: f,
        overdue: u,
        due: !s && !f && !u,
        price: d,
        full: c || _C.z0,
        free: c <= 0,
        label: c <= 0 ? "RENT FREE" : s ? "RENT PAID" : f ? "PAY RENT EARLY" : u ? "RENT OVERDUE" : "RENT DUE",
      });
    }
    if (ki(e) && e >= _C.wi()) {
      const c = _C.yf(t),
        s = o.has(t) || c,
        f = e > n,
        u = e < n && !s,
        d = s ? 0 : _C.H1;
      i.push({
        kind: "elec",
        iso: t,
        paid: s,
        early: f,
        overdue: u,
        due: !s && !f && !u,
        price: d,
        full: c ? 0 : _C.H1,
        free: c,
        label: c ? "ELECTRIC FREE" : s ? "ELECTRIC PAID" : f ? "PAY ELECTRIC" : u ? "ELECTRIC OVERDUE" : "PAY ELECTRIC",
      });
    }
    return { iso: t, items: i, title: lb[e.getMonth()].slice(0, 3) + " " + e.getDate() };
  }

function qp(t) {
    return (_C.refreshRentStatus(), (_C.K = { kind: "bills", f: _C.simFrame, warn: null, iso: t || _C.we(_C.xo()) }), _C.ensureAudioContext(), (_C.dt += 1), _C.playSfxCue("tink", 0.6), _C.K);
  }

function nb() {
    return _C.qp(_C.we(_C.xo()));
  }

function payBillByKind(t, e) {
    const n = _C.getBillsForDate(e),
      l = (n.items || []).find((c) => c.kind === t);
    if (!l || l.paid) return !1;
    if (_C.ht < l.price) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= l.price), _C.scheduleEconomySave());
    const o = t === "rent" ? "rentPaid" : "elecPaid",
      i = new Set(_C.ao[o] || []);
    return (
      i.add(n.iso),
      (_C.ao[o] = [...i]),
      _C.K2(),
      t === "elec" && _C.refreshRentStatus(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.ensureAudioContext(),
      (_C.dt += 2),
      _C.currentScreen === "pcbills" ? _C.playSfxCue("coin", 0.15) : _C.playSfxCue("coin"),
      !0
    );
  }

function Zp(t) {
    if (t || (_C.K && _C.K.kind === "bills" && _C.K.iso)) return _C.payBillByKind("rent", t || _C.K.iso);
    const e = _C.N1();
    if (!e.total) return !1;
    if (_C.ht < e.total) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= e.total), _C.scheduleEconomySave());
    const n = new Set(_C.ao.rentPaid || []);
    for (const l of e.missed) n.add(_C.we(l));
    return (
      e.current && n.add(_C.we(e.upcoming)),
      (_C.ao.rentPaid = [...n]),
      _C.K2(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.ensureAudioContext(),
      (_C.dt += 2),
      _C.playSfxCue("coin"),
      !0
    );
  }

function payElectricBill(t) {
    if (t || (_C.K && _C.K.kind === "bills" && _C.K.iso)) return _C.payBillByKind("elec", t || _C.K.iso);
    const e = _C.xf();
    if (!e.owe) return !1;
    if (_C.ht < e.owe) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= e.owe), _C.scheduleEconomySave());
    const n = new Set(_C.ao.elecPaid || []);
    for (const l of e.missed) n.add(_C.we(l));
    return (
      e.dueToday && n.add(_C.we(e.upcoming)),
      (_C.ao.elecPaid = [...n]),
      _C.K2(),
      _C.refreshRentStatus(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.ensureAudioContext(),
      (_C.dt += 2),
      _C.playSfxCue("coin"),
      !0
    );
  }

function ob(t) {
    ((t = t || {}),
      (_C.Tu = !0),
      (_C.Oa = !1),
      (_C.b0 = null),
      (_C.i1 = {}),
      (_C.Qn = !1),
      (_C.di = !1),
      (_C.levelIndex = 0),
      (_C.Ce = _C.w0()),
      (_C.pa = { balls: 0, inv: [], boost: null }),
      (_C.gn = null));
    try {
      const e = _C.Oe,
        n = [];
      for (let l = 0; l < localStorage.length; l++) {
        const o = localStorage.key(l);
        if (o && o.indexOf(e) === 0) {
          if (e === "glassdrop." && o.indexOf("glassdrop.tester.") === 0) continue;
          n.push(o);
        }
      }
      n.forEach((l) => localStorage.removeItem(l));
    } catch {}
    ((_C.ht = _C.Va),
      (_C._e = 0),
      (_C.hn = []),
      (_C.lr = 0),
      typeof _C.scheduleEconomySave == "function" && _C.scheduleEconomySave(),
      (_C.Ke = 0),
      (_C.Vn = 0),
      (_C.Pn = _C.Pl),
      typeof _C.saveCheckpoint == "function" && _C.saveCheckpoint());
    try {
      localStorage.removeItem(_C.SAVE_KEY_RUN);
    } catch {}
    ((_C.ao = { rentPaid: [], elecPaid: [] }),
      (_C.so = !0),
      (_C.$r = null),
      (Qr = null),
      (_C.j0 = null),
      (_C.ur = null),
      (_C.df = !1),
      (_C.Pe = { week: null, days: [], wins: 0, quests: 0, paid: {} }));
    try {
      (localStorage.removeItem(_C.$p), localStorage.removeItem(_C.Jp), localStorage.removeItem(_C.Qp));
    } catch {}
    (Object.assign(_C.Ot, { sound: !0, vol: 0.8, shake: !0, vib: !0 }),
      typeof _C.Gi == "function" && _C.Gi(),
      (_C.runBank = _C.Mu),
      typeof _C.I5 == "function" && void 0,
      (_C.K = null),
      (_C.io = null),
      (_C.Le = null),
      typeof _C.el < "u" && ((_C.el = 0), (Si = 0), ($0 = "phone"), (_C.q2 = null), (_C.Z2 = !1), (_C.G1 = null)));
    try {
      typeof _C.sc == "function" && typeof _C.$ < "u" && _C.$ && _C.$.open && _C.sc();
    } catch {}
    (typeof _C.Se < "u" && ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null)), (_C.wa = Object.assign({}, cy)));
    try {
      localStorage.removeItem(fy);
    } catch {}
    try {
      for (const e of Object.keys(localStorage))
        e.indexOf(_C.Oe) === 0 &&
          !(_C.Oe === "glassdrop." && e.indexOf("glassdrop.tester.") === 0) &&
          localStorage.removeItem(e);
    } catch {}
    return t.noReload
      ? ((_C.Tu = !1),
        typeof _C.a1 == "function" && _C.a1(),
        _C.qs(),
        _C.t0(),
        _C.refreshRentStatus(),
        { reloaded: !1, packBank: _C.ht, checkLevel: _C.Ke, redoLeft: _C.Pn, power: _C.so, lsNs: _C.Oe, level: _C.levelIndex + 1 })
      : (location.reload(), { reloaded: !0 });
  }

_C.hr = [46, 74.5, 103.5, 132.5, 161, 190, 218.5, 247.5];
_C.W1 = [259, 289, 319.5, 350, 381, 412.5];
const lb = [
      "JANUARY",
      "FEBRUARY",
      "MARCH",
      "APRIL",
      "MAY",
      "JUNE",
      "JULY",
      "AUGUST",
      "SEPTEMBER",
      "OCTOBER",
      "NOVEMBER",
      "DECEMBER",
    ];
_C.j2 = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const ey = "rgb(48,32,22)";
_C._1 = "rgb(176,46,40)";
const qS = "rgba(176,46,40,0.45)";

function ab(t) {
    return (t.getDay() + 6) % 7;
  }

function ib(t) {
    if (t <= 5) return _C.W1.slice();
    const e = _C.W1[0],
      n = _C.W1[_C.W1.length - 1],
      l = [];
    for (let o = 0; o <= 6; o++) l.push(e + ((n - e) * o) / 6);
    return l;
  }

function rb(t, e) {
    const n = new Date(t, e, 1),
      l = ab(n),
      o = new Date(t, e + 1, 0).getDate(),
      i = Math.ceil((l + o) / 7),
      c = ib(i),
      s = [];
    for (let f = 1; f <= o; f++) {
      const u = l + f - 1,
        d = (u / 7) | 0,
        h = u % 7,
        y = _C.hr[h],
        x = c[d],
        g = _C.hr[h + 1] - y,
        b = c[d + 1] - x,
        m = new Date(t, e, f);
      s.push({
        day: f,
        row: d,
        col: h,
        x: y,
        y: x,
        w: g,
        h: b,
        sun: m.getDay() === 0,
        elec: typeof ki == "function" && ki(m),
        dow: _C.j2[h],
        iso: typeof _C.we == "function" ? _C.we(m) : null,
      });
    }
    return { Y: t, M: e, start: l, weeks: i, dim: o, gy: c, dow: _C.j2.slice(), cells: s };
  }

function Y1(t, e, n, l) {
    let o = (t * 1e4 + e * 100 + n) * 9 + (l || 0) * 17;
    return ((o = Math.imul(o ^ 2654435769, 2246822507)), ((o >>> 0) % 1e4) / 1e4);
  }

function ZS(t, e, n, l) {
    const o = (l - 0.5) * 0.4,
      i = n * 0.36;
    (_C.ctx2d.save(), _C.ctx2d.translate(t, e), _C.ctx2d.rotate(o), (_C.ctx2d.fillStyle = _C._1));
    function c(f, u, d, h) {
      for (let x = 0; x <= 8; x++) {
        const g = x / 8,
          b = f + (d - f) * g,
          m = u + (h - u) * g;
        _C.ctx2d.fillRect(b - 0.7, m - 0.7, 1.5, 1.5);
      }
    }
    const s = () => (Y1((l * 1e3) | 0, 1, 1, Math.random() ? 0 : 1) - 0.5) * 1.2;
    (c(-i + (Y1(1, 1, 1, l * 9) - 0.5), -i * 0.9, i, -i * 0.1 + (Y1(2, 2, 2, l * 3) - 0.5) * 1.4),
      c(i * 0.95, -i, -i, i * 0.9 + (Y1(3, 3, 3, l * 5) - 0.5) * 1.2),
      _C.ctx2d.restore());
  }

function sb(t, e, n, l, o) {
    ((e = e || _C.e0(t)), (n = n || _C.xo()), (l = l || new Set(_C.ao.rentPaid || [])), (o = o || new Set(_C.ao.elecPaid || [])));
    const i = e < n,
      c = "rgb(80,110,70)";
    return e.getDay() === 0 && typeof _C.hf == "function" && e >= _C.hf() && _C.pf(t) > 0
      ? l.has(t)
        ? { mark: "PAID", colr: c, past: i }
        : { mark: i ? "OVERDUE!" : "RENT", colr: _C._1, past: i }
      : typeof ki == "function" && ki(e) && typeof _C.wi == "function" && e >= _C.wi() && !_C.yf(t)
        ? o.has(t)
          ? { mark: "PAID", colr: c, past: i }
          : { mark: i ? "OVERDUE!" : "ELEC", colr: _C._1, past: i }
        : { mark: null, colr: _C._1, past: i };
  }

function ny() {
    const t = _C.xo(),
      e = t.getFullYear(),
      n = t.getMonth(),
      l = t.getDate(),
      o = new Date(e, n, 1),
      i = ab(o),
      c = new Date(e, n + 1, 0).getDate(),
      s = ib(Math.ceil((i + c) / 7)),
      f = _C.N1(),
      u = _C.xf();
    _C.refreshRentStatus();
    const d = new Set(_C.ao.rentPaid || []),
      h = new Set(_C.ao.elecPaid || []);
    _C.drawPixelText(lb[n] + " " + e, _C.S / 2, 216, 1.5, ey, 1);
    for (let v = 0; v < 7; v++) {
      const A = (_C.hr[v] + _C.hr[v + 1]) / 2;
      _C.drawPixelText(_C.j2[v], A, 226.5, 1, ey, 1);
    }
    _C.uiHitboxes.calCells = [];
    for (let v = 1; v <= c; v++) {
      const A = i + v - 1,
        T = (A / 7) | 0,
        C = A % 7;
      if (T >= s.length - 1) continue;
      const H = _C.hr[C],
        I = s[T],
        D = _C.hr[C + 1] - H,
        W = s[T + 1] - I,
        z = H + D / 2,
        q = I + W / 2,
        it = new Date(e, n, v),
        rt = _C.we(it),
        pt = v === l,
        st = it < t,
        Mt = it.getDay() === 0,
        _t = ki(it);
      (_C.drawPixelText(String(v), z, I + 3, 1.5, ey, 1),
        st
          ? ZS(z, q + 1, Math.min(D, W), Y1(e, n + 1, v, 0))
          : pt &&
            (_C.ctx2d.save(),
            (_C.ctx2d.strokeStyle = qS),
            (_C.ctx2d.lineWidth = 1.2),
            _C.ctx2d.beginPath(),
            _C.ctx2d.arc(z, q + 1, Math.min(D, W) * 0.36, 0, 6.2832),
            _C.ctx2d.stroke(),
            _C.ctx2d.restore()));
      const se = _C.sb(rt, it, t, d, h);
      (se.mark && _C.drawPixelText(se.mark, z, I + W - 14, 1.5, se.colr, 1, "S", D - 2),
        _C.uiHitboxes.calCells.push({
          x: H,
          y: I,
          w: D,
          h: W,
          day: v,
          iso: rt,
          sun: Mt,
          elec: _t,
          mark: se.mark,
          colr: se.colr,
          past: st,
          isToday: pt,
          hasX: !!st,
          markY: I + W - 14,
        }));
    }
    const y = f.total > 0 || u.owe > 0,
      x = f.currentKind === "early" ? "PAY EARLY" : f.total || u.owe ? "PAY BILLS" : "PAID UP",
      g = Math.round((_C.S - 160) / 2),
      b = 418,
      m = 160,
      k = 28;
    (_C.J0("payBill", g, b, m, k, [[x, y ? _C.tt : "rgb(180,170,150)", [2, 1.5], "T"]], _C.nl("payBill", g, b, m, k)),
      (_C.uiHitboxes.payBill = { x: g, y: b, w: m, h: k, lab: x }),
      (_C.uiHitboxes.calPage = { x: _C.hr[0], y: 210, w: _C.hr[7] - _C.hr[0], h: 230 }));
  }

_C.cb = 6;
_C.fb = 18;

let Qr = null;
_C.j0 = null;
_C.$2 = null;
let J2 = null;
let oy = null;
let ly = null;
let ub = null;

function Q2() {
    return typeof _C.getSyncedNow == "function" ? _C.getSyncedNow() : Qr ? new Date(Qr.getTime()) : new Date();
  }

function t8(t) {
    return t
      ? ((Qr = t instanceof Date ? new Date(t.getTime()) : new Date(t)), isNaN(Qr.getTime()) && (Qr = null), _C.Q2())
      : ((Qr = null), _C.Q2());
  }

const db = _C.Oe + "v100.time";

let Si = 0;
_C.el = 0;
let $0 = "phone";
_C.q2 = null;
_C.Z2 = !1;
_C.G1 = null;

try {
    const t = JSON.parse(localStorage.getItem(db) || "null");
    t && typeof t == "object" && ((Si = +t.offset || 0), (_C.el = +t.last || 0), ($0 = t.source || "phone"));
  } catch {}

function V1() {
    try {
      localStorage.setItem(db, JSON.stringify({ offset: Si, last: _C.el, source: $0 }));
    } catch {}
  }

function K1() {
    return _C.q2 != null ? +_C.q2 : Date.now();
  }

function getSyncedNow() {
    if (Qr) return new Date(Qr.getTime());
    let t = K1() + (Si || 0);
    return (_C.el && t < _C.el && (t = _C.el), t > _C.el && ((_C.el = t), _C.V1()), new Date(t));
  }

function td() {
    const t = _C.getSyncedNow();
    return { offset: Si, last: _C.el, source: $0, ms: t.getTime(), iso: _C.we(t), phone: K1(), blocked: !!_C.Z2, mock: _C.G1 };
  }

function e8(t) {
    try {
      const e = JSON.parse(t);
      if (e && e.unixtime) return e.unixtime * 1e3;
      const n = e && (e.datetime || e.dateTime || e.currentDateTime);
      if (n) {
        const l = Date.parse(n);
        if (isFinite(l)) return l;
      }
    } catch {}
    return null;
  }

async function syncWorldTimeApi() {
    const t = (l, o) => {
      const i = K1();
      ((Si = l - i), ($0 = o));
      const c = i + Si;
      return (c > _C.el && (_C.el = c), _C.V1(), _C.td());
    };
    if (_C.G1 != null) return t(+_C.G1, "api");
    if (_C.Z2) {
      $0 = Si ? "api-stale" : "phone";
      const l = K1() + (Si || 0);
      return (l > _C.el && (_C.el = l), _C.V1(), _C.td());
    }
    const e = ["https://worldtimeapi.org/api/ip", "https://timeapi.io/api/Time/current/zone?timeZone=America/New_York"];
    for (const l of e)
      try {
        const o = new AbortController(),
          i = setTimeout(() => o.abort(), 2500),
          c = await fetch(l, { signal: o.signal });
        if ((clearTimeout(i), !c.ok)) continue;
        const s = e8(await c.text());
        if (!s || !isFinite(s)) continue;
        return t(s, "api");
      } catch {
        continue;
      }
    $0 = Si ? "api-stale" : "phone";
    const n = K1() + (Si || 0);
    return (n > _C.el && (_C.el = n), _C.V1(), _C.td());
  }

typeof _C.syncWorldTimeApi == "function" && _C.syncWorldTimeApi();

function isDaytimeHours(t) {
    t = t || _C.Q2();
    const e = t.getHours() + t.getMinutes() / 60 + t.getSeconds() / 3600;
    return e >= _C.cb && e < _C.fb;
  }

function n8(t) {
    return ((_C.j0 = t == null ? null : !!t), typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus(), _C.so);
  }

function drawPaycheckScreen() {
    (_C.t0(), (_C.ctx2d.fillStyle = "rgb(8,10,18)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    for (let l = 24; l < _C.X; l += 4) ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.015)"), _C.ctx2d.fillRect(0, l, _C.S, 1));
    _C.drawPixelText("PAYCHECK", _C.S / 2, 28, 3, _C.tt, 1);
    const t = _C.vi();
    _C.drawPixelText((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), _C.S / 2, 48, 1.3, _C.tt, 1);
    const e = [
      ["BASE PAY", t.base],
      ["DAYS PLAYED " + t.days.length, t.dayPay],
      ["LEVELS WON " + t.wins, t.winPay],
      ["QUESTS " + t.quests, t.questPay],
    ];
    let n = 84;
    (e.forEach(([l, o]) => {
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"),
        _C.ctx2d.fillRect(18, n - 14, 252, 28),
        _C.drawPixelText(l, 90, n, 1.5, _C.tt, 1),
        _C.drawPixelText(String(o) + " " + _C.De, 232, n, 1.6, _C.Bn, 1),
        (n += 36));
    }),
      (_C.ctx2d.fillStyle = "rgba(127,227,255,0.18)"),
      _C.ctx2d.fillRect(18, n - 14, 252, 32),
      _C.drawPixelText("THIS WEEK", 90, n + 2, 1.7, _C.tt, 1),
      _C.drawPixelText(String(t.total) + " " + _C.De, 232, n + 2, 2, _C.Bn, 1),
      (n += 52),
      t.paid
        ? _C.drawPixelText("PAID " + t.paidAmt + " " + _C.De, _C.S / 2, n, 1.7, _C.Bn, 1)
        : t.canCollect
          ? (_C.drawPixelText("PAYDAY TODAY", _C.S / 2, n, 1.7, _C.tt, 1),
            (_C.uiHitboxes.collect = { x: 74, y: n + 16, w: 140, h: 32, lab: "COLLECT" }),
            (_C.ctx2d.fillStyle = "rgb(22,28,44)"),
            _C.ctx2d.fillRect(74, n + 16, 140, 32),
            (_C.ctx2d.strokeStyle = _C.tt),
            _C.ctx2d.strokeRect(74, n + 16, 140, 32),
            _C.drawPixelText("COLLECT", _C.S / 2, n + 32, 1.6, _C.tt, 1))
          : _C.drawPixelText("NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"), _C.S / 2, n, 1.5, _C.tt, 1),
      (_C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      (_C.uiHitboxes.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !0),
      _C.drawPixelText("YOUR WORTH  " + _C.formatWorth(_C.ht) + " " + _C.De, _C.S / 2, 500, 1.4, _C.Bn, 1));
  }

function u8() {
    (_C.j.home_cal ? _C.ctx2d.drawImage(_C.j.home_cal, 0, 0, _C.S, _C.X) : ((_C.ctx2d.fillStyle = "rgb(20,14,10)"), _C.ctx2d.fillRect(0, 0, _C.S, _C.X)),
      _C.ny(),
      _C.Js("xClose", _C.S - 30, 6, 24, !0));
  }

const d8 = {
      photo: { x: 40, y: 62, w: 80, h: 80 },
      photoHit: { x: 34, y: 56, w: 90, h: 106 },
      card: { x: 144, y: 68, w: 116, h: 84 },
      quest: { x: 34, y: 180, w: 104, h: 82 },
      goal: { x: 166, y: 180, w: 78, h: 78 },
      task: { x: 74, y: 282, w: 134, h: 88 },
    },
    h8 = [
      [93, 404],
      [143, 404],
      [184, 402],
      [90, 440],
      [137, 442],
      [200, 440],
    ],
    p8 = ["PERK SLOT 1", "PERK SLOT 2", "PERK SLOT 3", "PERK SLOT 4", "PERK SLOT 5", "PERK SLOT 6"];

_C.qr = !1;
_C.Mi = null;

const iy = {
    card: { x: 138, y: 60, w: 128, h: 98, lab: "REPORT CARD" },
    quest: { x: 28, y: 172, w: 118, h: 96, lab: "QUESTS" },
    goal: { x: 158, y: 172, w: 94, h: 94, lab: "GOALS" },
    task: { x: 70, y: 274, w: 150, h: 102, lab: "TASKS" },
  };

let n0 = null,
    o0 = null;

_C.In = { pos: 0, tgt: 0, drag: 0, t: 0 };

function nd(t, e) {
    (_C.ensureAudioContext(), (_C.dt += 1), _C.playSampledSfx(t, 0.9) || _C.playSfxCue(e || "tink", 0.5));
  }

function y8(t) {
    ((n0 = { k: t, t0: performance.now() }),
      (_C.Mi = null),
      nd("cardPick"),
      (_C.R.menu = _C.R.menu || []).push("profile>zoom:" + t));
  }

function x8() {
    ((n0 = null), nd("cardPlace"));
  }

function g8() {
    const t = iy[n0.k];
    if (!t) {
      n0 = null;
      return;
    }
    const e = _C.ctx2d.getTransform(),
      n = Math.max(1, Math.round(t.w * e.a)),
      l = Math.max(1, Math.round(t.h * e.d));
    (o0 || (o0 = document.createElement("canvas")),
      (o0.width !== n || o0.height !== l) && ((o0.width = n), (o0.height = l)));
    const o = o0.getContext("2d");
    (o.setTransform(1, 0, 0, 1, 0, 0),
      o.clearRect(0, 0, n, l),
      o.drawImage(_C.It, t.x * e.a + e.e, t.y * e.d + e.f, n, l, 0, 0, n, l));
    const i = Math.min(1, (performance.now() - n0.t0) / 220),
      c = 1 - Math.pow(1 - i, 3),
      s = Math.min((_C.S - 20) / t.w, (_C.X - 96) / t.h),
      f = t.w * s,
      u = t.h * s,
      d = _C.S / 2 - f / 2,
      h = _C.X / 2 - u / 2 - 6,
      y = t.x + (d - t.x) * c,
      x = t.y + (h - t.y) * c,
      g = t.w + (f - t.w) * c,
      b = t.h + (u - t.h) * c;
    if (
      ((_C.ctx2d.fillStyle = "rgba(4,5,9," + (0.88 * c).toFixed(3) + ")"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.ctx2d.save(),
      (_C.ctx2d.fillStyle = "rgba(0,0,0," + (0.45 * c).toFixed(3) + ")"),
      _C.ctx2d.fillRect(y + 3, x + 5, g, b),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      (_C.ctx2d.imageSmoothingQuality = "high"),
      _C.ctx2d.drawImage(o0, y, x, g, b),
      _C.ctx2d.restore(),
      i >= 1)
    ) {
      const m = "TAP ANYWHERE TO CLOSE",
        k = _C.Tn(m, _C.S - 40, 1.2, "S");
      _C.drawPixelText(m, _C.S / 2, Math.min(_C.X - 18, h + u + 12), k, _C.tt, 0.85, "S");
    }
    _C.uiHitboxes.zoom = { k: n0.k, x: d, y: h, w: f, h: u, u: i };
  }

function ry(t) {
    const e = _C.Oo.length;
    ((_C.In.tgt = _C.at(Math.round(_C.In.tgt) + t, 0, e - 1)), (_C.In.drag = 0), (_C.dt += 1), _C.playSfxCue("tink", 0.35));
  }

function m8(t, e, n, l, o, i, c, s) {
    const f = yb(i),
      u = n * 0.07,
      d = n - 2 * u;
    (_C.ctx2d.save(),
      (_C.ctx2d.globalAlpha = s),
      _C.ctx2d.translate(t, e),
      _C.ctx2d.rotate(o),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(-n / 2 + 3, -l / 2 + 5, n, l),
      (_C.ctx2d.fillStyle = "rgb(236,229,212)"),
      _C.ctx2d.fillRect(-n / 2, -l / 2, n, l),
      (_C.ctx2d.fillStyle = "rgba(255,255,255,0.35)"),
      _C.ctx2d.fillRect(-n / 2, -l / 2, n, 1),
      (_C.ctx2d.fillStyle = "rgba(120,100,80,0.25)"),
      _C.ctx2d.fillRect(-n / 2, l / 2 - 1, n, 1));
    const h = -n / 2 + u,
      y = -l / 2 + u;
    if (((_C.ctx2d.fillStyle = "rgb(134,136,138)"), _C.ctx2d.fillRect(h, y, d, d), f)) {
      (_C.ctx2d.save(), _C.ctx2d.beginPath(), _C.ctx2d.rect(h, y, d, d), _C.ctx2d.clip());
      const T = Math.min(d / (f.width / 2), d / (f.height / 2)) * 0.95,
        C = (f.width / 2) * T,
        H = (f.height / 2) * T;
      ((_C.ctx2d.imageSmoothingEnabled = !1), _C.ctx2d.drawImage(f, h + d / 2 - C / 2, y + d - H - d * 0.16, C, H), _C.ctx2d.restore());
    }
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.12)"), _C.ctx2d.fillRect(h, y, d, 1));
    const x = y + d + (l / 2 - (y + d)) / 2;
    (_C.ctx2d.restore(), _C.ctx2d.save(), (_C.ctx2d.globalAlpha = s), _C.ctx2d.translate(t, e), _C.ctx2d.rotate(o));
    const g = Math.min(n * 0.12, 13),
      b = '"Cork Patrick"';
    _C.ctx2d.font = g.toFixed(2) + "px " + b;
    let m = i.name + " HAND",
      k = _C.ctx2d.measureText(m).width,
      v = n - 2 * u - 4,
      A = g;
    (k > v && ((A = (g * v) / k), (_C.ctx2d.font = A.toFixed(2) + "px " + b)),
      (_C.ctx2d.textAlign = "center"),
      (_C.ctx2d.textBaseline = "alphabetic"),
      (_C.ctx2d.fillStyle = "#1e110a"),
      _C.ctx2d.fillText(m, 0, x + A * 0.33),
      c &&
        ((_C.ctx2d.font = (A * 0.62).toFixed(2) + "px " + b),
        (_C.ctx2d.fillStyle = "#8a2a1e"),
        _C.ctx2d.fillText("CURRENT", 0, x + A * 0.33 + A * 0.8)),
      (_C.ctx2d.fillStyle = "rgb(196,46,40)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, -l / 2 + 3, 3.2, 0, Math.PI * 2),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgba(255,255,255,0.5)"),
      _C.ctx2d.fillRect(-1.2, -l / 2 + 1.6, 1, 1),
      _C.ctx2d.restore());
  }

function b8() {
    const t = performance.now(),
      e = Math.min(100, t - (_C.In.t || t));
    _C.In.t = t;
    const n = _C.Oo.length;
    ((_C.In.pos += (_C.In.tgt - _C.In.pos) * (1 - Math.exp(-e / 90))),
      Math.abs(_C.In.tgt - _C.In.pos) < 0.002 && (_C.In.pos = _C.In.tgt),
      (_C.ctx2d.fillStyle = "rgba(4,5,9,0.86)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const l = "CHOOSE YOUR HAND",
      o = _C.Tn(l, _C.S - 40, 2, "T");
    _C.drawPixelText(l, _C.S / 2, _C.X / 2 - 150, o, _C.tt, 1);
    const i = Math.min(150, _C.S * 0.5),
      c = i * 1.22,
      s = i * 1.08,
      f = _C.X / 2 - 8,
      u = (_C.In.drag || 0) / s,
      d = _C.In.pos - u;
    _C.uiHitboxes.pick = [];
    const h = _C.Oo.map((v, A) => A).sort((v, A) => Math.abs(A - d) - Math.abs(v - d));
    for (const v of h) {
      const A = v - d,
        T = Math.abs(A);
      if (T > 2.2) continue;
      const C = 1 - 0.2 * Math.min(1, T),
        H = _C.S / 2 + A * s,
        I = i * C,
        D = c * C,
        W = (v % 2 ? 1 : -1) * 0.035 * (0.4 + 0.6 * Math.min(1, T)),
        z = 1 - 0.4 * Math.min(1, T);
      (m8(H, f, I, D, W, _C.Oo[v], _C.Oo[v].id === _C.activeSkin, z),
        _C.uiHitboxes.pick.push({ x: H - I / 2, y: f - D / 2, w: I, h: D, id: _C.Oo[v].id, i: v, center: T < 0.5 }));
    }
    _C.uiHitboxes.pick.reverse();
    const y = f + c / 2 + 16,
      x = "TAP A PHOTO OR SWIPE",
      g = _C.Tn(x, _C.S - 40, 1.2, "S");
    _C.drawPixelText(x, _C.S / 2, y, g, _C.tt, 0.8, "S");
    for (const v of [-1, 1]) {
      if (!(v < 0 ? _C.In.tgt > 0 : _C.In.tgt < n - 1)) continue;
      const T = v < 0 ? 12 : _C.S - 12;
      _C.ctx2d.fillStyle = "rgba(127,227,255,0.8)";
      for (let C = 0; C < 5; C++) {
        const H = 1 + C;
        (_C.ctx2d.fillRect(T - (v < 0 ? H * 0.6 : 0) + (v < 0 ? 0 : -C * 0.6), f - 4 + C - 0.5, 1.2, 1),
          _C.ctx2d.fillRect(T + (v < 0 ? C * 0.6 : -C * 0.6), f + 4 - C, 1.2, 1));
      }
    }
    ((_C.uiHitboxes.pickL = { x: 0, y: f - 40, w: 22, h: 80 }), (_C.uiHitboxes.pickR = { x: _C.S - 22, y: f - 40, w: 22, h: 80 }));
    const b = 110,
      m = _C.S / 2 - b / 2,
      k = Math.min(_C.X - 40, y + 18);
    ((_C.ctx2d.fillStyle = "rgb(22,28,44)"),
      _C.ctx2d.fillRect(m, k, b, 28),
      (_C.ctx2d.strokeStyle = _C.tt),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.strokeRect(m + 0.5, k + 0.5, b - 1, 27),
      _C.drawPixelText("CLOSE", _C.S / 2, k + 9, 2, _C.tt, 1),
      (_C.uiHitboxes.pickDone = { x: m, y: k, w: b, h: 28 }),
      (_C.uiHitboxes.carousel = { pos: +_C.In.pos.toFixed(3), tgt: _C.In.tgt, n }));
  }

function yb(t) {
    return (t && t.ramp ? (_C.H0[t.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held;
  }

function w8() {
    const t = Math.max(_C.Ke | 0, _C.levelIndex | 0) >= 1 || _C.Vn > 0,
      e = (_C.hn || []).length;
    return [
      ["BEAT LEVEL 1", t],
      ["COLLECT A CARD", e > 0],
      ["BEAT A BOSS", _C.Vn > 0],
      ["SAVE 100 WORTH", _C.ht >= 100],
    ];
  }

function v8() {
    const t = (_C.isHomePaused() ? _C.levelIndex : _C.Ke) + 1,
      e = Math.ceil(t / 10) * 10;
    return ["BEAT LEVEL " + t, "BOSS AT LEVEL " + e, "RANK " + (_C.Vn + 1) + " NEXT"];
  }

function xb(t) {
    _C.Mi = { txt: t, t0: performance.now() };
  }

function k8() {
    _C.gh = !0;
    try {
      A8();
    } finally {
      _C.gh = !1;
    }
  }

const S8 = "#3a2416",
    M8 = {
      PH: ["Cork Patrick", 0.662],
      KB: ["Cork Kalam", 0.745, "bold "],
      KR: ["Cork Kalam", 0.72, ""],
      SE: ["Cork Elite", 0.69],
    };

function gb(t) {
    return String(t).replace(/₩/g, "W");
  }

function Nl(t, e, n, l, o, i, c, s, f, u) {
    const d = M8[e];
    ((t = gb(t)), _C.ctx2d.save(), _C.ctx2d.translate(l, o), _C.ctx2d.rotate((i * Math.PI) / 180));
    const h = (x) => (d[2] || "") + x.toFixed(2) + 'px "' + d[0] + '"';
    _C.ctx2d.font = h(n);
    const y = _C.ctx2d.measureText(t).width;
    (f && y > f && ((n *= f / y), (_C.ctx2d.font = h(n))),
      (_C.ctx2d.textAlign = u || "center"),
      (_C.ctx2d.textBaseline = "alphabetic"),
      (_C.ctx2d.globalAlpha = s),
      (_C.ctx2d.fillStyle = c),
      (_C.ctx2d.globalCompositeOperation = "multiply"),
      _C.ctx2d.fillText(t, 0, (d[1] * n) / 2),
      _C.ctx2d.restore(),
      (_C.uiHitboxes.corkTx = _C.uiHitboxes.corkTx || []).push({
        t,
        f: e,
        sz: +n.toFixed(2),
        x: l,
        y: o,
        ang: i,
        align: u || "center",
        w: +Math.min(y, f || y).toFixed(1),
      }));
  }

function A8() {
    ((_C.ctx2d.fillStyle = "#1a120c"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_profile && _C.ctx2d.drawImage(_C.j.home_profile, 0, 0, _C.S, _C.X));
    const t = d8,
      e = _C.Oo.find((n) => n.id === _C.activeSkin) || _C.Oo[0];
    _C.uiHitboxes.corkTx = [];
    {
      const n = Math.ceil(_C.wt("PROFILE", 2)) + 18;
      ((_C.ctx2d.fillStyle = "rgba(14,9,6,0.80)"),
        _C.ctx2d.fillRect(_C.S / 2 - n / 2, 11, n, 20),
        (_C.ctx2d.strokeStyle = "rgba(127,227,255,0.40)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(_C.S / 2 - n / 2 + 0.5, 11.5, n - 1, 19));
    }
    _C.drawPixelText("PROFILE", _C.S / 2, 16, 2, _C.tt, 1);
    {
      const n = t.photo,
        l = yb(e),
        o = _C.X / 512;
      if (
        (_C.ctx2d.save(),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(41, 67 * o),
        _C.ctx2d.lineTo(113.2, 63 * o),
        _C.ctx2d.lineTo(117.6, 135.2 * o),
        _C.ctx2d.lineTo(45.4, 139.2 * o),
        _C.ctx2d.closePath(),
        _C.ctx2d.clip(),
        l)
      ) {
        const i = Math.min(n.w / (l.width / 2), n.h / (l.height / 2)) * 0.95,
          c = (l.width / 2) * i,
          s = (l.height / 2) * i;
        _C.ctx2d.drawImage(l, n.x + n.w / 2 - c / 2, n.y + n.h - s - n.h * 0.16, c, s);
      }
      (_C.ctx2d.restore(),
        Nl(e.name + " HAND", "PH", 8.15, 79.9, 147.4, -3, "#1e110a", 0.92, 70),
        Nl("TAP TO CHANGE", "PH", 6.19, 79.9, 154.4, -2.5, "#3a2b1f", 0.88, 66));
    }
    {
      const n = t.card,
        l = "RANK " + _C.Vn,
        o = _C.getCurrentBossTier(),
        i = "CHECKPOINT: LEVEL " + (_C.Ke + 1);
      {
        const c = "#24130a";
        (Nl("REPORT CARD", "SE", 6.9, 201.9, 87, 2.3, c, 0.8, 62),
          Nl(l, "SE", 7.6, 201.9, 95.5, 1.9, c, 0.8, 62),
          Nl(o, "SE", 7.8, 201.8, 103.6, 0.7, c, 0.8, 62),
          Nl("BOSS LEVELS BEATEN " + _C.Vn, "SE", 5.3, 152.5, 112.6, 2.2, c, 0.8, 44, "left"),
          Nl("CHECKPOINT LV " + (_C.Ke + 1), "SE", 6.5, 179, 124.3, 2.2, c, 0.8, 58, "left"),
          Nl("WORTH " + gb(_C.formatWorth(_C.ht)), "SE", 6.4, 179, 131.1, 2.4, c, 0.8, 58, "left"));
      }
      ((_C.uiHitboxes.rank = { txt: l, n: _C.Vn }),
        (_C.uiHitboxes.title = { txt: o }),
        (_C.uiHitboxes.check = { txt: i, level: _C.Ke + 1 }),
        (_C.uiHitboxes.worth = { packBank: _C.ht, amt: " " + _C.formatWorth(_C.ht) }));
    }
    {
      const n = "#1a1a2a";
      (Nl("QUESTS", "KB", 8.03, 92.8, 201.3, -5, n, 0.92, 60),
        Nl("COMING SOON", "KR", 7.27, 92.7, 226, -3.2, n, 0.9, 66),
        Nl("NO QUESTS YET", "KR", 6.72, 92.8, 235.1, -3.9, n, 0.9, 66));
    }
    {
      const n = v8(),
        l = "#1c0e04",
        o = [
          [7.12, 204.6, 212.1, 4.2],
          [6.69, 204.3, 226, 4.3],
          [7.23, 204.3, 239.9, 3.6],
        ];
      (Nl("GOALS", "KB", 9.48, 204.9, 195.7, 3.4, l, 0.92, 60),
        n.forEach((i, c) => {
          const s = o[c];
          Nl(i, "KB", s[0], s[1], s[2], s[3], l, 0.92, 62);
        }),
        (_C.uiHitboxes.goals = n.slice()));
    }
    {
      const n = w8(),
        l = [297.5, 315.2, 332.6, 342],
        o = [297.5, 312.3, 327, 341.5],
        i = "#190d06";
      (Nl("TASKS", "KB", 8.43, 170, 294.1, 1.5, i, 0.92, 40),
        n.forEach(([c, s], f) => {
          if ((Nl(c, "KR", 6.42, 96.2, l[f], 0, i, s ? 0.92 : 0.78, 104, "left"), s)) {
            const u = o[f];
            ((_C.ctx2d.strokeStyle = S8),
              (_C.ctx2d.lineWidth = 1.6),
              _C.ctx2d.beginPath(),
              _C.ctx2d.moveTo(83, u + 2),
              _C.ctx2d.lineTo(86, u + 6),
              _C.ctx2d.lineTo(92, u - 2),
              _C.ctx2d.stroke());
          }
        }),
        (_C.uiHitboxes.tasks = n.map(([c, s]) => ({ txt: c, done: !!s }))));
    }
    if (
      (_C.drawPixelText("PERKS", _C.S / 2, 374, 1.5, _C.tt, 1),
      (_C.uiHitboxes.badges = h8.map(
        ([n, l], o) => (_C.drawPixelText(String(o + 1), n, l - 3, 1.5, _C.tt, 0.9), { x: n - 15, y: l - 15, w: 30, h: 30, i: o }),
      )),
      (_C.uiHitboxes.photo = { ...t.photoHit }),
      (_C.uiHitboxes.avatar = { skin: _C.activeSkin, name: e.name }),
      (_C.uiHitboxes.perks = { n: 6, locked: !0 }),
      (_C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      _C.drawPixelText("BACK", 32, 16, 1.5, _C.tt, 1, "T"),
      (_C.uiHitboxes.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !1),
      n0 && !_C.qr ? g8() : (_C.uiHitboxes.zoom = null),
      _C.qr && b8(),
      _C.Mi)
    ) {
      const n = performance.now() - _C.Mi.t0;
      if (n > 2600) _C.Mi = null;
      else {
        const l = n > 2200 ? 1 - (n - 2200) / 400 : 1,
          o = Math.min(_C.S - 24, _C.wt(_C.Mi.txt, 1.5) + 24),
          i = 30,
          c = _C.S / 2 - o / 2,
          s = _C.X / 2 - i / 2;
        ((_C.ctx2d.fillStyle = `rgba(10,14,22,${(0.92 * l).toFixed(3)})`),
          _C.ctx2d.fillRect(c, s, o, i),
          (_C.ctx2d.strokeStyle = `rgba(127,227,255,${l.toFixed(3)})`),
          _C.ctx2d.strokeRect(c + 0.5, s + 0.5, o - 1, i - 1),
          _C.drawPixelText(_C.Mi.txt, _C.S / 2, s + 11, 1.5, _C.tt, l),
          (_C.uiHitboxes.tip = { txt: _C.Mi.txt, x: c, y: s, w: o, h: i }));
      }
    }
  }

function handleCardPickTap(t, e) {
    if (n0) return (x8(), !0);
    if (_C.qr) {
      if (e(_C.uiHitboxes.pickDone, 0)) return ((_C.qr = !1), _C.playSfxCue("tink", 0.5), !0);
      if (e(_C.uiHitboxes.pickL, 0) && _C.In.tgt > 0) return (_C.ry(-1), !0);
      if (e(_C.uiHitboxes.pickR, 0) && _C.In.tgt < _C.Oo.length - 1) return (_C.ry(1), !0);
      for (const n of _C.uiHitboxes.pick || [])
        if (e(n, 0))
          return (
            _C.setBallSkin(n.id),
            nd("cardPlace", "coin"),
            (_C.R.menu = _C.R.menu || []).push("profile>hand:" + n.id),
            (_C.qr = !1),
            xb("HAND: " + ((_C.Oo.find((l) => l.id === n.id) || {}).name || "")),
            !0
          );
      return !0;
    }
    if (e(_C.uiHitboxes.back, 0) || e(_C.uiHitboxes.pcClose, 0)) {
      _C.Mi = null;
      const n = _C.Le || "main";
      return (
        (_C.Le = null),
        _C.transitionToScreen(n),
        (_C.en = "btn"),
        _C.playSfxCue("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("profile>" + n),
        !0
      );
    }
    if (e(_C.uiHitboxes.photo, 0)) {
      ((_C.qr = !0), (_C.Mi = null));
      {
        const n = Math.max(
          0,
          _C.Oo.findIndex((l) => l.id === _C.activeSkin),
        );
        ((_C.In.pos = _C.In.tgt = n), (_C.In.drag = 0), (_C.In.t = 0));
      }
      return (nd("cardPick"), (_C.R.menu = _C.R.menu || []).push("profile>pick"), !0);
    }
    for (const n of _C.uiHitboxes.badges || [])
      if (e(n, 2)) return (xb(p8[n.i] + ": LOCKED - PERKS COMING SOON"), (_C.dt += 1), _C.playSfxCue("tink", 0.5), !0);
    for (const n in iy) if (e(iy[n], 0)) return (y8(n), !0);
    return !0;
  }

_C.Zr = null;
_C.Ae = null;
_C.Le = null;
_C.io = null;
_C.l0 = !1;
_C.ee = null;

function R8() {
    const t = document.createElement("canvas");
    return ((t.width = _C.It.width), (t.height = _C.It.height), t.getContext("2d").drawImage(_C.It, 0, 0), t);
  }

function mb(t) {
    const e = t || { x: _C.S / 2, y: _C.X / 2, w: 0, h: 0 },
      _k = _C.It.width / _C.S;
    return { x: (e.x + (e.w || 0) / 2) * _k, y: (e.y + (e.h || 0) / 2) * _k };
  }

const sy = { x: _C.S / 2, y: _C.X / 2, w: 0, h: 0 };
_C.yr = { iris: 400, fadeEnd: 1296, total: 1296 };

_C.U1 = null;

function od(t) {
    return (t && isFinite(+t.x) && isFinite(+t.y) && (_C.U1 = { x: +t.x, y: +t.y, w: 0, h: 0 }), _C.U1);
  }

function E8() {
    const t = _C.uiHitboxes || {},
      e =
        (t.pcClose && t.pcClose.w != null && t.pcClose) ||
        (t.xClose && t.xClose.w != null && t.xClose) ||
        (t.back && t.back.w != null && t.back) ||
        (t.playBack && t.playBack.w != null && t.playBack) ||
        null;
    return e ? { x: e.x, y: e.y, w: e.w, h: e.h } : sy;
  }

function bb() {
    return _C.U1 || E8();
  }

function transitionToScreen(t, e) {
    ((e = e || {}), _C.startScreenTransition("iris", t || "main", Object.assign({ dir: "out", focus: _C.bb(), focusIn: sy }, e)));
  }

_C.Un = { x: 238, y: 140, w: 50, h: 136 };
const P8 = {
      pc: { x: 17, y: 250, w: 32, h: 22 },
      profile: { x: 6, y: 160, w: 58, h: 78 },
      domicile: { x: 90, y: 186, w: 37, h: 55 },
      play: { x: 143, y: 170, w: 72, h: 162 },
      pack: { x: 78, y: 244, w: 58, h: 112 },
      couch: { x: 188, y: 276, w: 100, h: 98 },
      pet: { x: 210, y: 366, w: 78, h: 68 },
      howto: { x: _C.S / 2, y: _C.X / 2, w: 0, h: 0 },
      window: _C.Un,
    };

function xr(t) {
    return P8[t] || { x: _C.S / 2, y: _C.X / 2, w: 0, h: 0 };
  }

function wb(t, e, n, l, o) {
    const i = (y) => y * y * (3 - 2 * y),
      c = _C.It.width,
      s = _C.It.height,
      f = _C.yr.iris,
      u = _C.yr.fadeEnd,
      d = mb(e),
      h = mb(n || e);
    if ((_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0), t < f)) {
      const y = Math.min(1, t / f),
        x = i(y),
        b = (Math.hypot(Math.max(d.x, c - d.x), Math.max(d.y, s - d.y)) + 40) * (1 - x),
        m = Math.max(30, b * 0.55 || 40);
      l ? _C.ctx2d.drawImage(l, 0, 0) : ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(0, 0, c, s));
      const k = _C.ctx2d.createRadialGradient(d.x, d.y, Math.max(0, b - m), d.x, d.y, b + m * 0.4);
      (k.addColorStop(0, "rgba(0,0,0,0)"),
        k.addColorStop(1, "rgba(0,0,0,1)"),
        (_C.ctx2d.fillStyle = k),
        _C.ctx2d.fillRect(0, 0, c, s),
        (_C.ctx2d.fillStyle = `rgba(0,0,0,${x.toFixed(3)})`),
        _C.ctx2d.fillRect(0, 0, c, s));
    } else if (t < u) {
      const y = (t - f) / (u - f),
        x = i(y);
      if (x < 0.01) ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(0, 0, c, s));
      else {
        const g = Math.hypot(Math.max(h.x, c - h.x), Math.max(h.y, s - h.y)) + 40,
          b = g * x,
          m = Math.max(40, g * 0.35),
          k = _C.ctx2d.createRadialGradient(h.x, h.y, Math.max(0, b - m), h.x, h.y, b + m * 0.3);
        (k.addColorStop(0, "rgba(0,0,0,0)"),
          k.addColorStop(1, "rgba(0,0,0,1)"),
          _C.ctx2d.save(),
          (_C.ctx2d.globalAlpha = 1 - x),
          (_C.ctx2d.fillStyle = k),
          _C.ctx2d.fillRect(0, 0, c, s),
          _C.ctx2d.restore());
      }
    }
    o && typeof _C.ol < "u" && t >= _C.ol.flick && L8(t - _C.ol.flick);
  }

function startScreenTransition(t, e, n) {
    if (((n = n || {}), _C.Ae)) return;
    if (window.REAL_APT && e === "window") {
      e = "main";
      n = {};
    }
    window.REAL_APT && _C.currentScreen === "main" && e !== "main" && REAL_APT.leftMain();
    window.REAL_APT && _C.currentScreen === "pc" && e !== "pc" && REAL_APT.armPcCloseGuard && REAL_APT.armPcCloseGuard();
    window.REAL_APT && _C.currentScreen === "pc" && e === "main" && REAL_APT.returnFromPc();
    window.REAL_APT && _C.currentScreen !== "pc" && e === "main" && REAL_APT.ensureRoomOnMain && REAL_APT.ensureRoomOnMain();
    _C.ee && _C.ad();
    const l = n.dir || "in",
      o = !!n.flick || (t === "pc" && l === "in"),
      i = n.focus || (t === "pc" ? _C.id : t === "cal" ? _C.Rb : null),
      c = n.focusIn || (o && l === "in" ? _C.Ai : sy);
    ((_C.ee = {
      kind: t || "iris",
      to: e,
      from: _C.currentScreen,
      dir: l,
      t0: performance.now(),
      dur: n.dur || (o ? _C.ol.total : _C.yr.total),
      snap: R8(),
      focus: i,
      focusIn: c,
      flick: o,
    }),
      (_C.currentScreen = e),
      _C.ensureAudioContext(),
      e !== "pc" ? _C.stopAmbientLoop() : o && l === "in" && !(window.REAL_APT && REAL_APT.monitorPowerState && !REAL_APT.monitorPowerState().on) && _C.u6(), /* sitting down at the PC plays the startup audio only while the monitor is on */
      l === "in" && e === "domicile" && _C.hh(),
      l === "in" && e === "profile" && _C.h6(),
      l === "in" &&
        e === "albums" &&
        ((_C.dt += 1), _C.playSampledSfx("albumOpen", 0.85), (_C.R.v121snd = _C.R.v121snd || []).push("albumOpen:open")),
      n.bell && ((_C.dt += 2), _C.playSfxCue("bell", 0.75)),
      _C.ee &&
        ((_C.ee.from === "pc" && /^pc[a-z]+$/.test(_C.ee.to)) || (_C.ee.to === "pc" && /^pc[a-z]+$/.test(_C.ee.from))) &&
        (_C.ee = null));
    window.REAL_APT &&
      _C.ee &&
      ((_C.ee.from === "main" && _C.ee.to === "pc") ||
        (_C.ee.from === "pc" && _C.ee.to === "main") ||
        (_C.ee.from === "main" && _C.ee.to === "albums") ||
        (_C.ee.from === "albums" && _C.ee.to === "main")) &&
      (_C.ee = null);
  }

function ld() {
    return _C.ee ? Math.min(1, (performance.now() - _C.ee.t0) / _C.ee.dur) : 1;
  }

function ad() {
    _C.ee && ((_C.currentScreen = _C.ee.to), (_C.ee = null));
  }

function clearHoverState() {
    _C.ee = null;
  }

function vb() {
    if (!_C.ee) return;
    const t = _C.ld(),
      e = _C.ee,
      n = t * e.dur;
    (_C.ctx2d.save(), wb(n, e.focus, e.focusIn, e.snap, !!e.flick), _C.ctx2d.restore(), t >= 1 && _C.ad());
  }

const cy = {
      door: !0,
      cork: !0,
      calendar: !0,
      mattress: !0,
      howto: !0,
      settings: !0,
      dev: !0,
      computer: !0,
      binder: !0,
      petbox: !1,
      couch: !1,
      trader: !1,
    },
    fy = _C.Oe + "v98.homeOwned";

_C.wa = Object.assign({}, cy);

function kb() {
    _C.wa = Object.assign({}, cy);
    try {
      const t = JSON.parse(localStorage.getItem(fy) || "null");
      t &&
        typeof t == "object" &&
        (Object.assign(_C.wa, t), Object.prototype.hasOwnProperty.call(t, "binder") || (_C.wa.binder = !0));
    } catch {}
    return _C.gr("binder");
  }

function O8() {
    try {
      localStorage.setItem(fy, JSON.stringify(_C.wa));
    } catch {}
  }

function gr(t) {
    return !!_C.wa[t];
  }

_C.kb();

_C.so = !0;

function C8(t) {
    return 0.72 + 0.1 * Math.sin(t * 0.08) + 0.03 * Math.sin(t * 0.21) + (Math.sin(t * 0.011) > 0.993 ? -0.12 : 0);
  }

function Sb(t, e, n, l, o) {
    ((_C.ctx2d.fillStyle = o), _C.ctx2d.fillRect(t | 0, e | 0, n | 0, l | 0));
  }

function sR(t) {
    if (_C.Zr && _C.Zr.key === t && performance.now() - _C.Zr.t < 220) return !0;
    const e = _C.nt && _C.nt.menu && (_C.nt.gLast || _C.nt.g);
    if (!e) return !1;
    const n = _C.uiHitboxes[t];
    return !!(n && e.x >= n.x && e.x <= n.x + n.w && e.y >= n.y && e.y <= n.y + n.h);
  }

function _l(t, e, n, l, o, i, c) {
    _C.uiHitboxes[t] = Object.assign({ x: e, y: n, w: l, h: o, lab: i, owned: _C.gr(t) }, c || {});
  }

function cR(t, e, n, l, o) {
    o && ((_C.ctx2d.strokeStyle = "rgb(255,230,140)"), (_C.ctx2d.lineWidth = 2), _C.ctx2d.strokeRect(t - 1, e - 1, n + 2, l + 2));
  }

function fR(t, e, n, l, o) {
    ((_C.ctx2d.strokeStyle = o),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.setLineDash([3, 3]),
      _C.ctx2d.strokeRect((t | 0) + 0.5, (e | 0) + 0.5, n - 1, l - 1),
      _C.ctx2d.setLineDash([]));
  }

function uy() {
    _C.Ae ||
      _C.ee ||
      ((_C.Ae = { t0: performance.now(), dur: 850, irisAt: 350, snap: null, irisSnap: null, handed: !1 }),
      (_C.Zr = { key: "play", t: performance.now() }),
      _C.ensureAudioContext(),
      _C.playSampledSfx("btnGeneric", 0.55),
      (_C.R.menu = _C.R.menu || []).push("main>door"));
  }

function Mb() {
    return _C.Ae ? Math.min(1, (performance.now() - _C.Ae.t0) / _C.Ae.dur) : 0;
  }

function Ab() {
    if (!_C.Ae || _C.Ae.handed) return;
    _C.Ae.handed = !0;
    const t = !!_C.isHomePaused(),
      e = _C.py;
    ((_C.Ae = null),
      t ? _C.G5() : ((_C.currentScreen = null), _C.ensureAudioContext(), (_C.vt = 0), (_C.R.menu = _C.R.menu || []).push("main>play")),
      (_C.ee = {
        kind: "iris",
        to: _C.currentScreen,
        from: "main",
        dir: "in",
        t0: performance.now() - _C.yr.iris,
        dur: _C.yr.total,
        snap: null,
        focus: e,
        focusIn: { x: _C.S / 2, y: _C.X / 2, w: 0, h: 0 },
        flick: !1,
      }));
  }

function Tb() {
    _C.Ae && Ab();
  }

function dy() {
    if (!_C.Ae) return;
    if ((_C.uiHitboxes.aptArt === "day" || _C.uiHitboxes.aptArt === "night") && window.REAL_APT) {
      const _dms = REAL_APT.DOOR_MS;
      if (_C.Ae.irisAt < _dms + 380) _C.Ae.irisAt = _dms + 380;
      const n = performance.now() - _C.Ae.t0;
      if (n >= _C.Ae.irisAt) {
        const l = n - _C.Ae.irisAt,
          o = _C.uiHitboxes.play || _C.py;
        if (!_C.Ae.irisSnap) {
          const i = document.createElement("canvas");
          ((i.width = _C.It.width), (i.height = _C.It.height), i.getContext("2d").drawImage(_C.It, 0, 0), (_C.Ae.irisSnap = i));
        }
        l < _C.yr.iris ? (_C.ctx2d.save(), wb(l, o, o, _C.Ae.irisSnap, !1), _C.ctx2d.restore()) : Ab();
      }
      return;
    }
    const t = _C.Mb(),
      e = _C.uiHitboxes.play;
    if (e) {
      const l = e.x + 3,
        o = e.y + 3,
        i = e.w - 6,
        c = e.h - 5;
      if (!_C.Ae.snap) {
        const v = document.createElement("canvas");
        ((v.width = Math.round(i * 2)),
          (v.height = Math.round(c * 2)),
          v
            .getContext("2d")
            .drawImage(_C.It, Math.round(l * 2), Math.round(o * 2), v.width, v.height, 0, 0, v.width, v.height),
          (_C.Ae.snap = v));
      }
      const s = 0.78,
        f = Math.min(1, t / s),
        u = f * f * (3 - 2 * f),
        d = u * 1.32,
        h = Math.cos(d),
        y = Math.sin(d);
      let x = _C.ctx2d.createLinearGradient(0, o, 0, o + c);
      (x.addColorStop(0, "rgb(255,206,120)"),
        x.addColorStop(0.55, "rgb(255,226,160)"),
        x.addColorStop(1, "rgb(236,160,70)"),
        (_C.ctx2d.fillStyle = x),
        _C.ctx2d.fillRect(l, o, i, c),
        (x = _C.ctx2d.createRadialGradient(l + i * 0.45, o + c * 0.5, 2, l + i * 0.45, o + c * 0.5, i * 0.9)),
        x.addColorStop(0, "rgba(255,252,225,0.95)"),
        x.addColorStop(1, "rgba(255,200,110,0)"),
        (_C.ctx2d.fillStyle = x),
        _C.ctx2d.fillRect(l, o, i, c),
        u > 0.02 &&
          (_C.ctx2d.save(),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(l, o + c),
          _C.ctx2d.lineTo(l + i, o + c),
          _C.ctx2d.lineTo(l + i + 18 * u, o + c + 30),
          _C.ctx2d.lineTo(l - 30 * u, o + c + 30),
          _C.ctx2d.closePath(),
          (x = _C.ctx2d.createLinearGradient(0, o + c, 0, o + c + 30)),
          x.addColorStop(0, `rgba(255,214,130,${(0.55 * u).toFixed(3)})`),
          x.addColorStop(1, "rgba(255,190,100,0)"),
          (_C.ctx2d.fillStyle = x),
          _C.ctx2d.fill(),
          _C.ctx2d.restore()));
      const g = _C.Ae.snap.width,
        b = 1 - 0.24 * y,
        m = i / g,
        k = l + i;
      for (let v = 0; v < g; v++) {
        const A = v / g,
          T = 1 - A,
          C = 1 - (1 - b) * T,
          H = k - i * h * T,
          I = c * C;
        _C.ctx2d.drawImage(_C.Ae.snap, v, 0, 1, _C.Ae.snap.height, H, o + (c - I) / 2, m * h + 0.6, I);
      }
      if (u > 0.01) {
        const v = k - i * h,
          A = c * b;
        (_C.ctx2d.save(),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(k, o),
          _C.ctx2d.lineTo(v, o + (c - A) / 2),
          _C.ctx2d.lineTo(v, o + (c + A) / 2),
          _C.ctx2d.lineTo(k, o + c),
          _C.ctx2d.closePath(),
          (_C.ctx2d.fillStyle = `rgba(0,0,0,${(0.5 * y).toFixed(3)})`),
          _C.ctx2d.fill(),
          _C.ctx2d.restore(),
          (_C.ctx2d.fillStyle = `rgba(255,226,150,${(0.55 * (1 - u * 0.5)).toFixed(3)})`),
          _C.ctx2d.fillRect(v - 0.5, o + (c - A) / 2, 1, A));
      }
    }
    const n = performance.now() - _C.Ae.t0;
    if (n >= _C.Ae.irisAt) {
      const l = n - _C.Ae.irisAt,
        o = _C.uiHitboxes.play || _C.py;
      if (!_C.Ae.irisSnap) {
        const i = document.createElement("canvas");
        ((i.width = _C.It.width), (i.height = _C.It.height), i.getContext("2d").drawImage(_C.It, 0, 0), (_C.Ae.irisSnap = i));
      }
      l < _C.yr.iris ? (_C.ctx2d.save(), wb(l, o, o, _C.Ae.irisSnap, !1), _C.ctx2d.restore()) : Ab();
    }
  }

_C.X1 = {
    desk: { x: 0, y: 483, w: 180, h: 283, key: "computer", img: "home_desk" },
    shelf: { x: 153, y: 529, w: 112, h: 176, key: "binder", img: "home_shelf" },
    couch: { x: 371, y: 548, w: 205, h: 198, key: "couch", img: "home_couch" },
    box: { x: 416, y: 721, w: 160, h: 145, key: "petbox", img: "home_box" },
  };

_C.ts = !0;

const hy = {};

function nl(t, e, n, l, o) {
    if (_C.Zr && _C.Zr.key === t && performance.now() - _C.Zr.t < 220) return !0;
    const i = _C.nt && _C.nt.menu && (_C.nt.gLast || _C.nt.g);
    return !!(i && i.x >= e && i.x <= e + l && i.y >= n && i.y <= n + o);
  }

function z1(t, e, n, l) {
    for (const i of n) {
      const c = [];
      let s = "";
      for (const f of t.split(" ")) {
        const u = s ? s + " " + f : f;
        s && _C.wt(u, i, l) > e ? (c.push(s), (s = f)) : (s = u);
      }
      if ((s && c.push(s), c.every((f) => _C.wt(f, i, l) <= e))) return { L: c, sc: i };
    }
    const o = n[n.length - 1];
    return { L: t.split(" "), sc: o };
  }

function uR(t, e, n, l, o, i) {
    const c = [];
    let s = 3;
    for (const [h, y, x, g] of e) {
      const b = _C.z1(h, o - 6, x || [1], g);
      for (const m of b.L) (c.push({ l: m, col: y, sc: b.sc, role: g }), (s += Math.round(7 * b.sc) + 2));
    }
    let f = 0;
    for (const h of c) f = Math.max(f, _C.wt(h.l, h.sc, h.role));
    f += 6;
    let u = Math.round(n - f / 2);
    ((u = Math.max(1, Math.min(_C.S - 1 - f, u))),
      (_C.ctx2d.fillStyle = `rgba(6,5,4,${(0.62 * i).toFixed(3)})`),
      _C.ctx2d.fillRect(u, l, f, s));
    let d = l + 2;
    for (const h of c) (_C.drawPixelText(h.l, u + f / 2, d, h.sc, h.col, i, h.role), (d += Math.round(7 * h.sc) + 2));
    (_C.uiHitboxes._labels = _C.uiHitboxes._labels || []).push({ key: t, x: u, y: l, w: f, h: s, maxW: o, lines: c.map((h) => h.l) });
  }

function F8(t) {
    if (hy[t] !== void 0) return hy[t];
    let e = null;
    try {
      const n = _C.j[t],
        l = n.width,
        o = n.height,
        i = document.createElement("canvas");
      ((i.width = l), (i.height = o));
      const c = i.getContext("2d");
      c.drawImage(n, 0, 0);
      const s = c.getImageData(0, 0, l, o),
        f = s.data,
        u = c.createImageData(l, o),
        d = u.data,
        h = (y, x) => (y < 0 || x < 0 || y >= l || x >= o ? 0 : f[(x * l + y) * 4 + 3]);
      for (let y = 0; y < o; y++)
        for (let x = 0; x < l; x++) {
          if (!(h(x, y) > 110)) continue;
          const b = !(h(x - 2, y) > 110 && h(x + 2, y) > 110 && h(x, y - 2) > 110 && h(x, y + 2) > 110),
            m = (y * l + x) * 4;
          if (b) {
            if (((x + y) >> 2) & 1) continue;
            ((d[m] = 255), (d[m + 1] = 232), (d[m + 2] = 170), (d[m + 3] = 255));
          } else ((d[m] = 255), (d[m + 1] = 232), (d[m + 2] = 170), (d[m + 3] = 22));
        }
      (c.putImageData(u, 0, 0), (e = i));
    } catch {
      e = null;
    }
    return ((hy[t] = e), e);
  }

function J0(t, e, n, l, o, i, c, s) {
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(e + 1, n + 2, l, o),
      (_C.ctx2d.fillStyle = c ? "rgba(48,38,18,0.95)" : "rgba(14,12,10,0.9)"),
      _C.ctx2d.fillRect(e, n, l, o),
      (_C.ctx2d.fillStyle = c ? "rgb(255,226,140)" : "rgba(236,190,90,0.75)"),
      _C.ctx2d.fillRect(e, n, l, 1),
      _C.ctx2d.fillRect(e, n + o - 1, l, 1),
      _C.ctx2d.fillRect(e, n, 1, o),
      _C.ctx2d.fillRect(e + l - 1, n, 1, o),
      s === "dash" &&
        ((_C.ctx2d.strokeStyle = "rgba(210,198,160,0.5)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.setLineDash([3, 3]),
        _C.ctx2d.strokeRect(e + 0.5, n + 0.5, l - 1, o - 1),
        _C.ctx2d.setLineDash([])));
    const f = [];
    let u = 0;
    for (const [h, y, x, g] of i) {
      const b = _C.z1(h, l - 8, x || [1], g);
      for (const m of b.L) (f.push({ l: m, col: y, sc: b.sc, role: g }), (u += Math.round(7 * b.sc) + 2));
    }
    let d = n + Math.round((o - u) / 2) + 1;
    for (const h of f) (_C.drawPixelText(h.l, e + l / 2, d, h.sc, h.col, 1, h.role, l - 8), (d += Math.round(7 * h.sc) + 2));
    (_C.uiHitboxes._labels = _C.uiHitboxes._labels || []).push({
      key: t,
      x: e + 2,
      y: d - u,
      w: Math.max(...f.map((h) => _C.wt(h.l, h.sc, h.role))),
      h: u,
      maxW: l - 8,
      area: { x: e, y: n, w: l, h: o },
      lines: f.map((h) => h.l),
    });
  }

function dR(t, e, n, l, o, i, c) {
    const s = 0.5 + 0.5 * Math.sin(o * 0.04 + i),
      f = (c ? 0.28 : 0.16) + 0.07 * s;
    (_C.ctx2d.save(),
      (_C.ctx2d.globalCompositeOperation = "lighter"),
      (_C.ctx2d.lineJoin = "miter"),
      (_C.ctx2d.strokeStyle = `rgba(255,214,150,${f.toFixed(3)})`),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.strokeRect(t + 0.5, e + 0.5, n - 1, l - 1),
      (_C.ctx2d.strokeStyle = `rgba(255,200,120,${(f * 0.32).toFixed(3)})`),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.strokeRect(t - 0.5, e - 0.5, n + 1, l + 1),
      _C.ctx2d.restore());
  }

function hR(t, e, n, l, o, i, c) {
    const s = 0.5 + 0.5 * Math.sin(o * 0.04 + i),
      f = (c ? 0.24 : 0.14) + 0.06 * s;
    (_C.ctx2d.save(),
      (_C.ctx2d.globalCompositeOperation = "lighter"),
      (_C.ctx2d.fillStyle = `rgba(255,210,140,${(f * 0.35).toFixed(3)})`),
      _C.ctx2d.fillRect(t, e, n, l),
      (_C.ctx2d.strokeStyle = `rgba(255,220,160,${f.toFixed(3)})`),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.strokeRect(t + 0.5, e + 0.5, n - 1, l - 1),
      _C.ctx2d.restore());
  }

_C.id = { x: 17, y: 250, w: 32, h: 22 };
_C.Rb = { x: 90, y: 186, w: 37, h: 55 };
_C.I8 = { x: 6, y: 160, w: 58, h: 78 };
_C.py = { x: 143, y: 170, w: 72, h: 162 };
_C.es = { x: 3.3, y: 0, w: 281.4, h: 512 };
_C.Ai = { x: 19.52, y: 154.2, w: 250.13, h: 195.2 };
_C.ol = { iris: 400, fadeEnd: 1296, flick: 900, total: 1663 };
_C.yy = [
      [0, 43, "k"],
      [43, 69, "b", 0.55],
      [69, 122, "k"],
      [122, 144, "d", 0.5],
      [144, 170, "k"],
      [170, 216, "l"],
      [216, 288, "h"],
      [288, 389, "v"],
      [389, 422, "b", 0.6],
      [422, 446, "d", 0.62],
      [446, 461, "k"],
      [461, 504, "n"],
      [504, 530, "d", 0.4],
      [530, 576, "n"],
      [576, 602, "b", 0.3],
      [602, 763, "s"],
    ];

const D6GLASS =
    [
      [24.41, 159.8],
      [26.75, 157.8],
      [29.09, 157.4],
      [31.44, 157.0],
      [33.78, 157.0],
      [36.13, 156.6],
      [38.47, 156.6],
      [40.82, 156.2],
      [43.16, 156.2],
      [45.51, 156.2],
      [47.85, 156.2],
      [50.2, 155.8],
      [52.54, 155.8],
      [54.89, 155.8],
      [57.23, 155.8],
      [59.58, 155.4],
      [61.92, 155.4],
      [64.27, 155.4],
      [66.61, 155.4],
      [68.96, 155.0],
      [71.3, 155.0],
      [73.65, 155.0],
      [75.99, 155.0],
      [78.34, 155.0],
      [80.68, 155.0],
      [83.03, 154.6],
      [85.37, 154.6],
      [87.72, 154.6],
      [90.06, 154.6],
      [92.41, 154.6],
      [94.75, 154.6],
      [97.1, 154.6],
      [99.44, 154.6],
      [101.79, 154.6],
      [104.13, 154.2],
      [106.48, 154.2],
      [108.82, 154.2],
      [111.17, 154.2],
      [113.51, 154.2],
      [115.86, 154.2],
      [118.2, 154.2],
      [120.55, 154.2],
      [122.89, 154.2],
      [125.24, 154.2],
      [127.58, 154.2],
      [129.93, 154.2],
      [132.28, 154.2],
      [134.62, 154.2],
      [136.97, 154.2],
      [139.31, 154.2],
      [141.66, 154.2],
      [144.0, 154.2],
      [146.34, 154.2],
      [148.69, 154.2],
      [151.03, 154.2],
      [153.38, 154.2],
      [155.72, 154.2],
      [158.07, 154.2],
      [160.41, 154.2],
      [162.76, 154.2],
      [165.1, 154.2],
      [167.45, 154.2],
      [169.79, 154.2],
      [172.14, 154.2],
      [174.49, 154.2],
      [176.83, 154.2],
      [179.18, 154.2],
      [181.52, 154.2],
      [183.87, 154.2],
      [186.21, 154.6],
      [188.56, 154.2],
      [190.9, 154.6],
      [193.25, 154.6],
      [195.59, 154.6],
      [197.94, 154.6],
      [200.28, 154.6],
      [202.62, 154.6],
      [204.97, 155.0],
      [207.31, 155.0],
      [209.66, 155.0],
      [212.0, 155.0],
      [214.35, 155.0],
      [216.69, 155.0],
      [219.04, 155.4],
      [221.38, 155.4],
      [223.73, 155.4],
      [226.07, 155.4],
      [228.42, 155.4],
      [230.76, 155.8],
      [233.11, 155.8],
      [235.45, 155.8],
      [237.8, 155.8],
      [240.15, 156.2],
      [242.49, 156.2],
      [244.84, 156.2],
      [247.18, 156.6],
      [249.53, 156.6],
      [251.87, 156.6],
      [254.22, 157.0],
      [256.56, 157.0],
      [258.9, 157.0],
      [261.25, 157.4],
      [263.59, 158.6],
      [263.79, 158.4],
      [265.74, 160.8],
      [266.14, 163.2],
      [266.14, 165.6],
      [266.53, 168.0],
      [266.92, 170.4],
      [266.92, 172.8],
      [267.31, 175.2],
      [267.31, 177.6],
      [267.7, 180.0],
      [267.7, 182.4],
      [268.09, 184.8],
      [268.09, 187.2],
      [268.09, 189.6],
      [268.48, 192.0],
      [268.48, 194.4],
      [268.48, 196.8],
      [268.87, 199.2],
      [268.87, 201.6],
      [268.87, 204.0],
      [269.26, 206.4],
      [269.26, 208.8],
      [269.26, 211.2],
      [269.26, 213.6],
      [269.26, 216.0],
      [269.65, 218.4],
      [269.65, 220.8],
      [269.65, 223.2],
      [269.65, 225.6],
      [269.65, 228.0],
      [269.65, 230.4],
      [269.65, 232.8],
      [269.65, 235.2],
      [269.65, 237.6],
      [269.65, 240.0],
      [269.65, 242.4],
      [269.65, 244.8],
      [269.65, 247.2],
      [269.65, 249.6],
      [269.65, 252.0],
      [269.65, 254.4],
      [269.65, 256.8],
      [269.65, 259.2],
      [269.65, 261.6],
      [269.65, 264.0],
      [269.65, 266.4],
      [269.65, 268.8],
      [269.65, 271.2],
      [269.65, 273.6],
      [269.65, 276.0],
      [269.26, 278.4],
      [269.26, 280.8],
      [269.26, 283.2],
      [269.26, 285.6],
      [269.26, 288.0],
      [268.87, 290.4],
      [268.87, 292.8],
      [268.87, 295.2],
      [268.48, 297.6],
      [268.48, 300.0],
      [268.48, 302.4],
      [268.09, 304.8],
      [268.09, 307.2],
      [267.7, 309.6],
      [267.7, 312.0],
      [267.7, 314.4],
      [267.31, 316.8],
      [267.31, 319.2],
      [266.92, 321.6],
      [266.53, 324.0],
      [266.53, 326.4],
      [266.14, 328.8],
      [265.74, 331.2],
      [265.35, 333.6],
      [265.35, 336.0],
      [264.96, 338.4],
      [264.18, 340.8],
      [261.84, 343.2],
      [263.59, 341.4],
      [261.25, 343.8],
      [258.9, 344.2],
      [256.56, 344.6],
      [254.22, 345.0],
      [251.87, 345.0],
      [249.53, 345.4],
      [247.18, 345.4],
      [244.84, 345.8],
      [242.49, 346.2],
      [240.15, 346.2],
      [237.8, 346.2],
      [235.45, 346.6],
      [233.11, 346.6],
      [230.76, 347.0],
      [228.42, 347.0],
      [226.07, 347.0],
      [223.73, 347.4],
      [221.38, 347.4],
      [219.04, 347.4],
      [216.69, 347.4],
      [214.35, 347.8],
      [212.0, 347.8],
      [209.66, 347.8],
      [207.31, 348.2],
      [204.97, 348.2],
      [202.62, 348.2],
      [200.28, 348.6],
      [197.94, 348.6],
      [195.59, 348.6],
      [193.25, 348.6],
      [190.9, 348.6],
      [188.56, 348.6],
      [186.21, 348.6],
      [183.87, 349.0],
      [181.52, 349.0],
      [179.18, 349.0],
      [176.83, 349.0],
      [174.49, 349.0],
      [172.14, 349.0],
      [169.79, 349.0],
      [167.45, 349.0],
      [165.1, 349.0],
      [162.76, 349.0],
      [160.41, 349.4],
      [158.07, 349.4],
      [155.72, 349.4],
      [153.38, 349.4],
      [151.03, 349.4],
      [148.69, 349.4],
      [146.34, 349.4],
      [144.0, 349.4],
      [141.66, 349.4],
      [139.31, 349.4],
      [136.97, 349.4],
      [134.62, 349.0],
      [132.28, 349.0],
      [129.93, 349.0],
      [127.58, 349.0],
      [125.24, 349.0],
      [122.89, 349.0],
      [120.55, 349.0],
      [118.2, 349.0],
      [115.86, 349.0],
      [113.51, 349.0],
      [111.17, 349.0],
      [108.82, 349.0],
      [106.48, 348.6],
      [104.13, 348.6],
      [101.79, 348.6],
      [99.44, 348.6],
      [97.1, 348.6],
      [94.75, 348.6],
      [92.41, 348.2],
      [90.06, 348.2],
      [87.72, 348.2],
      [85.37, 348.2],
      [83.03, 348.2],
      [80.68, 347.8],
      [78.34, 347.8],
      [75.99, 347.4],
      [73.65, 347.4],
      [71.3, 347.4],
      [68.96, 347.4],
      [66.61, 347.0],
      [64.27, 347.0],
      [61.92, 346.6],
      [59.58, 346.6],
      [57.23, 346.6],
      [54.89, 346.2],
      [52.54, 346.2],
      [50.2, 346.2],
      [47.85, 345.8],
      [45.51, 345.8],
      [43.16, 345.4],
      [40.82, 345.4],
      [38.47, 345.0],
      [36.13, 345.0],
      [33.78, 344.6],
      [31.44, 344.6],
      [29.09, 344.2],
      [26.75, 343.0],
      [24.41, 340.2],
      [27.34, 343.2],
      [24.99, 340.8],
      [24.21, 338.4],
      [23.82, 336.0],
      [23.43, 333.6],
      [23.43, 331.2],
      [23.04, 328.8],
      [23.04, 326.4],
      [22.65, 324.0],
      [22.65, 321.6],
      [22.26, 319.2],
      [22.26, 316.8],
      [21.86, 314.4],
      [21.86, 312.0],
      [21.47, 309.6],
      [21.47, 307.2],
      [21.08, 304.8],
      [21.08, 302.4],
      [20.69, 300.0],
      [20.69, 297.6],
      [20.69, 295.2],
      [20.69, 292.8],
      [20.3, 290.4],
      [20.3, 288.0],
      [20.3, 285.6],
      [19.91, 283.2],
      [19.91, 280.8],
      [19.91, 278.4],
      [19.91, 276.0],
      [19.52, 273.6],
      [19.52, 271.2],
      [19.52, 268.8],
      [19.52, 266.4],
      [19.52, 264.0],
      [19.52, 261.6],
      [19.52, 259.2],
      [19.52, 256.8],
      [19.52, 254.4],
      [19.52, 252.0],
      [19.52, 249.6],
      [19.52, 247.2],
      [19.52, 244.8],
      [19.52, 242.4],
      [19.52, 240.0],
      [19.52, 237.6],
      [19.52, 235.2],
      [19.52, 232.8],
      [19.52, 230.4],
      [19.52, 228.0],
      [19.52, 225.6],
      [19.91, 223.2],
      [19.91, 220.8],
      [19.91, 218.4],
      [19.91, 216.0],
      [19.91, 213.6],
      [19.91, 211.2],
      [20.3, 208.8],
      [20.3, 206.4],
      [20.3, 204.0],
      [20.69, 201.6],
      [20.69, 199.2],
      [20.69, 196.8],
      [20.69, 194.4],
      [21.08, 192.0],
      [21.08, 189.6],
      [21.08, 187.2],
      [21.47, 184.8],
      [21.47, 182.4],
      [21.86, 180.0],
      [21.86, 177.6],
      [22.26, 175.2],
      [22.65, 172.8],
      [22.65, 170.4],
      [23.04, 168.0],
      [23.43, 165.6],
      [23.43, 163.2],
      [24.21, 160.8],
      [25.77, 158.4],
    ];

function L8(t) {
    const e = _C.Ai,
      n = e.x * 2,
      l = e.y * 2,
      o = e.w * 2,
      i = e.h * 2,
      c = 22,
      s = n + o / 2,
      f = l + i / 2;
    let u = null;
    for (const x of _C.yy)
      if (t >= x[0] && t < x[1]) {
        u = x;
        break;
      }
    if (!u) return;
    const d = (t - u[0]) / (u[1] - u[0]),
      h = u[2];
    (_C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      D6GLASS.forEach(function (q, k) {
        k ? _C.ctx2d.lineTo(q[0] * 2, q[1] * 2) : _C.ctx2d.moveTo(q[0] * 2, q[1] * 2);
      }),
      _C.ctx2d.closePath(),
      _C.ctx2d.clip());
    const y = (x, g, b) => {
      const m = _C.ctx2d.createLinearGradient(s - x / 2, 0, s + x / 2, 0);
      (m.addColorStop(0, "rgba(150,200,255,0)"),
        m.addColorStop(0.2, `rgba(235,245,255,${b})`),
        m.addColorStop(0.8, `rgba(235,245,255,${b})`),
        m.addColorStop(1, "rgba(150,200,255,0)"),
        (_C.ctx2d.fillStyle = m),
        _C.ctx2d.fillRect(s - x / 2, f - g / 2, x, g),
        (_C.ctx2d.fillStyle = `rgba(120,180,255,${b * 0.25})`),
        _C.ctx2d.fillRect(s - x / 2, f - g * 3, x, g * 6));
    };
    if (h === "k") ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(n, l, o, i));
    else if (h === "d") ((_C.ctx2d.fillStyle = `rgba(0,0,0,${u[3]})`), _C.ctx2d.fillRect(n, l, o, i));
    else if (h === "b")
      ((_C.ctx2d.fillStyle = `rgba(0,0,0,${0.25})`),
        _C.ctx2d.fillRect(n, l, o, i),
        (_C.ctx2d.fillStyle = `rgba(205,225,255,${u[3] * (1 - d * 0.5)})`),
        _C.ctx2d.fillRect(n, l, o, i));
    else if (h === "l") ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(n, l, o, i), y(o * 0.28 * (0.8 + 0.4 * d), 3, 0.95));
    else if (h === "h") ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(n, l, o, i), y(o * (0.28 + 0.72 * d * d), 3 + 2 * d, 1));
    else if (h === "v") {
      const x = d * d * (3 - 2 * d),
        g = Math.max(4, x * i);
      ((_C.ctx2d.fillStyle = "#000"),
        _C.ctx2d.fillRect(n, l, o, (i - g) / 2),
        _C.ctx2d.fillRect(n, f + g / 2, o, (i - g) / 2),
        (_C.ctx2d.fillStyle = `rgba(230,242,255,${0.5 * (1 - x) + 0.1})`),
        _C.ctx2d.fillRect(n, f - g / 2, o, g),
        (_C.ctx2d.fillStyle = "rgba(235,245,255,0.7)"),
        _C.ctx2d.fillRect(n, f - g / 2 - 1, o, 2),
        _C.ctx2d.fillRect(n, f + g / 2 - 1, o, 2));
    } else if (h === "s") {
      ((_C.ctx2d.fillStyle = `rgba(190,220,255,${(0.13 * (1 - d)).toFixed(3)})`),
        _C.ctx2d.fillRect(n, l, o, i),
        (_C.ctx2d.fillStyle = `rgba(0,0,0,${(0.22 * (1 - d)).toFixed(3)})`));
      for (let x = l; x < l + i; x += 4) _C.ctx2d.fillRect(n, x, o, 2);
    }
    _C.ctx2d.restore();
  }

function pR() {}

function D8(t, e, n) {
    const i = Math.round(t - 27);
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(i + 1, e + 2, 54, 22),
      (_C.ctx2d.fillStyle = "rgb(84,56,32)"),
      _C.ctx2d.fillRect(i, e, 54, 22));
    for (let s = 0; s < 22; s += 3)
      ((_C.ctx2d.fillStyle = s % 6 ? "rgba(40,24,12,0.35)" : "rgba(130,92,52,0.25)"), _C.ctx2d.fillRect(i + 1, e + s, 52, 1));
    ((_C.ctx2d.fillStyle = "rgb(140,100,58)"),
      _C.ctx2d.fillRect(i, e, 54, 1),
      _C.ctx2d.fillRect(i, e, 1, 22),
      (_C.ctx2d.fillStyle = "rgb(36,22,10)"),
      _C.ctx2d.fillRect(i, e + 22 - 1, 54, 1),
      _C.ctx2d.fillRect(i + 54 - 1, e, 1, 22));
    for (const [s, f] of [
      [i + 3, e + 3],
      [i + 54 - 5, e + 3],
      [i + 3, e + 22 - 5],
      [i + 54 - 5, e + 22 - 5],
    ])
      ((_C.ctx2d.fillStyle = "rgb(30,20,10)"),
        _C.ctx2d.fillRect(s, f, 2, 2),
        (_C.ctx2d.fillStyle = "rgb(190,150,90)"),
        _C.ctx2d.fillRect(s, f, 1, 1));
    const c = e + Math.round(8 / 2) + 1;
    (_C.drawPixelText("PLAY", t, c + 1, 2, "rgb(168,124,72)", 1),
      _C.drawPixelText("PLAY", t, c, 2, "rgb(26,14,6)", 1),
      (_C.uiHitboxes.plaque = { x: i, y: e, w: 54, h: 22, lab: "PLAY" }));
  }

const Eb = {
    couch: {
      t: "COUCH",
      l: ["A COZY SPOT TO SIT AND REST.", "FITS RIGHT HERE IN THE ROOM."],
      btn: ["VISIT SHOP", "cardOpen"],
    },
    shelf: {
      t: "CARD SHELF",
      l: ["A DISPLAY FOR YOUR ALBUMS.", "SHOW OFF EVERY CARD YOU FIND."],
      btn: ["OPEN ALBUMS", "cardOpen"],
    },
    box: {
      t: "WARM BOX",
      l: ["A WARM BED FOR A PET.", "THE PET SHOP SELLS FOR IT."],
      btn: ["OPEN PET SHOP", "cardOpen"],
    },
  };

function Pb() {
    if (!_C.io || !Eb[_C.io]) return;
    const t = Eb[_C.io],
      e = 232,
      n = [];
    let l = 16 + Math.round(7 * 2.5) + 8;
    for (const c of t.l) {
      const s = _C.z1(c, e - 24, [1.5]);
      for (const f of s.L) n.push([f, s.sc]);
    }
    l += n.length * 12 + 10 + 12 + 14 + 10 + (t.btn ? 36 : 0) + 6;
    const o = _C.Sd(e, l);
    (_C.Mf(o, 1),
      _C.drawPixelText(t.t, _C.S / 2, o.y + 14, 2.5, _C.We, 1),
      (_C.ctx2d.fillStyle = "rgba(236,190,90,0.4)"),
      _C.ctx2d.fillRect(o.x + 14, o.y + 14 + Math.round(7 * 2.5) + 3, o.w - 28, 1));
    let i = o.y + 14 + Math.round(7 * 2.5) + 12;
    for (const [c, s] of n) (_C.drawPixelText(c, _C.S / 2, i, s, _C.he, 1), (i += 12));
    ((i += 6),
      _C.drawPixelText("HOW TO GET", _C.S / 2, i, 1.5, _C.jn, 1),
      (i += 12),
      _C.drawPixelText("COMING SOON", _C.S / 2, i, 1.5, _C.wl, 1),
      (i += 18),
      (_C.uiHitboxes.cardOpen = null),
      t.btn && ((_C.uiHitboxes.cardOpen = _C.Xo(o.x + 14, i, e - 28, 28, t.btn[0], "cardOpen", "primary", { s: 1.75 })), (i += 36)),
      _C.Js("cardClose", o.x + o.w - 26, o.y + 4, 22, !1),
      (_C.uiHitboxes.card = { x: o.x, y: o.y, w: o.w, h: o.h, key: _C.io, title: t.t, how: "COMING SOON", lines: t.l }));
  }

const Ob = _C.Oe + "lightsw";
_C.rd = { x: 216, y: 228, w: 18, h: 28 };

_C.ml = (() => {
    try {
      return localStorage.getItem(Ob) !== "0";
    } catch {
      return !0;
    }
  })();

function Cb(t) {
    _C.ml = !!t;
    try {
      localStorage.setItem(Ob, _C.ml ? "1" : "0");
    } catch {}
    return _C.ml;
  }

function Fb() {
    const t = _C.rd,
      e = t.x + 2,
      n = t.y + 2,
      l = t.w - 4,
      o = t.h - 4,
      i = _C.ml && _C.so,
      c = _C.nl("lightsw", t.x, t.y, t.w, t.h);
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(e + 1, n + 2, l, o),
      (_C.ctx2d.fillStyle = "rgb(196,164,112)"),
      _C.ctx2d.fillRect(e, n, l, o),
      (_C.ctx2d.fillStyle = "rgb(226,198,146)"),
      _C.ctx2d.fillRect(e, n, l, 1),
      _C.ctx2d.fillRect(e, n, 1, o),
      (_C.ctx2d.fillStyle = "rgb(92,66,38)"),
      _C.ctx2d.fillRect(e, n + o - 1, l, 1),
      _C.ctx2d.fillRect(e + l - 1, n, 1, o));
    for (const [h, y] of [
      [e + 2, n + 2],
      [e + l - 3, n + o - 3],
    ])
      ((_C.ctx2d.fillStyle = "rgb(70,50,30)"), _C.ctx2d.fillRect(h, y, 1.5, 1.5));
    const s = e + 3,
      f = l - 6,
      u = Math.round(o * 0.42),
      d = i ? n + 3 : n + o - 3 - u;
    ((_C.ctx2d.fillStyle = "rgb(120,92,58)"),
      _C.ctx2d.fillRect(e + 3, n + 3, l - 6, o - 6),
      (_C.ctx2d.fillStyle = i ? "rgb(232,206,156)" : "rgb(150,120,80)"),
      _C.ctx2d.fillRect(s, d, f, u),
      (_C.ctx2d.fillStyle = i ? "rgb(250,232,190)" : "rgb(96,72,46)"),
      _C.ctx2d.fillRect(s, i ? d : d + u - 1, f, 1),
      i &&
        (_C.ctx2d.save(),
        (_C.ctx2d.globalCompositeOperation = "lighter"),
        (_C.ctx2d.fillStyle = "rgba(255,200,110,0.35)"),
        _C.ctx2d.fillRect(s, d, f, 2),
        _C.ctx2d.restore()),
      c &&
        ((_C.ctx2d.strokeStyle = "rgba(127,227,255,0.8)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(t.x + 0.5, t.y + 0.5, t.w - 1, t.h - 1)),
      _C._l("lightsw", t.x, t.y, t.w, t.h, "LIGHT SWITCH", { on: _C.ml, lit: i }));
  }

let mf = null;

const Ib = 0.83;

function drawRoomOverlay(t) {
    if (_C.OM(t)) return;
    typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus();
    const e = C8(t),
      n = Math.max(0, Math.min(1, (e - 0.6) / 0.25));
    ((_C.uiHitboxes._labels = []), (_C.ctx2d.fillStyle = "rgb(8,7,6)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const l = _C.isDaytimeHours();
    try {
      REAL_APT.draw(_C.ctx2d, t, !_C.isDaytimeHours(), !!(_C.so && _C.ml), !!_C.Ae, !!_C.so);
    } catch (err) {
      console.error("REAL_APT", err);
    }
    ((_C.uiHitboxes.aptArt = l ? "day" : "night"),
      (_C.uiHitboxes.bulb = { x: 149, y: 143, glow: !!(_C.ts && _C.so && _C.ml), lit: !!(_C.so && _C.ml), sw: _C.ml }));
    {
      const k = _C.nl("play", 143, 170, 72, 162),
        v = _C.isHomePaused(),
        A = (v ? _C.levelIndex : _C.Ke) + 1,
        T = v ? "CONTINUE LEVEL " + A : "LEVEL " + A;
      (_C._l("play", 143, 170, 72, 162, "PLAY", { level: A, check: T, owned: !0, cont: v }),
        (_C.uiHitboxes.check = { txt: v ? T : "CHECKPOINT: LEVEL " + (_C.Ke + 1), level: A, near: "play", short: T, cont: v }));
    }
    const o = {
        desk: { n: "COMPUTER", k: "pc", lab: "COMPUTER", hit: [0, 240, 78, 145], dot: [44, 300] },
        shelf: { n: "SHELF", k: "pack", lab: "PACKS", hit: [78, 244, 58, 112], dot: [108, 300] },
        couch: { n: "COUCH", k: "couch", lab: "COUCH", hit: [188, 276, 100, 90], dot: [236, 320] },
        box: { n: "WARM BOX", k: "pet", lab: "PET SHOP", hit: [210, 366, 78, 68], dot: [250, 400] },
      },
      i = [];
    for (const x of ["desk", "shelf", "couch", "box"]) {
      const g = _C.X1[x],
        b = o[x],
        m = _C.gr(g.key),
        k = b.hit,
        v = _C.nl(b.k, k[0], k[1], k[2], k[3]);
      _C._l(
        b.k,
        k[0],
        k[1],
        k[2],
        k[3],
        b.lab,
        Object.assign(
          { owned: m, art: { x: g.x / 2, y: g.y / 2, w: g.w / 2, h: g.h / 2 }, shown: !0 },
          m ? {} : { slot: b.n, name: b.n },
        ),
      );
    }
    const c = _C.isDaytimeHours(),
      s = !1,
      f = c,
      u = !!_C.so;
    function d(x, g, b, m, k) {
      if (window.REAL_APT) return;
      const v = !!_C.so;
      if (!v) {
        (_C.uiHitboxes._dots = _C.uiHitboxes._dots || []).push({ key: k, x, y: g, r: 0, on: !1, hot: !!m });
        return;
      }
      const A = 0.5 + 0.5 * Math.sin(performance.now() * _C.tx + x * 0.13),
        T = m ? 5.2 : 3.4,
        C = 0.4 + 0.58 * A,
        H = 0.14 + 0.26 * A,
        I = 0.95;
      (_C.ctx2d.save(), (_C.ctx2d.globalCompositeOperation = "lighter"));
      let D = _C.ctx2d.createRadialGradient(x, g, 0.5, x, g, T * 1.3);
      (D.addColorStop(0, `rgba(255,226,140,${C.toFixed(3)})`),
        D.addColorStop(0.35, `rgba(255,190,90,${H.toFixed(3)})`),
        D.addColorStop(1, "rgba(255,170,60,0)"),
        (_C.ctx2d.fillStyle = D),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(x, g, T * 1.3, 0, 6.2832),
        _C.ctx2d.fill(),
        _C.ctx2d.restore(),
        (_C.ctx2d.fillStyle = `rgba(255,246,206,${I.toFixed(3)})`),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(x, g, T * 0.55, 0, 6.2832),
        _C.ctx2d.fill(),
        (_C.uiHitboxes._dots = _C.uiHitboxes._dots || []).push({ key: k, x, y: g, r: T, on: v, hot: !!m }));
    }
    for (const x of i) d(x.S.dot[0], x.S.dot[1], t, x.hot, x.S.k);
    const h = "RANK " + _C.Vn,
      y = _C.getCurrentBossTier();
    ((_C.uiHitboxes.rank = { txt: h, n: _C.Vn }), (_C.uiHitboxes.title = { txt: y }));
    {
      const k = _C.nl("profile", 6, 160, 58, 78);
      (_C._l("profile", 6, 160, 58, 78, "PROFILE", { owned: !0, dot: { x: 35, y: 199 } }), d(35, 199, t, k, "profile"));
    }
    {
      const k = _C.nl("domicile", 84, 180, 52, 64);
      _C._l("domicile", 84, 180, 52, 64, "DOMICILE", { shut: !0, rent: "RENT DUE --", owned: !0 });
    }
    {
      const x = _C.Un;
      _C._l("window", x.x, x.y, x.w, x.h, "WINDOW", { owned: !0, egg: !0 });
    }
    if (_C.gr("computer")) {
      const x = _C.nl("pc", 0, 240, 78, 145);
      (d(55, 296, t, x, "pc"), _C.uiHitboxes.pc && (_C.uiHitboxes.pc.dot = { x: 55, y: 296 }), (_C.uiHitboxes.pcScreen = { ..._C.id }));
    }
    if (_C.xi && t - _C.xi.t < 150) {
      const x = Math.min(1, 1 - (t - _C.xi.t - 120) / 30),
        g = _C.z1(_C.xi.txt, _C.S - 24, [1.5, 1]);
      let b = 236;
      ((_C.ctx2d.fillStyle = `rgba(6,5,4,${(0.7 * Math.max(0, x)).toFixed(3)})`),
        _C.ctx2d.fillRect(8, b - 4, _C.S - 16, g.L.length * 12 + 22));
      for (const m of g.L) (_C.drawPixelText(m, _C.S / 2, b, g.sc, "rgb(255,220,120)", Math.max(0, x)), (b += 12));
      _C.drawPixelText("COMING SOON", _C.S / 2, b + 2, 1.5, "rgb(200,180,120)", Math.max(0, x));
    }
    {
      ((_C.rd.x = 137),
        (_C.rd.y = 114),
        (_C.rd.w = 30),
        (_C.rd.h = 106),
        _C._l("lightsw", _C.rd.x, _C.rd.y, _C.rd.w, _C.rd.h, "PULL CORD", { on: _C.ml, lit: !!(_C.ml && _C.so) }));
    }
    (window.REAL_APT &&
      REAL_APT.syncHotspots(
        _C._l,
        _C.uiHitboxes,
        {
          level: (_C.isHomePaused() ? _C.levelIndex : _C.Ke) + 1,
          check: (_C.isHomePaused() ? "CONTINUE LEVEL " : "LEVEL ") + ((_C.isHomePaused() ? _C.levelIndex : _C.Ke) + 1),
          owned: !0,
          cont: _C.isHomePaused(),
        },
        { on: _C.ml, lit: !!(_C.ml && _C.so) },
      ),
      _C.dy(),
      _C.Pb(),
      _C.f4(),
      (_C.uiHitboxes._home = !0),
      (_C.uiHitboxes._mainY0 = 0),
      (_C.uiHitboxes.owned = { ..._C.wa }));
  }

const Lb = _C.Oe + "v119.webOwned";

_C.ll = { egg: !1, eggBox: !1 };

try {
    const t = JSON.parse(localStorage.getItem(Lb) || "null");
    t && ((_C.ll.egg = !!t.egg), (_C.ll.eggBox = !!t.eggBox));
  } catch {}

function xy() {
    try {
      localStorage.setItem(Lb, JSON.stringify(_C.ll));
    } catch {}
  }

const W8 = 100;
const _8 = 50;
const Y8 = 10;
_C.gy = 10;
_C.Ti = {
      pet: {
        name: "PAWS & CO.",
        tag: "COZY PET BOUTIQUE",
        url: "www.pawsandco.home/eggs",
        bg: "#3a2418",
        panel: "#5a3a26",
        edge: "#e8b98a",
        accent: "#f2c9a0",
        item: {
          id: "egg",
          name: "CAT EGG",
          price: W8,
          desc: ["A WARM EGG WAITING", "TO HATCH AT HOME.", "ONE EGG AT A TIME."],
        },
      },
      furn: {
        name: "FORMA HOME",
        tag: "MODERN FURNITURE",
        url: "www.formahome.home/boxes",
        bg: "#1b1e22",
        panel: "#262a2f",
        edge: "#d9d6cf",
        accent: "#d9d6cf",
        item: {
          id: "eggBox",
          name: "UPGRADED EGG BOX",
          price: _8,
          desc: ["5X BETTER THAN YOUR STANDARD BOX!", "KEEPS YOUR EGG WARM WHEN TIMES ARE TOUGH"],
        },
      },
      packs: {
        name: "BONY CARDS",
        tag: "TRADING CARD SHOP",
        url: "www.bonycards.home/packs",
        bg: "#1a0b33",
        panel: "#2c1256",
        edge: "#ff4fd8",
        accent: "#ffe14d",
        item: { id: "pack", name: "CARD PACK", price: Y8, desc: ["SEASON 1 CARDS.", "OPEN PACKS IN", "YOUR ALBUMS."] },
      },
    };
_C.Q0 = (t) =>
      t === "rowsite"
        ? "row"
        : t === "pet"
          ? "pet"
          : t === "furn"
            ? "furn"
            : t === "cardshop"
              ? "packs"
              : t === "homes"
                ? "homes"
                : null;

_C.Ti.homes = {
    name: "NESTQUEST HOMES",
    tag: "HOME LISTINGS",
    url: "www.nestquest.home/listings",
    bg: "#0b1426",
    panel: "#13213a",
    edge: "#e0a050",
    accent: "#ffb347",
    item: { id: "home", name: "HOME", price: 0, desc: [] },
  };

_C.ne = "list";
_C.va = { pet: [], furn: [], packs: [], homes: [] };
_C.Ri = 1;
_C.Yl = null;

function Db() {
    ((_C.ne = "list"), (_C.Ri = 1), (_C.Yl = null));
  }

function sd(t) {
    return t === "egg" ? _C.ll.egg : t === "eggBox" ? _C.ll.eggBox : !1;
  }

function cd(t) {
    return _C.va[t].reduce((e, n) => e + n.q, 0);
  }

function Hb(t) {
    return _C.va[t].reduce((e, n) => e + n.q * _C.Ti[t].item.price, 0);
  }

function ka(t, e) {
    _C.Yl = { txt: t, bad: !!e, t: performance.now() };
  }

function addItemToStoreCart(t, e) {
    const n = _C.Ti[t].item;
    if (_C.sd(n.id)) return (_C.ka("ALREADY OWNED", !0), !1);
    const l = _C.va[t].find((o) => o.id === n.id);
    if (n.id !== "pack") {
      if (l) return (_C.ka("ALREADY IN CART"), !1);
      _C.va[t].push({ id: n.id, q: 1 });
    } else {
      const o = l ? l.q : 0,
        i = Math.min(e, _C.gy - o);
      if (i <= 0) return (_C.ka("CART LIMIT " + _C.gy, !0), !1);
      l ? (l.q += i) : _C.va[t].push({ id: n.id, q: i });
    }
    return (_C.ka("ADDED TO CART"), _C.Xn(), !0);
  }

_C.Bb = 0.15;

function V8() {
    (_C.ensureAudioContext(), (_C.dt += 1), _C.playSampledSfx("mouse", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("mouse:buy"));
  }

function Xn() {
    (_C.ensureAudioContext(), (_C.dt += 1), _C.playSampledSfx("mouse", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside"));
  }

function K8(t, e) {
    t === "egg"
      ? ((_C.ll.egg = !0), _C.Xb())
      : t === "eggBox"
        ? (typeof _C.kf == "function" && _C.kf(), (_C.ll.eggBox = !0))
        : t === "pack" && (_C._e += e);
  }

function Nb(t) {
    const e = t.reduce((n, l) => n + l.q * l.price, 0);
    return t.length
      ? _C.ht < e
        ? (_C.ka("NOT ENOUGH WORTH", !0), !1)
        : ((_C.ht -= e),
          t.forEach((n) => K8(n.id, n.q)),
          _C.scheduleEconomySave(),
          _C.xy(),
          t.some((n) => n.id === "pack") || _C.ka("ORDER PLACED"),
          (_C.dt += 2),
          _C.bf ? _C.playSfxCue("coin", _C.Bb) : _C.playSfxCue("coin"),
          (_C.R.web = _C.R.web || []).push({ buy: t.map((n) => n.id + "x" + n.q), total: e }),
          !0)
      : (_C.ka("CART IS EMPTY", !0), !1);
  }

_C.bf = !1;

function U8(t) {
    const e = _C.Ti[t].item;
    if (_C.sd(e.id)) return (_C.ka("ALREADY OWNED", !0), !1);
    const n = e.id === "pack" ? _C.Ri : 1;
    _C.bf = !0;
    const l = _C.Nb([{ id: e.id, q: n, price: e.price }]);
    return ((_C.bf = !1), l ? ((_C.va[t] = _C.va[t].filter((o) => o.id !== e.id)), (_C.ne = "done"), !0) : !1);
  }

function Wb(t) {
    const e = _C.va[t].map((n) => ({ id: n.id, q: n.q, price: _C.Ti[t].item.price }));
    return _C.Nb(e) ? ((_C.va[t] = []), (_C.ne = "done"), !0) : !1;
  }

function Tn(t, e, n, l) {
    for (; n > 0.6 && _C.wt(t, n, l) > e;) n -= 0.1;
    return n;
  }

function Ge(t, e, n, l, o, i, c, s) {
    s = s || {};
    const f = _C.Ti[t];
    ((_C.ctx2d.fillStyle = s.off ? "rgba(120,120,120,0.55)" : s.fill || f.edge),
      _C.ctx2d.fillRect(n, l, o, i),
      (_C.ctx2d.strokeStyle = s.stroke || "rgba(0,0,0,0.35)"),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.strokeRect(n + 0.5, l + 0.5, o - 1, i - 1));
    const u = _C.Tn(c, o - 8, s.s || 1.3, "S");
    (_C.drawPixelText(c, n + o / 2, l + Math.round((i - 7 * u) / 2), u, s.col || s.labCol || "#101014", 1, "S"),
      (_C.uiHitboxes.webBtns = _C.uiHitboxes.webBtns || []).push({ x: n, y: l, w: o, h: i, act: e, lab: c, off: !!s.off }));
  }

function q0(t, e, n, l) {
    _C.drawPixelText(t + " " + _C.De, e, n, l, _C.Bn, 1, "S");
  }

function my(t, e, n, l) {
    if ((_C.ctx2d.save(), _C.ctx2d.translate(e, n), _C.ctx2d.scale(l, l), t === "pet"))
      ((_C.ctx2d.fillStyle = "#f4e3c8"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.ellipse(0, 2, 17, 22, 0, 0, 6.2832),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = "#b98a5a"),
        (_C.ctx2d.lineWidth = 1.5),
        _C.ctx2d.stroke(),
        (_C.ctx2d.fillStyle = "#d9a36e"),
        [
          [-6, -6],
          [5, -1],
          [-3, 8],
          [7, 11],
          [-8, 3],
        ].forEach((o) => {
          (_C.ctx2d.beginPath(), _C.ctx2d.arc(o[0], o[1], 2.4, 0, 6.2832), _C.ctx2d.fill());
        }));
    else if (t === "furn")
      ((_C.ctx2d.fillStyle = "#c9ccd1"),
        _C.ctx2d.fillRect(-24, -8, 48, 26),
        (_C.ctx2d.fillStyle = "#9aa0a8"),
        _C.ctx2d.fillRect(-24, -8, 48, 6),
        (_C.ctx2d.fillStyle = "#2b2f33"),
        _C.ctx2d.fillRect(-8, -2, 16, 3),
        (_C.ctx2d.fillStyle = "#f4e3c8"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.ellipse(0, -12, 8, 10, 0, 0, 6.2832),
        _C.ctx2d.fill());
    else {
      (_C.ctx2d.save(),
        _C.ctx2d.rotate(-0.08),
        (_C.ctx2d.fillStyle = "#ff4fd8"),
        _C.ctx2d.fillRect(-15, -22, 30, 44),
        (_C.ctx2d.fillStyle = "#2c1256"),
        _C.ctx2d.fillRect(-12, -19, 24, 38),
        (_C.ctx2d.fillStyle = "#ffe14d"),
        _C.ctx2d.beginPath());
      for (let o = 0; o < 10; o++) {
        const i = -Math.PI / 2 + (o * Math.PI) / 5,
          c = o % 2 ? 4 : 9;
        _C.ctx2d.lineTo(Math.cos(i) * c, Math.sin(i) * c);
      }
      (_C.ctx2d.closePath(), _C.ctx2d.fill(), _C.ctx2d.restore());
    }
    _C.ctx2d.restore();
  }

_C.Te = 44;
_C.ns = 512;
_C.X8 = { pet: "storePaws", furn: "storeForma", packs: "storeBony" };
_C.ve = 0.4;
_C._n = { pet: 0, furn: 0, packs: 0, homes: 0, row: 0 };
_C.$a = () => Math.max(0, _C.ns - (_C.X - _C.Te));
const yR = (t, e) => _C.Te + e - _C._n[t];
_C.z8 = { pet: [130, 835, 589, 1006], furn: [37, 801, 680, 982], packs: [368, 466, 685, 897] };
_C.j8 = { pet: [618, 30, 686, 92], furn: [608, 28, 676, 86], packs: [586, 18, 700, 112] };
_C.$8 = { pet: [130, 388, 589, 815], furn: [40, 446, 680, 797], packs: [53, 489, 289, 920] };

function J8(t) {
    _C._n[t] = 0;
    if (t === "packs") _C.bonyBannerScrollX = 0;
  }

function Q8(t, e, n, l) {
    (_C.ctx2d.save(),
      _C.ctx2d.translate(t, e),
      _C.ctx2d.scale(l, l),
      (_C.ctx2d.fillStyle = n),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(-7, -5),
      _C.ctx2d.lineTo(-4, -8),
      _C.ctx2d.lineTo(4, -8),
      _C.ctx2d.lineTo(7, -5),
      _C.ctx2d.lineTo(0, 8),
      _C.ctx2d.closePath(),
      _C.ctx2d.fill(),
      (_C.ctx2d.strokeStyle = "rgba(255,255,255,0.55)"),
      (_C.ctx2d.lineWidth = 0.7),
      _C.ctx2d.stroke(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(-7, -5),
      _C.ctx2d.lineTo(7, -5),
      _C.ctx2d.moveTo(-4, -8),
      _C.ctx2d.lineTo(-2, -5),
      _C.ctx2d.lineTo(0, 8),
      _C.ctx2d.moveTo(4, -8),
      _C.ctx2d.lineTo(2, -5),
      _C.ctx2d.lineTo(0, 8),
      _C.ctx2d.stroke(),
      _C.ctx2d.restore());
  }

function xR(t, e, n, l, o, i, c, s) {
    const f = (_C.uiHitboxes.webBtns || []).length;
    return (_C.Ge(t, e, n, l, o, i, c, s), f);
  }
})();
