// Level editor object palette, vessels & saved levels export/import
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.ew = ew;
  _C.Ul = Ul;
  _C.nw = nw;
  _C.ow = ow;
  _C.lw = lw;
  _C.au = au;
  _C.Of = Of;
  _C.ru = ru;
  _C.Ln = Ln;
  _C.su = su;
  _C.fn = fn;
  _C.t5 = t5;
  _C.rw = rw;
  _C.sw = sw;
  _C.cw = cw;
  _C.Bd = Bd;
  _C.fw = fw;
  _C.uw = uw;
  _C.dw = dw;
  _C.e5 = e5;
  _C.yT = yT;
  _C.r0 = r0;
  _C.rc = rc;
  _C.sc = sc;
  _C.hw = hw;
  _C.n5 = n5;
  _C.pw = pw;
  _C.s0 = s0;
  _C.$o = $o;
  _C.Ii = Ii;
  _C.c0 = c0;

function ew(t, e, n) {
    const l = typeof t == "string" ? _C.Od[t] : t;
    if (!l) return null;
    const o = _C.$.doc,
      i = _C.la(o);
    let c = null;
    return (
      _C.ic(() => {
        const s = JSON.parse(JSON.stringify(l.p));
        if (
          (delete s._t,
          (c = { _t: l._t, ...s, id: _C.$.nid++ }),
          c._t === "pane"
            ? (c.y = _C.at(_C.rs(n), _C.kl + 25, i - 60))
            : ((c.x = _C.at(_C.rs(e), 0, 288)), _C.Ma[c._t].fl || (c.y = _C.at(_C.rs(n), _C.kl + 10, i))),
          c._t === "worm")
        ) {
          const f = new Set(o.els.filter((h) => h._t === "worm").map((h) => h.pair));
          let u = 1;
          for (; f.has(u);) u++;
          ((c.pair = u), o.els.push(c));
          const d = {
            _t: "worm",
            x: _C.at(c.x > 144 ? c.x - 96 : c.x + 96, 12, 276),
            y: _C.at(c.y + 64, _C.kl + 10, i - 20),
            pair: u,
            id: _C.$.nid++,
          };
          o.els.push(d);
          return;
        }
        if (
          (c._t === "portal" &&
            ((c.x2 = _C.at(c.x > 144 ? c.x - 96 : c.x + 96, 12, 276)), (c.y2 = _C.at(c.y + 64, _C.kl + 10, i - 20))),
          c._t === "spikes" || c._t === "pool" || c._t === "goo")
        ) {
          const f = _C.Qy(o);
          if (f.length) {
            let u = f[0];
            for (const d of f) Math.abs(d.y - c.y) < Math.abs(u.y - c.y) && (u = d);
            c.y = u.y;
          }
        }
        (c._t === "hippo" && c.y > i - 40 && (c.floor = !0), o.els.push(c));
      }),
      (_C.$.sel = c.id),
      _C.fn(),
      c.id
    );
  }

function Ul(t) {
    return _C.$.doc.els.find((e) => e.id === t) || null;
  }

function nw(t) {
    return (
      (t = t || _C.$.sel),
      _C.Ul(t)
        ? (_C.ic(() => {
            _C.$.doc.els = _C.$.doc.els.filter((e) => e.id !== t);
          }),
          _C.$.sel === t && (_C.$.sel = null),
          _C.fn(),
          !0)
        : !1
    );
  }

function ow(t) {
    const e = _C.Ul(t || _C.$.sel);
    if (!e) return null;
    let n = null;
    return (
      _C.ic(() => {
        ((n = { ...JSON.parse(JSON.stringify(e)), id: _C.$.nid++ }),
          e._t === "pane"
            ? (n.y = Math.min(e.y + 40, _C.la(_C.$.doc) - 60))
            : ((n.x = _C.at(e.x + 24, 0, 288)), _C.Ma[e._t].fl || (n.y = e.y + 16)),
          _C.$.doc.els.push(n));
      }),
      (_C.$.sel = n.id),
      _C.fn(),
      n.id
    );
  }

function lw(t, e, n) {
    const l = _C.Ul(t);
    if (!l) return !1;
    const o = _C.la(_C.$.doc);
    if (
      (l._t === "pane"
        ? (l.y = _C.at(_C.rs(n), _C.kl + 25, o - 60))
        : ((l.x = _C.at(_C.rs(e), 0, 288)),
          !_C.Ma[l._t].fl &&
            !(l._t === "hippo" && l.floor) &&
            !(l._t === "shot" && l.onFloor) &&
            (l.y = _C.at(_C.rs(n), _C.kl + 10, o))),
      l._t === "spikes" || l._t === "pool" || l._t === "goo")
    ) {
      const i = _C.Qy(_C.$.doc);
      if (i.length) {
        let c = i[0];
        for (const s of i) Math.abs(s.y - l.y) < Math.abs(c.y - l.y) && (c = s);
        l.y = c.y;
      }
    }
    return !0;
  }

function au(t, e, n) {
    const l = _C.Ul(t);
    return l
      ? (_C.ic(() => {
          _C.tw(l, e, n);
        }),
        _C.fn(),
        !0)
      : !1;
  }

function aw(t, e) {
    const n = _C.Ma[t._t];
    if (e.startsWith("mv.") || e.startsWith("move.")) {
      const l = e.split(".")[1];
      return l === "A"
        ? [e, "RANGE", 0, 288, 2]
        : l === "P"
          ? [e, "PERIOD S", 0.5, 20, 0.1]
          : [e, "PHASE", 0, 6.3, 0.1];
    }
    return n.f.find((l) => l[0] === e);
  }

function QA(t, e, n) {
    const l = _C.Ul(t),
      o = aw(l, e);
    if (!l || !o) return;
    let i = +_C.ss(l, e);
    (isFinite(i) || (i = e === "hits" && (l._t === "cup" || l._t === "bowl") ? 3 : o[2]),
      (i =
        e === "hits" && (l._t === "cup" || l._t === "bowl")
          ? Math.max(1, Math.round(i + n * o[4]))
          : _C.at(+(i + n * o[4]).toFixed(4), o[2], o[3])),
      _C.au(t, e, i));
  }

const iu = [
    ["lv", "LEVEL NUMBER", 1, 200, 1],
    ["len", "MAP LENGTH", 1, 8, 0.25],
    ["balls", "STARTING BALLS", 1, 50, 1],
    ["bank", "STARTING MONEY $", 0, 1e5, 5],
    ["debt", "DEBT $", 0, 1e5, 5],
    ["weight", "BALL WEIGHT", 0.25, 10, 0.25],
    ["waterH", "WATER HEIGHT", 10, 3e3, 2],
    ["res", "WATER DRAG", 0, 1, 0.05],
    ["wind.k", "WIND POWER", 0.2, 3, 0.1],
    ["wind.P", "WIND EVERY S", 2, 20, 0.5],
    ["wind.gust", "GUST S", 0.5, 10, 0.5],
    ["wzone.top", "ZONE TOP Y", 110, 4e3, 2],
    ["wzone.bot", "ZONE BOTTOM Y", 110, 4e3, 2],
    ["wzone.gust", "ZONE GUST S", 0.5, 10, 0.1],
    ["wzone.pause", "ZONE PAUSE S", 0, 10, 0.1],
    ["wzone.k", "ZONE POWER", 0.2, 6, 0.1],
  ];

function Of(t, e) {
    const n = iu.find((l) => l[0] === t);
    (_C.ic(() => {
      if ((n && typeof e == "number" && (e = _C.at(+e.toFixed(4), n[2], n[3])), _C.tw(_C.$.doc, t, e), t === "len")) {
        const l = _C.la(_C.$.doc);
        for (const o of _C.$.doc.els)
          o._t === "pane" ? (o.y = Math.min(o.y, l - 60)) : o.y != null && (o.y = Math.min(o.y, l));
      }
    }),
      _C.fn());
  }

function qA(t, e) {
    const n = iu.find((o) => o[0] === t);
    let l = +_C.ss(_C.$.doc, t);
    (isFinite(l) || (l = n[2]), _C.Of(t, l + e * n[4]));
  }

function ru(t, e) {
    const n = _C.la(e),
      l = t.x,
      o = t.y;
    switch (t._t) {
      case "pane": {
        const i = _C.HA(t, e);
        return [["r", 144, t.y + i / 2, 288, Math.max(i, 2), 0]];
      }
      case "dpane":
        return [["r", l, o, t.len, t.th || 8, t.tilt || 0]];
      case "cup": {
        const i = t.scale || 1,
          c = l - 24.5 * i,
          s = 62.5 * i,
          f = 48.5 * i;
        return [["r", c + s / 2, n - f / 2, s, f, 0]];
      }
      case "bowl":
        return [["r", l, n - t.d / 2, t.w, t.d, 0]];
      case "vessel": {
        const i = _C.Hi[t.v] || _C.Hi.bucket,
          c = n - (i.bot + i.t);
        return [["r", l, c + (i.top + i.bot + i.t) / 2, 2 * (i.hw + i.t), i.bot + i.t - i.top, 0]];
      }
      case "shot": {
        const i = t.onFloor ? n - (_C.ln.bot + _C.ln.t) : o;
        return [["r", l, i + (_C.ln.top + _C.ln.bot + _C.ln.t) / 2, 2 * (_C.ln.hw + _C.ln.t), _C.ln.bot + _C.ln.t - _C.ln.top, 0]];
      }
      case "hippo":
        return [["r", l, t.floor ? n - _C.$d : o, 40, 32, 0]];
      case "piggy":
        return [["r", l, o, 32, 24, 0]];
      case "diamond":
        return [["r", l, o, 2 * t.hw, 2 * t.hh, 0]];
      case "ring":
        return [["r", l, o, 2 * t.rw + 6, 12, 0]];
      case "slot":
        return [["r", l, o, 44, 44, 0]];
      case "wheel":
        return [["r", l, o - 14, 80, 84, 0]];
      case "star":
        return [["c", l, o, _C.bc.r]];
      case "paddle":
        return [["r", l, o, t.len, 7, t.tilt || 0]];
      case "slab":
        return [["r", l, o, t.len, t.h || 10, t.tilt || 0]];
      case "ice":
        return [["r", l, o, t.len, 5, t.ang || 0]];
      case "rotor":
        return [["r", l, o, t.len, 6, 0]];
      case "conveyor":
        return [["r", l, o, t.len, 10, 0]];
      case "trapdoor":
        return [["r", l + ((t.s || 1) * t.len) / 2, o, t.len, 5, 0]];
      case "pendulum":
        return [["r", l, o + t.L / 2, 24, t.L + 22, 0]];
      case "spinner":
        return [["c", l, o, t.R]];
      case "ghost":
        return [["r", l, o, t.len, 8, 0]];
      case "round":
        return [["c", l, o, t.r]];
      case "pad":
        return [["r", l, o, t.len, 6, t.ang || 0]];
      case "shark":
        return [["r", l, o, _C.Gn.L, _C.Gn.H, 0]];
      case "megalodon":
        return [["r", l, o, _C.Mgd.L, _C.Mgd.H, 0]];
      case "hole":
        return [["c", l, o, _C.d0.r]];
      case "spikes":
        return [["r", l, o - 3, t.w, 6, 0]];
      case "pool":
        return [["r", l, o - t.d / 2, t.w, t.d, 0]];
      case "goo":
        return [["r", l, o - 2.5, t.w, 5, 0]];
      case "magnet":
        return [["c", l, o, 10]];
      case "vent":
      case "flip":
        return [["r", l, o, t.w, t.h, 0]];
      case "geyser":
        return [["r", l, o, t.w, t.h, 0]];
      case "pup":
      case "gold":
      case "splitter":
        return [["c", l, o, 11]];
      case "worm":
        return [["c", l, o, _C.h0.r]];
      case "portal":
        return [
          ["c", l, o, 13],
          ["c", t.x2, t.y2, 13, 0, 1],
        ];
      default:
        return [["c", l, o, 8]];
    }
  }

function ZA(t, e, n, l) {
    if (t[0] === "c") return Math.hypot(e - t[1], n - t[2]) <= Math.max(t[3], 8) + l;
    const o = -(t[5] || 0),
      i = e - t[1],
      c = n - t[2],
      s = i * Math.cos(o) - c * Math.sin(o),
      f = i * Math.sin(o) + c * Math.cos(o);
    return Math.abs(s) <= t[3] / 2 + l && Math.abs(f) <= Math.max(t[4], 6) / 2 + l;
  }

function tT(t, e) {
    const n = _C.$.doc,
      l = [...n.els].reverse().sort((o, i) => (o._t === "pane") - (i._t === "pane"));
    for (const o of [0, 7])
      for (const i of l) {
        const c = _C.ru(i, n);
        for (let s = 0; s < c.length; s++) if (ZA(c[s], t, e, o)) return { id: i.id, end: c[s][6] ? 2 : 1 };
      }
    return null;
  }

function eT(t) {
    const e = _C.Ma[t._t];
    switch (t._t) {
      case "pane":
        return (t.hits | 0) + " HITS" + (t.metal ? " METAL" : "") + (t.boss ? " BOSS" : "");
      case "dpane":
        return (t.hp | 0) + " HITS";
      case "cup":
      case "bowl":
      case "vessel":
      case "shot":
      case "hippo":
      case "piggy":
      case "diamond":
      case "ring":
      case "slot":
      case "star":
      case "shark":
      case "megalodon":
        return (t._t === "cup" && t.jack ? "JACK " : "") + _C.formatDollars(t.value | 0);
      case "pup":
        return t.typ === "acid" ? "ACID" : t.typ === "heavy" ? "HEAVY" : "+1";
      case "worm":
        return "W" + t.pair;
      case "paddle":
        return t.fan ? "FAN" : t.sticky ? "GOO" : "";
      default:
        return e ? e.n.split(" ")[0] : "?";
    }
  }

_C.Ne = null;
let Xl = null;
let cs = null;

function nT() {
    if (_C.Ne) return;
    const t = document.createElement("style");
    ((t.textContent = `
#led{position:absolute;inset:0;display:none;flex-direction:column;background:#07080c;color:#e8e2d4;font:16px/1.5 Silkscreen,monospace;z-index:20}
#led b{display:inline-flex;align-items:center;justify-content:center;min-height:32px;min-width:34px;box-sizing:border-box;padding:3px 8px;background:#1d232d;border:1.5px solid #6c7b86;color:#e8e2d4;cursor:pointer;font-weight:bold;font-size:8px;white-space:nowrap;touch-action:manipulation}
#led b:active{background:#2a3340}#led b.big{background:#2a3340;border-color:#ecbe5a;color:#f6d678}#led b.warn{background:#4a2a24;border-color:#ff9a82;color:#ffd0c2}
#led b.on{background:#1f4a2c;border-color:#7fdc8c;color:#b8f5bf}#led b.off{background:#4a2428;border-color:#d27a82;color:#f2b8bd}
#led .lt{display:flex;gap:4px;padding:4px;background:#0e1016;border-bottom:1.5px solid #ecbe5a}#led .lt b{flex:1;padding:2px 4px}#led .lt b.xb{flex:0 0 36px;font-size:16px;border-color:#ecbe5a;color:#f6d678}
#led .lc{position:relative;flex:1;min-height:80px;overflow:hidden}#led canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;image-rendering:auto}
#led .lz{position:absolute;right:4px;top:4px;display:flex;flex-direction:column;gap:4px}#led .lz b{min-width:34px;opacity:.85}
#led .lb{background:#0e1016;border-top:1.5px solid #ecbe5a;padding:4px 6px 6px;max-height:38%;overflow-y:auto;overflow-x:hidden;touch-action:pan-y}
#led .tabs{display:flex;gap:4px;overflow-x:auto;touch-action:pan-x;padding-bottom:3px}#led .tabs b{flex:0 0 auto;min-height:28px;font-size:8px}
#led .chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}#led .chips b{min-height:30px;font-size:8px;padding:2px 6px}
#led .h{color:#ecbe5a;font-weight:bold;font-size:8px;margin:6px 0 2px;padding-bottom:2px;border-bottom:1px solid rgba(236,190,90,.4);display:flex;justify-content:space-between;align-items:center;gap:6px}
#led .r{display:flex;align-items:center;gap:5px;min-height:34px}#led .r span{flex:1;min-width:0;color:#d8dfe4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#led .r i{font-style:normal;min-width:64px;text-align:center;font-weight:bold;color:#f6d678;padding:6px 2px;border-bottom:1px dashed rgba(236,190,90,.5);white-space:nowrap}
#led .seg{display:flex}#led .seg b{margin-left:-1.5px;min-width:30px;padding:2px 7px}#led .seg b.big{position:relative;z-index:1}
#led .two{display:flex;gap:5px;margin:5px 0}#led .two b{flex:1}
#led .sh{position:absolute;inset:0;background:rgba(0,0,0,.65);overflow:hidden;padding:8px;display:none;align-items:center;justify-content:center;touch-action:none;z-index:3}#led .sh .box{width:90%;max-height:86%;overflow-y:auto;background:#0e1016;border:1.5px solid #ecbe5a;box-shadow:0 0 0 1px #000,0 10px 28px rgba(0,0,0,.75);padding:6px 10px 10px;touch-action:pan-y;box-sizing:border-box}
#led textarea{width:100%;box-sizing:border-box;height:96px;background:#05060a;color:#cfe;border:1.5px solid #6c7b86;font:8px/1.5 Silkscreen,monospace;user-select:text;-webkit-user-select:text;touch-action:auto;padding:4px}
#led .f{color:#8d9da6;font-size:8px;line-height:1.4;margin:2px 0 4px}
#led .msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:84%;padding:8px;background:#1a1408;border:1.5px solid #ecbe5a;color:#f6d678;text-align:center;font-weight:bold;display:none;z-index:9;pointer-events:none;box-sizing:border-box}
#led .dlg{position:absolute;inset:0;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;z-index:12;padding:10px;box-sizing:border-box}#led .dlg .bx{width:86%;max-width:340px;background:#0e1016;border:2px solid #ecbe5a;box-shadow:0 0 0 1px #000,0 10px 28px rgba(0,0,0,.8);padding:14px 12px 12px;box-sizing:border-box;text-align:center}#led .dlg .t{color:#f6d678;font-weight:bold;font-size:16px;line-height:1.4;margin-bottom:10px;word-break:break-word}#led .dlg input{width:100%;box-sizing:border-box;background:#141820;color:#f6d678;border:1px solid #ecbe5a;padding:8px;font:bold 16px Silkscreen,monospace;text-align:center;margin-bottom:10px;text-transform:uppercase}#led .dlg .two{margin:0}
#ledback{position:absolute;right:1.5%;top:6%;display:none;z-index:15;padding:6px 10px;background:#1a1408;border:1.5px solid #ecbe5a;color:#f6d678;font:bold 8px Silkscreen,monospace;cursor:pointer;touch-action:manipulation}#led b,#led .h,#ledback,#led .msg,#led .dlg .t{font-family:'Press Start 2P',monospace;font-weight:400}#led b,#led .h,#ledback,#led .msg{font-size:8px}#led .lt b.xb{font-size:16px}`),
      document.head.appendChild(t),
      (_C.Ne = document.createElement("div")),
      (_C.Ne.id = "led"),
      (_C.Ne.innerHTML = `<div class=lt><b data-a=x class=xb>\u2715</b><b data-a=undo>UNDO</b><b data-a=lvl>LEVEL</b><b data-a=file>FILE</b><b data-a=play class=big>\u25B6 PLAY</b></div>
<div class=lc><canvas></canvas><div class=lz><b data-a=up>\u25B2</b><b data-a=dn>\u25BC</b></div></div><div class=lb></div><div class=sh></div><div class=msg></div>`),
      _C.v0.appendChild(_C.Ne),
      (Xl = _C.Ne.querySelector("canvas")),
      (cs = document.createElement("div")),
      (cs.id = "ledback"),
      (cs.textContent = "\u25C0 EDITOR"),
      _C.v0.appendChild(cs),
      cs.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
      }),
      cs.addEventListener("click", (e) => {
        (e.stopPropagation(), _C.n5());
      }),
      _C.Ne.addEventListener("pointerdown", (e) => e.stopPropagation()),
      _C.Ne.addEventListener("click", sT),
      Xl.addEventListener("pointerdown", lT),
      Xl.addEventListener("pointermove", aT),
      Xl.addEventListener("pointerup", iT),
      Xl.addEventListener("pointercancel", () => {
        _C.$.drag = null;
      }),
      Xl.addEventListener(
        "wheel",
        (e) => {
          ((_C.$.camY += e.deltaY * 0.5), r0(), e.preventDefault());
        },
        { passive: !1 },
      ),
      addEventListener("resize", () => {
        _C.$.open && r0();
      }));
  }

function Cf(t, e, n) {
    if (((e = e || {}), !_C.Ne)) return;
    let l = _C.Ne.querySelector(".dlg");
    l || ((l = document.createElement("div")), (l.className = "dlg"), _C.Ne.appendChild(l));
    const o = (c) => String(c).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    ((l.innerHTML =
      "<div class=bx><div class=t>" +
      o(t) +
      "</div>" +
      (e.input != null
        ? '<input class=dv inputmode=decimal autocomplete=off spellcheck=false value="' + o(e.input) + '">'
        : "") +
      "<div class=two><b data-a=dyes class=big>" +
      (e.yes || "YES") +
      "</b><b data-a=dno>CANCEL</b></div></div>"),
      (l.style.display = "flex"),
      (_C.$.ask = { cb: n, input: e.input != null, num: !!e.num }));
    const i = l.querySelector(".dv");
    i &&
      (i.addEventListener("keydown", (c) => {
        c.key === "Enter" && (c.preventDefault(), iw(!0));
      }),
      setTimeout(() => {
        try {
          (i.focus(), i.select());
        } catch {}
      }, 30));
  }

function iw(t) {
    const e = _C.$.ask;
    _C.$.ask = null;
    const n = _C.Ne && _C.Ne.querySelector(".dlg");
    let l = null;
    if (n) {
      const o = n.querySelector(".dv");
      (o && (l = o.value), (n.style.display = "none"), (n.innerHTML = ""));
    }
    !e || !t || !e.cb || e.cb(e.input ? l : !0);
  }

function Ln(t) {
    _C.$.msg = { t, at: performance.now() };
    const e = _C.Ne && _C.Ne.querySelector(".msg");
    e &&
      ((e.textContent = t),
      (e.style.display = "block"),
      clearTimeout(Ln.T),
      (Ln.T = setTimeout(() => {
        e.style.display = "none";
      }, 2300)));
  }

function su() {
    const t = Xl.getBoundingClientRect(),
      e = t.width / 288;
    return { r: t, s: e, vh: t.height / e };
  }

function oT(t) {
    const e = _C.su();
    return { x: (t.clientX - e.r.left) / e.s, y: (t.clientY - e.r.top) / e.s + _C.$.camY };
  }

function lT(t) {
    if (_C.$.sheet) return;
    Xl.setPointerCapture && Xl.setPointerCapture(t.pointerId);
    const e = oT(t),
      n = tT(e.x, e.y),
      l = _C.la(_C.$.doc),
      o = _C.$.doc;
    let i = !1;
    !n && o.waterH != null && Math.abs(e.y - (l - o.waterH)) < 8 && (i = !0);
    const c = n && _C.Ul(n.id);
    _C.$.drag = {
      sx: t.clientX,
      sy: t.clientY,
      p0: e,
      cam0: _C.$.camY,
      hit: n,
      water: i,
      moved: !1,
      o0: c ? { x: n.end === 2 ? c.x2 : c.x, y: n.end === 2 ? c.y2 : c.y } : null,
      w0: o.waterH,
    };
  }

function aT(t) {
    const e = _C.$.drag;
    if (!e) return;
    const n = t.clientX - e.sx,
      l = t.clientY - e.sy;
    if (!e.moved && Math.hypot(n, l) < 7) return;
    e.moved || ((e.moved = !0), (e.hit || e.water) && _C.lu());
    const o = _C.su();
    if (e.hit) {
      const i = _C.Ul(e.hit.id);
      if (!i) return;
      const c = e.o0.x + n / o.s,
        s = e.o0.y + l / o.s;
      (e.hit.end === 2 ? ((i.x2 = _C.at(_C.rs(c), 0, 288)), (i.y2 = _C.at(_C.rs(s), _C.kl + 10, _C.la(_C.$.doc)))) : _C.lw(i.id, c, s),
        (_C.$.sel = i.id),
        r0());
    } else if (e.water) {
      const i = _C.la(_C.$.doc);
      ((_C.$.doc.waterH = _C.at(_C.rs(e.w0 - l / o.s), 10, i - _C.kl - 20)), r0());
    } else ((_C.$.camY = e.cam0 - l / o.s), r0());
  }

function iT(t) {
    const e = _C.$.drag;
    if (((_C.$.drag = null), !!e)) {
      if (e.moved) {
        (e.hit || e.water) && (_C.Aa(), _C.fn());
        return;
      }
      if (e.hit) {
        ((_C.$.sel = e.hit.id), _C.fn());
        return;
      }
      if (_C.$.sel) {
        ((_C.$.sel = null), _C.fn());
        return;
      }
      if (_C.$.tool) {
        _C.ew(_C.$.tool, e.p0.x, e.p0.y);
        return;
      }
      Ln("PICK A PIECE BELOW, THEN TAP TO PLACE");
    }
  }

function Hd(t, e) {
    const n = e < 0.01 ? 3 : e < 0.1 ? 2 : e < 1 ? (String(e).split(".")[1] || "").length : 0;
    return (+t)
      .toFixed(Math.min(n, 3))
      .replace(/\.0+$/, "")
      .replace(/(\.\d*?)0+$/, "$1");
  }

function fs(t, e, n, l, o) {
    return `<div class=r><span>${String(t).replace(/\bDEBT\b/i, (i) => "<span class=debtw>" + i + "</span>")}</span><b data-a=${o}dec data-f="${e}">\u2212</b><i data-a=${o}type data-f="${e}">${Hd(n, l)}</i><b data-a=${o}inc data-f="${e}">+</b></div>`;
  }

function fn() {
    if (!_C.Ne) return;
    const t = _C.$.doc,
      e = _C.Ne.querySelector(".lb");
    let n = "";
    const l = _C.$.sel && _C.Ul(_C.$.sel);
    if (l) {
      const i = _C.Ma[l._t];
      n += `<div class=h><span>${i.n}${l._t === "vessel" ? " " + l.v.toUpperCase() : ""}</span><span style="display:flex;gap:4px"><b data-a=dup>COPY</b><b data-a=del class=warn>DELETE</b><b data-a=done class=big>DONE</b></span></div>`;
      for (const c of i.f) {
        const s = c[0] === "hits" && (l._t === "cup" || l._t === "bowl") && l.hits == null ? 3 : l[c[0]];
        c[2] === "b"
          ? (n += `<div class=r><span>${c[1]}</span><b data-a=tog data-f="${c[0]}" class="${s ? "on" : "off"}">${s ? "ON" : "OFF"}</b></div>`)
          : Array.isArray(c[2])
            ? (n += `<div class=r><span>${c[1]}</span><span class=seg style="flex:0 0 auto">${c[2].map((f) => `<b data-a=enum data-f="${c[0]}" data-v="${f}" class="${String(s) === String(f) ? "big" : ""}">${String(f).toUpperCase()}</b>`).join("")}</span></div>`)
            : (n += fs(c[1], c[0], s ?? c[2], c[4], ""));
      }
      if (i.mv) {
        const c = i.mv === "obj" || i.mv === "objreq",
          s = i.mv === "cup" ? "move" : "mv",
          f = l[s],
          u = c ? (i.mv === "objreq" ? ["x", "y"] : ["off", "x", "y"]) : ["off", "on"],
          d = f ? (c ? f.ax : "on") : "off";
        ((n += `<div class=r><span>MOVE${i.mv === "pane" ? " UP/DOWN" : ""}</span><span class=seg style="flex:0 0 auto">${u.map((h) => `<b data-a=mv data-v="${h}" class="${d === h ? "big" : ""}">${h.toUpperCase()}</b>`).join("")}</span></div>`),
          f &&
            ((n += fs("RANGE", s + ".A", f.A, 2, "")),
            (n += fs("PERIOD S", s + ".P", f.P, 0.1, "")),
            (n += fs("PHASE", s + ".ph", f.ph, 0.1, ""))));
      }
    } else
      n += `<div class=tabs>${_C.Jy.map((i, c) => `<b data-a=cat data-v=${c} class="${_C.$.cat === c ? "big" : ""}">${i[0]}</b>`).join("")}</div><div class=chips><b data-a=tool data-v="" class="${_C.$.tool ? "" : "big"}">\u270B SELECT</b>${_C.Jy[_C.$.cat][1].map((i) => `<b data-a=tool data-v="${i[0]}" class="${_C.$.tool === i[0] ? "big" : ""}">${i[1]}</b>`).join("")}</div>`;
    ((e.innerHTML = n), (e.style.display = _C.$.sheet ? "none" : "block"));
    const o = _C.Ne.querySelector(".sh");
    if (_C.$.sheet === "lvl") {
      let i = `<div class=h><span>LEVEL SETTINGS</span><b data-a=shut class=big>\u2715</b></div><div class=r><span>NAME</span><i data-a=rename>${(t.name || "").toUpperCase()}</i></div>`;
      const c = (s, f, u) =>
        `<div class=r><span>${f}</span><b data-a=ltog data-f=${s} class="${u ? "on" : "off"}">${u ? "ON" : "OFF"}</b></div>`;
      for (const s of iu.slice(0, 6)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      if (
        ((i += `<div class=f>${Hd(t.len, 0.25)} SCREENS LONG. FLOOR AT Y ${Hd(_C.la(t), 1)}.</div>`),
        (i += "<div class=h><span>WATER</span></div>" + c("water", "WATER", t.waterH != null)),
        t.waterH != null &&
          ((i += fs("WATER HEIGHT", "waterH", t.waterH, 2, "l")),
          (i += fs("WATER DRAG", "res", t.res, 0.05, "l")),
          (i += "<div class=f>YOU CAN ALSO DRAG THE BLUE WATER LINE.</div>")),
        (i += "<div class=h><span>WIND</span></div>" + c("wind", "GUSTS", !!t.wind)),
        t.wind)
      )
        for (const s of iu.slice(8, 11)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      if (((i += c("wzone", "WIND ZONE", !!t.wzone)), t.wzone))
        for (const s of iu.slice(11)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      ((i += `<div class=h><span>EDITOR</span></div><div class=r><span>GRID SNAP</span><span class=seg style="flex:0 0 auto">${[0, 4, 8, 16].map((s) => `<b data-a=grid data-v=${s} class="${(t.grid | 0) === s ? "big" : ""}">${s || "OFF"}</b>`).join("")}</span></div>`),
        (i += "<div class=two><b data-a=newlvl class=warn>NEW BLANK LEVEL</b></div>"),
        (o.innerHTML = "<div class=box>" + i + "</div>"),
        (o.style.display = "flex"));
    } else if (_C.$.sheet === "file") {
      const i = _C.Fi();
      let c = `<div class=h><span>EXPORT / IMPORT</span><b data-a=shut class=big>\u2715</b></div>
<div class=f>COPY THIS CODE AND PASTE IT TO ME. TO LOAD A CODE, PASTE IT IN THE BOX AND TAP IMPORT.</div><textarea spellcheck=false>${_C.Pf().replace(/</g, "&lt;")}</textarea>
<div class=two><b data-a=copy class=big>COPY</b><b data-a=imp>IMPORT</b><b data-a=paste>PASTE</b></div>
<div class=two><b data-a=expall class=big>EXPORT ALL</b><b data-a=impfile>IMPORT FILE</b></div>
<input type=file accept=".txt,text/plain,text/*" class=levfile style="display:none">
<div class=h><span>SAVED LEVELS</span></div>
<div class=r><input class=dname maxlength=24 value="${(t.name || "MY LEVEL").replace(/"/g, "&quot;")}" style="flex:1;min-width:0;background:#141820;color:#f6d678;border:1px solid #ecbe5a;padding:6px 8px;font:bold 16px Silkscreen,monospace;text-transform:uppercase"><b data-a=saveas class=big>SAVE</b></div>`;
      const s = Object.keys(i).sort();
      s.length || (c += "<div class=f>NO SAVED LEVELS YET. SAVE ONE, THEN EXPORT ALL TO DOWNLOAD A .TXT FILE.</div>");
      for (const f of s)
        c += `<div class=r><span>${f.replace(/</g, "")}</span><b data-a=dload data-v="${encodeURIComponent(f)}">LOAD</b><b data-a=ddel data-v="${encodeURIComponent(f)}" class=warn>DEL</b></div>`;
      ((o.innerHTML = "<div class=box>" + c + "</div>"), (o.style.display = "flex"), pT());
    } else ((o.style.display = "none"), (o.innerHTML = ""));
    r0();
  }

async function rT() {
    const t = _C.Ne.querySelector("textarea"),
      e = t ? t.value : _C.Pf();
    let n = !1;
    try {
      navigator.clipboard && navigator.clipboard.writeText && (await navigator.clipboard.writeText(e), (n = !0));
    } catch {}
    if (!n && t)
      try {
        (t.focus(), t.select(), t.setSelectionRange(0, e.length), (n = document.execCommand("copy")));
      } catch {}
    return (Ln(n ? "COPIED" : "SELECT THE CODE AND COPY IT"), (_C.$.lastCopy = n), n);
  }

function t5(t) {
    try {
      const e = _C.is(t);
      return (_C.lu(), (_C.$.doc = e), (_C.$.sel = null), (_C.$.camY = 0), _C.Aa(!0), (_C.$.sheet = null), _C.fn(), Ln("LEVEL LOADED"), !0);
    } catch {
      return (Ln("CAN'T READ THAT CODE"), !1);
    }
  }

function sT(t) {
    const e = t.target.closest("[data-a]");
    if (!e || !_C.Ne.contains(e)) return;
    const n = e.dataset.a,
      l = e.dataset.f,
      o = e.dataset.v,
      i = _C.$.sel && _C.Ul(_C.$.sel),
      c = _C.$.doc;
    if (n === "dyes" || n === "dno") {
      iw(n === "dyes");
      return;
    }
    if (!_C.$.ask) {
      if (n === "x") {
        _C.sc();
        return;
      }
      if (n === "undo") {
        _C.Z4();
        return;
      }
      if (n === "play") {
        _C.hw();
        return;
      }
      if (n === "lvl" || n === "file") {
        ((_C.$.sheet = _C.$.sheet === n ? null : n), _C.fn());
        return;
      }
      if (n === "shut") {
        ((_C.$.sheet = null), _C.fn());
        return;
      }
      if (n === "up" || n === "dn") {
        ((_C.$.camY += (n === "up" ? -1 : 1) * _C.su().vh * 0.6), r0());
        return;
      }
      if (n === "cat") {
        ((_C.$.cat = +o), _C.fn());
        return;
      }
      if (n === "tool") {
        ((_C.$.tool = o || null), _C.fn(), o && Ln("TAP THE GRID TO PLACE " + _C.Od[o].n));
        return;
      }
      if (n === "done") {
        ((_C.$.sel = null), _C.fn());
        return;
      }
      if (n === "del") {
        _C.nw();
        return;
      }
      if (n === "dup") {
        _C.ow();
        return;
      }
      if (i && n === "tog") {
        _C.au(i.id, l, !i[l]);
        return;
      }
      if (i && n === "enum") {
        const s = _C.Ma[i._t].f.find((f) => f[0] === l)[2].find((f) => String(f) === o);
        _C.au(i.id, l, s);
        return;
      }
      if (i && n === "mv") {
        const s = _C.Ma[i._t],
          f = s.mv === "cup" ? "move" : "mv";
        (_C.ic(() => {
          o === "off"
            ? delete i[f]
            : s.mv === "obj" || s.mv === "objreq"
              ? (i[f] = { ..._C.DA(), ...(i[f] || {}), ax: o })
              : (i[f] = i[f] || { A: s.mv === "pane" ? 12 : 30, P: 5, ph: 0 });
        }),
          _C.fn());
        return;
      }
      if (i && (n === "dec" || n === "inc")) {
        QA(i.id, l, n === "inc" ? 1 : -1);
        return;
      }
      if (i && n === "type") {
        const s = l === "hits" && (i._t === "cup" || i._t === "bowl") && i.hits == null ? 3 : _C.ss(i, l),
          f = i.id;
        Cf("NEW VALUE", { input: s, yes: "OK" }, (u) => {
          if (u != null && u.trim() !== "" && isFinite(+u)) {
            const el = _C.Ul(f),
              d = aw(el, l);
            _C.au(
              f,
              l,
              l === "hits" && (el._t === "cup" || el._t === "bowl") ? Math.max(1, Math.round(+u)) : _C.at(+u, d[2], d[3]),
            );
          }
        });
        return;
      }
      if (n === "ldec" || n === "linc") {
        qA(l, n === "linc" ? 1 : -1);
        return;
      }
      if (n === "ltype") {
        Cf("NEW VALUE", { input: _C.ss(c, l), yes: "OK" }, (s) => {
          s != null && s.trim() !== "" && isFinite(+s) && _C.Of(l, +s);
        });
        return;
      }
      if (n === "rename") {
        Cf("LEVEL NAME", { input: c.name, yes: "OK" }, (s) => {
          s != null && s.trim() && _C.Of("name", s.trim().slice(0, 24));
        });
        return;
      }
      if (n === "ltog") {
        (_C.ic(() => {
          if (l === "water") c.waterH = c.waterH == null ? Math.min(120, _C.la(c) - _C.kl - 40) : null;
          else if (l === "wind") c.wind = c.wind ? null : { k: 1, P: 7, gust: 2.5 };
          else if (l === "wzone") {
            const s = _C.la(c);
            c.wzone = c.wzone ? null : { top: Math.round(s - 260), bot: Math.round(s - 52), gust: 2, pause: 1.3, k: 3 };
          }
        }),
          _C.fn());
        return;
      }
      if (n === "grid") {
        _C.Of("grid", +o);
        return;
      }
      if (n === "newlvl") {
        Cf("START A NEW BLANK LEVEL? YOUR CURRENT ONE STAYS IN UNDO.", {}, _C.rw);
        return;
      }
      if (n === "copy") {
        rT();
        return;
      }
      if (n === "imp") {
        const s = _C.Ne.querySelector("textarea");
        _C.e5(s ? s.value : "");
        return;
      }
      if (n === "paste") {
        (async () => {
          try {
            const s = await navigator.clipboard.readText(),
              f = _C.Ne.querySelector("textarea");
            ((f.value = s), Ln("PASTED. TAP IMPORT"));
          } catch {
            Ln("LONG-PRESS THE BOX TO PASTE");
          }
        })();
        return;
      }
      if (n === "expall") {
        _C.uw();
        return;
      }
      if (n === "impfile") {
        const s = _C.Ne.querySelector(".levfile");
        s && s.click();
        return;
      }
      if (n === "saveas") {
        const s = _C.Ne && _C.Ne.querySelector(".dname"),
          f = ((s && s.value) || c.name || "MY LEVEL").trim();
        if (!f) {
          Ln("NAME THE DRAFT");
          return;
        }
        _C.cw(f);
        return;
      }
      if (n === "dload") {
        const s = decodeURIComponent(o);
        _C.fw(s);
        return;
      }
      if (n === "ddel") {
        cT(decodeURIComponent(o));
        return;
      }
    }
  }

function rw() {
    return (
      _C.lu(),
      (_C.$.doc = _C.Fd(_C.Cd())),
      (_C.$.doc.els = []),
      (_C.$.sel = null),
      (_C.$.tool = null),
      (_C.$.camY = 0),
      _C.Aa(!0),
      (_C.$.sheet = null),
      _C.fn(),
      Ln("NEW BLANK LEVEL"),
      !0
    );
  }

function sw(t) {
    const e = _C.Fi();
    return t in e ? (delete e[t], _C.Dd(e), Ln("DELETED " + t), _C.fn(), !0) : (Ln("NO DRAFT " + t), !1);
  }

function cT(t) {
    Cf("DELETE " + t + "?", {}, () => _C.sw(t));
  }

function cw(t) {
    if (
      ((t = String(t || "")
        .trim()
        .toUpperCase()
        .slice(0, 24)),
      !t)
    ) {
      Ln("NAME THE DRAFT");
      return;
    }
    if (_C.Fi()[t] != null) {
      Cf("OVERWRITE " + t + "?", {}, () => _C.Bd(t));
      return;
    }
    _C.Bd(t);
  }

function Bd(t) {
    if (
      ((t = String(t || "")
        .trim()
        .toUpperCase()
        .slice(0, 24)),
      !t)
    )
      return (Ln("NAME THE DRAFT"), null);
    const e = _C.Pf();
    try {
      const n = _C.Fi();
      if (((n[t] = e), _C.Dd(n), !_C.Fi()[t])) return (Ln("SAVE FAILED"), null);
    } catch {
      return (Ln("SAVE FAILED"), null);
    }
    return (Ln("SAVED " + t), typeof _C.fn == "function" && _C.fn(), t);
  }

function fw(t) {
    t = String(t || "")
      .trim()
      .toUpperCase();
    const e = _C.Fi();
    return e[t] ? _C.t5(e[t]) : (Ln("NO DRAFT " + t), !1);
  }

function kR() {
    return ((_C.$.doc = null), _C.rc());
  }

function fT() {
    const t = new Date(),
      e = (n) => String(n).padStart(2, "0");
    return t.getFullYear() + e(t.getMonth() + 1) + e(t.getDate());
  }

function uT() {
    const t = _C.Fi(),
      e = Object.keys(t).sort(),
      n = e.map((l) => String(t[l] || "").trim()).filter(Boolean);
    return {
      filename: "ydtb-levels-" + fT() + ".txt",
      text:
        n.join(`
`) +
        (n.length
          ? `
`
          : ""),
      n: n.length,
      names: e,
    };
  }

function dT(t, e) {
    const n = new Blob([e], { type: "text/plain" }),
      l = URL.createObjectURL(n),
      o = document.createElement("a");
    return (
      (o.href = l),
      (o.download = t),
      (o.rel = "noopener"),
      (o.style.display = "none"),
      document.body.appendChild(o),
      o.click(),
      setTimeout(() => {
        try {
          URL.revokeObjectURL(l);
        } catch {}
        try {
          o.remove();
        } catch {}
      }, 2e3),
      { filename: t, bytes: n.size, url: !0 }
    );
  }

function uw(t) {
    t = t === !1 ? { download: !1 } : t || {};
    const e = uT();
    return e.n
      ? (t.download !== !1 && (dT(e.filename, e.text), Ln("EXPORTED " + e.n + " LEVEL" + (e.n === 1 ? "" : "S"))),
        (_C.$.lastExport = e),
        e)
      : (Ln("NO SAVED LEVELS"), e);
  }

function dw(t) {
    t = String(t || "").replace(/^\uFEFF/, "");
    const e = [],
      n = /YDTB1:\s*\{/g;
    let l,
      o = [];
    for (; (l = n.exec(t));) o.push(l.index);
    if (!o.length) {
      const i = t.trim();
      if (i)
        try {
          (_C.is(i), e.push(i));
        } catch {}
      return e;
    }
    for (let i = 0; i < o.length; i++) {
      const c = t.slice(o[i], i + 1 < o.length ? o[i + 1] : t.length).trim();
      try {
        (_C.is(c), e.push(c));
      } catch {}
    }
    return e;
  }

function hT(t, e) {
    if (
      ((t =
        String(t || "MY LEVEL")
          .trim()
          .toUpperCase()
          .slice(0, 24) || "MY LEVEL"),
      !e[t])
    )
      return t;
    for (let n = 2; n < 1e3; n++) {
      const l = " " + n,
        o = t.slice(0, Math.max(1, 24 - l.length)) + l;
      if (!e[o]) return o;
    }
    return t.slice(0, 20) + " X";
  }

function e5(t, e) {
    e = e || {};
    const n = _C.dw(t);
    if (!n.length) return (Ln("CAN'T READ THAT CODE"), { ok: !1, n: 0, names: [] });
    const l = _C.Fi(),
      o = Object.assign({}, l),
      i = [];
    for (const c of n)
      try {
        const s = _C.is(c),
          f = hT(s.name, o),
          u = c.indexOf(_C.eu) === 0 ? c : _C.Pf(s);
        ((l[f] = u), (o[f] = 1), i.push(f));
      } catch {}
    try {
      _C.Dd(l);
    } catch {
      return (Ln("SAVE FAILED"), { ok: !1, n: 0, names: [] });
    }
    return (
      n.length === 1 && e.load !== !1
        ? _C.t5(n[0])
        : (Ln("IMPORTED " + i.length + " LEVEL" + (i.length === 1 ? "" : "S")), typeof _C.fn == "function" && _C.fn()),
      { ok: i.length > 0, n: i.length, names: i }
    );
  }

function pT() {
    const t = _C.Ne && _C.Ne.querySelector(".levfile");
    !t ||
      t._bound ||
      ((t._bound = !0),
      t.addEventListener("change", () => {
        const e = t.files && t.files[0];
        if (((t.value = ""), !e)) return;
        const n = new FileReader();
        ((n.onload = () => _C.e5(String(n.result || ""))),
          (n.onerror = () => Ln("CAN'T READ THAT FILE")),
          n.readAsText(e));
      }));
  }

function yT() {
    return (_C.Dd({}), typeof _C.fn == "function" && _C.fn(), {});
  }

function r0() {
    if (!_C.$.open || !Xl) return;
    const t = _C.su(),
      e = Math.min(3, window.devicePixelRatio || 1),
      n = Math.max(1, Math.round(t.r.width * e)),
      l = Math.max(1, Math.round(t.r.height * e));
    (Xl.width !== n || Xl.height !== l) && ((Xl.width = n), (Xl.height = l));
    const o = Xl.getContext("2d"),
      i = _C.$.doc,
      c = _C.la(i),
      s = t.s * e,
      f = t.vh;
    _C.$.camY = _C.at(_C.$.camY, 0, Math.max(0, c + 40 - f));
    const u = _C.$.camY;
    if (
      (o.setTransform(1, 0, 0, 1, 0, 0),
      (o.fillStyle = "#0a0c12"),
      o.fillRect(0, 0, n, l),
      o.setTransform(s, 0, 0, s, 0, -u * s),
      (o.fillStyle = "#111826"),
      o.fillRect(0, 0, 288, c),
      (o.fillStyle = "#1b1510"),
      o.fillRect(0, c, 288, 60),
      i.waterH != null)
    ) {
      const b = c - i.waterH;
      ((o.fillStyle = "rgba(40,110,200,0.28)"),
        o.fillRect(0, b, 288, i.waterH),
        (o.fillStyle = "rgba(120,190,255,0.9)"),
        o.fillRect(0, b - 0.75, 288, 1.5),
        (o.fillStyle = "rgba(120,190,255,0.95)"),
        o.fillRect(4, b - 4, 22, 8));
    }
    i.wzone &&
      ((o.fillStyle = "rgba(200,220,255,0.07)"),
      o.fillRect(0, i.wzone.top, 288, i.wzone.bot - i.wzone.top),
      (o.strokeStyle = "rgba(200,220,255,0.4)"),
      o.setLineDash([4, 4]),
      (o.lineWidth = 0.75),
      o.strokeRect(0.5, i.wzone.top, 287, i.wzone.bot - i.wzone.top),
      o.setLineDash([]));
    const d = +i.grid || 8,
      h = Math.floor(u / d) * d;
    o.lineWidth = 0.5;
    for (let b = 0; b <= 288; b += d)
      ((o.strokeStyle = b % (d * 4) === 0 ? "rgba(236,190,90,0.16)" : "rgba(255,255,255,0.05)"),
        o.beginPath(),
        o.moveTo(b, u),
        o.lineTo(b, u + f),
        o.stroke());
    for (let b = h; b <= u + f; b += d)
      ((o.strokeStyle = b % (d * 4) === 0 ? "rgba(236,190,90,0.16)" : "rgba(255,255,255,0.05)"),
        o.beginPath(),
        o.moveTo(0, b),
        o.lineTo(288, b),
        o.stroke());
    ((o.font = "bold 8px Silkscreen,monospace"), (o.textAlign = "left"), (o.textBaseline = "middle"));
    for (let b = 1; _C.kl + _C.Pd * (b - 1) < c + 1; b++) {
      const m = b === 1 ? 0 : _C.kl + _C.Pd * (b - 1);
      (b > 1 && ((o.fillStyle = "rgba(236,190,90,0.5)"), o.fillRect(0, m, 288, 0.75)),
        (o.fillStyle = "rgba(236,190,90,0.75)"),
        o.fillText("SCREEN " + b, 4, b === 1 ? m + 26 : m + 7));
    }
    ((o.fillStyle = "rgba(255,255,255,0.35)"),
      o.fillRect(0, _C.kl, 288, 0.75),
      o.fillText("HAND", 4, _C.kl - 5),
      (o.fillStyle = "rgb(150,110,70)"),
      o.fillRect(0, c, 288, 2),
      (o.fillStyle = "rgba(236,190,90,0.85)"),
      o.fillText("FLOOR", 4, c + 9),
      (o.textAlign = "center"));
    const y = [...i.els].sort((b, m) => (m._t === "pane") - (b._t === "pane"));
    for (const b of y) {
      const m = _C.Ma[b._t] || _C.Ma.raw,
        k = _C.V4[m.c] || _C.V4.r,
        v = b.id === _C.$.sel,
        A = _C.ru(b, i);
      b._t === "magnet" &&
        ((o.strokeStyle = "rgba(255,150,130,0.35)"),
        o.setLineDash([3, 3]),
        o.beginPath(),
        o.arc(b.x, b.y, b.R, 0, 6.283),
        o.stroke(),
        o.setLineDash([]));
      const T = b.mv || b.move;
      if (T && T.A > 0) {
        ((o.strokeStyle = "rgba(255,255,255,0.4)"), o.setLineDash([3, 2]), (o.lineWidth = 0.75), o.beginPath());
        let I = "y";
        if (b._t === "pane") (o.moveTo(282, b.y - T.A), o.lineTo(282, b.y + T.A));
        else if (b.move || T.ax !== "y") {
          const D = A[0][2];
          (o.moveTo(b.x - T.A, D), o.lineTo(b.x + T.A, D), (I = "x"));
        } else (o.moveTo(b.x, b.y - T.A), o.lineTo(b.x, b.y + T.A));
        (o.stroke(),
          o.setLineDash([]),
          o.save(),
          o.setLineDash([2, 2]),
          (o.lineWidth = 0.85),
          (o.strokeStyle = "rgba(255,255,255,0.5)"),
          (o.fillStyle = "rgba(255,255,255,0.08)"));
        for (const D of [-1, 1]) {
          const W = I === "x" ? D * T.A : 0,
            z = I === "y" ? D * T.A : 0;
          for (const q of A)
            (o.save(),
              o.translate(q[1] + W, q[2] + z),
              q[5] && o.rotate(q[5]),
              q[0] === "c"
                ? (o.beginPath(), o.arc(0, 0, q[3], 0, 6.283), o.fill(), o.stroke())
                : (o.fillRect(-q[3] / 2, -q[4] / 2, q[3], q[4]), o.strokeRect(-q[3] / 2, -q[4] / 2, q[3], q[4])),
              o.restore());
        }
        (o.restore(), o.setLineDash([]));
      }
      (b._t === "portal" &&
        ((o.strokeStyle = k[1]),
        o.setLineDash([2, 3]),
        o.beginPath(),
        o.moveTo(b.x, b.y),
        o.lineTo(b.x2, b.y2),
        o.stroke(),
        o.setLineDash([])),
        b._t === "pendulum" &&
          ((o.strokeStyle = k[1]),
          (o.lineWidth = 1),
          o.beginPath(),
          o.moveTo(b.x, b.y),
          o.lineTo(b.x, b.y + b.L),
          o.stroke(),
          (o.fillStyle = k[1]),
          o.beginPath(),
          o.arc(b.x, b.y + b.L, 10, 0, 6.283),
          o.fill()));
      for (const I of A)
        (o.save(),
          o.translate(I[1], I[2]),
          I[5] && o.rotate(I[5]),
          (o.fillStyle = k[0]),
          (o.strokeStyle = v ? "rgb(255,236,150)" : k[1]),
          (o.lineWidth = v ? 1.6 : 0.8),
          I[0] === "c"
            ? (o.beginPath(), o.arc(0, 0, I[3], 0, 6.283), o.fill(), o.stroke())
            : (o.fillRect(-I[3] / 2, -I[4] / 2, I[3], I[4]), o.strokeRect(-I[3] / 2, -I[4] / 2, I[3], I[4])),
          b._t === "pane" &&
            b.metal &&
            ((o.fillStyle = "rgba(180,180,190,0.5)"), o.fillRect(-I[3] / 2, -I[4] / 2, I[3], I[4])),
          o.restore());
      const C = eT(b),
        H = A[0];
      if (C) {
        const I = (b._t === "pane", H[2]);
        o.fillStyle = "rgba(0,0,0,0.6)";
        const D = o.measureText(C).width + 4,
          W = b._t === "pane" ? 144 : H[1];
        (o.fillRect(W - D / 2, I - 4.5, D, 9),
          (o.fillStyle = v ? "rgb(255,240,170)" : "#fff"),
          o.fillText(C, W, I + 0.5));
      }
      if (v) {
        ((o.strokeStyle = "rgba(255,236,150,0.9)"), o.setLineDash([3, 2]), (o.lineWidth = 1));
        for (const I of A) {
          const D = I[0] === "c" ? I[3] : Math.max(I[3], I[4]) / 2;
          I[0] === "c" || !I[5]
            ? o.strokeRect(
                I[1] - (I[0] === "c" ? D : I[3] / 2) - 3,
                I[2] - (I[0] === "c" ? D : I[4] / 2) - 3,
                (I[0] === "c" ? 2 * D : I[3]) + 6,
                (I[0] === "c" ? 2 * D : I[4]) + 6,
              )
            : (o.beginPath(), o.arc(I[1], I[2], D + 3, 0, 6.283), o.stroke());
        }
        o.setLineDash([]);
      }
    }
    (o.setTransform(1, 0, 0, 1, 0, 0),
      (o.font = `bold ${Math.round(8 * e)}px Silkscreen,monospace`),
      (o.textAlign = "left"),
      (o.textBaseline = "top"),
      (o.fillStyle = "rgba(0,0,0,0.6)"));
    const x = (i.name || "").toUpperCase() + "  " + Hd(i.len, 0.25) + " SCREENS",
      g = o.measureText(x).width;
    (o.fillRect(4 * e, 4 * e, g + 8 * e, 16 * e), (o.fillStyle = _C.tt), o.fillText(x, 8 * e, 7 * e));
  }

_C.Ff = null;

function rc() {
    (_C.Ff == null && (_C.Ff = _C.currentScreen),
      nT(),
      (_C.K = null),
      typeof _C.ue == "function" && _C.vl && _C.ue(),
      (_C.currentScreen = "main"),
      _C.$.doc || ((_C.$.doc = _C.JA()), (_C.$.camY = 60)),
      (_C.$.open = !0),
      (_C.Ne.style.display = "flex"),
      (cs.style.display = "none"),
      _C.fn(),
      (_C.R.menu = _C.R.menu || []).push("level designer"));
  }

function sc() {
    (_C.Aa(!0), (_C.$.open = !1), (_C.$.sheet = null), _C.Ne && (_C.Ne.style.display = "none"));
    const t = _C.Ff || "main";
    ((_C.Ff = null), (_C.currentScreen = t === "pc" ? "pc" : "main"), (_C.K = null), _C.currentScreen === "pc" && typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
  }

function hw() {
    _C.Aa(!0);
    const t = _C.Rf(_C.$.doc);
    return (
      (_C.jy = { run: _C.buildSaveSnapshot(), packBank: _C.ht, runHold: _C.b0, homePaused: _C.Oa }),
      (_C.kr = t),
      (_C.Ed = +_C.$.doc.bank > 0 ? +_C.$.doc.bank : 2e3),
      (_C.Se = !0),
      (_C.Ue = !1),
      (_C.te = null),
      (_C.Xe = null),
      (_C.K = null),
      (_C.gn = null),
      _C.Kl(),
      (_C.runBank = _C.Ed),
      (_C.$.open = !1),
      (_C.Ne.style.display = "none"),
      (cs.style.display = "block"),
      _C.startLevel(_C.at((_C.$.doc.lv | 0) - 1, 0, _C.dn - 1)),
      (_C.kn = { txt: "PLAY TEST", f: _C.simFrame, t: performance.now() }),
      (_C.R.menu = _C.R.menu || []).push("designer play test"),
      t
    );
  }

function n5() {
    if (_C.v123L20Idx >= 0) {
      return _C.v123L20Exit();
    }
    if (!_C.kr) return !1;
    ((_C.kr = null), typeof _C.ue == "function" && _C.vl && _C.ue());
    const t = _C.jy;
    ((_C.jy = null),
      (_C.Se = !1),
      (_C.K = null),
      (_C.gn = null),
      _C.Kl(),
      t && (_C.B5(t.run), (_C.ht = t.packBank), _C.scheduleEconomySave(), (_C.b0 = t.runHold), (_C.Oa = t.homePaused)));
    try {
      ((_C.B = _C.getLevelConfig(_C.levelIndex, !1)), _C.rebuildLevelPhysics());
    } catch {}
    return ((cs.style.display = "none"), (_C.currentScreen = "main"), (_C.$.open = !0), (_C.Ne.style.display = "flex"), _C.fn(), !0);
  }

function pw() {
    ((_C.K = null), (_C.gn = null), _C.Kl(), (_C.runBank = _C.Ed), _C.startLevel(_C.levelIndex), (_C.kn = { txt: "PLAY TEST", f: _C.simFrame, t: performance.now() }));
  }

function s0() {
    (_C.currentScreen || (_C.currentScreen = "main"),
      (_C.K = { kind: "devmenu", f: _C.simFrame }),
      typeof _C.renderMenuFrame == "function" && _C.currentScreen && _C.renderMenuFrame(),
      typeof _C.drawModalDialog == "function" && _C.K && _C.drawModalDialog(),
      (_C.R.menu = _C.R.menu || []).push("dev menu"));
  }

function $o(t) {
    ((_C.Se = !0),
      (_C.Ue = !1),
      (_C.Xe = null),
      (_C.te = ((t % _C.Hn.length) + _C.Hn.length) % _C.Hn.length),
      _C.Kl(),
      (_C.K = null),
      _C.startLevel(_C.Hn[_C.te].lvl),
      (_C.kn = { txt: "TEST " + (_C.te + 1) + "/" + _C.Hn.length + ": " + _C.Hn[_C.te].name, f: _C.simFrame, t: performance.now() }));
  }

function Ii(t) {
    const e = _C.Er();
    ((_C.Se = !0),
      (_C.Ue = !1),
      (_C.te = null),
      (_C.Xe = ((t % e.length) + e.length) % e.length),
      _C.Kl(),
      (_C.K = null),
      _C.startLevel(e[_C.Xe].lvl),
      (_C.kn = { txt: "BOSS " + (_C.Xe + 1) + "/" + e.length + ": " + e[_C.Xe].name, f: _C.simFrame, t: performance.now() }));
  }

function c0(t, e) {
    _C.Se &&
      ((t === "map" || t === "reseed" || t === "go") && _C.Kl(),
      t === "map"
        ? ((_C.Ue = !0), (_C.te = null), (_C.Xe = null), _C.Gf++, _C.startLevel(9))
        : t === "reseed"
          ? (_C.Ue && _C.Gf++, _C.startLevel(_C.levelIndex))
          : t === "go"
            ? ((_C.Ue = !1), (_C.te = null), (_C.Xe = null), _C.startLevel(_C.at((e | 0) - 1, 0, _C.dn - 1)))
            : t === "play"
              ? (_C.Kl(), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), _C.startLevel(0))
              : t === "req"
                ? _C.$o(0)
                : t === "rnext"
                  ? _C.$o((_C.te || 0) + 1)
                  : t === "rprev"
                    ? _C.$o((_C.te || 0) - 1)
                    : t === "boss"
                      ? _C.Ii(0)
                      : t === "bossnext"
                        ? _C.Ii((_C.Xe || 0) + 1)
                        : t === "bossprev"
                          ? _C.Ii((_C.Xe || 0) - 1)
                          : t === "next"
                            ? _C.Ue
                              ? (_C.Kl(), (_C.Ue = !1), _C.startLevel(0))
                              : _C.Xe != null
                                ? _C.Ii(_C.Xe + 1)
                                : _C.te != null
                                  ? _C.$o(_C.te + 1)
                                  : _C.payLevelDebt(!0)
                            : t === "cash"
                              ? (_C.runBank += 1e3)
                              : t === "balls"
                                ? ((_C.ballsLeft += 10), _C.dropState !== "aim" && ((_C.dropState = "aim"), (_C.gn = null), _C._r()))
                                : t === "items"
                                  ? (_C.Me.push("heavy", "feather", "grenade", "acid"),
                                    _C.dropState !== "aim" && ((_C.dropState = "aim"), (_C.gn = null), _C._r()))
                                  : t === "exit" && (location.href = location.pathname));
  }
})();
