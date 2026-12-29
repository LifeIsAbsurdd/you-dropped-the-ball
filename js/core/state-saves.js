// Matter.js bindings, game constants, seeded RNG (createSeededRng), campaign level configs & boss-arena defs
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.createSeededRng = createSeededRng;
  function createSeededRng(t) {
    return function () {
      ((t |= 0), (t = (t + 1831565813) | 0));
      let e = Math.imul(t ^ (t >>> 15), 1 | t);
      return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
    };
  }

  _C.Lf = Lf;
  _C.du = du;
  _C.a5 = a5;
  _C.i5 = i5;
  _C.r5 = r5;
  _C.s5 = s5;
  _C.Ra = Ra;
  _C.p0 = p0;
  _C.pc = pc;
  _C.mo = mo;
  _C.Aw = Aw;
  _C.Yd = Yd;
  _C.bs = bs;
  _C.yc = yc;
  _C.d5 = d5;
  _C.Er = Er;
  _C.Ew = Ew;
  _C.Vd = Vd;
  _C.Pw = Pw;
  _C.g5 = g5;
  _C.Cw = Cw;
  _C.Bi = Bi;
  _C.Nf = Nf;
  _C.Fw = Fw;
  _C.gc = gc;
  _C.xu = xu;
  _C.sa = sa;
  _C.Iw = Iw;

const { Engine: cu, Bodies: on, Body: ot, Composite: jt, Events: uc, Vertices: dc, Query: hc } = Matter;
_C.cu = cu;
_C.on = on;
_C.ot = ot;
_C.jt = jt;
_C.uc = uc;
_C.dc = dc;
_C.hc = hc;

{
    const t = Matter.Pair.update;
    Matter.Pair.update = function (e, n, l) {
      (t(e, n, l),
        n.parentA.label === "ball" &&
          n.parentB.label === "ball" &&
          ((e.friction = _C.j5.friction), (e.frictionStatic = _C.j5.frictionStatic)));
    };
  }

_C.fu = 288;
_C.uu = 512;

_C.S = _C.fu;
_C.X = _C.uu;
_C.no = 512;
_C.Ct = 386;
_C.xt = 489.5;
let xT = 879 / 2;
_C.vt = 0;
_C.If = null;
_C.Ao = !1;

_C.Tr = [
      {
        name: "LEVEL 1",
        goal: 50,
        debt: 50,
        ball: { weight: 1 },
        balls: 5,
        water: { resistance: 0.5 },
        layerGap: 3,
        world: { fall: 350, waterDepth: 296.5 },
        cups: [
          { x: 30, scale: 1, value: 25 },
          { x: 123, scale: 2, value: 10 },
          { x: 235, scale: 1.25, value: 20 },
        ],
        layers: [
          { T: 10, S: 1.5 },
          { T: 5, S: 0.5 },
          { T: 1, S: 1 },
        ],
      },
      {
        name: "LEVEL 2",
        goal: 70,
        debt: 70,
        ball: { weight: 1 },
        balls: 5,
        water: { resistance: 0.5 },
        layerGap: 3,
        world: { fall: 350, waterDepth: 296.5 },
        cups: [
          { x: 72, scale: 1.25, value: 30, W: 3.75, S: 3.5, T: 5, move: { A: 36, P: 7, ph: 0 } },
          { x: 212, scale: 1, value: 60, W: 3, S: 3, T: 4, move: { A: 26, P: 4.5, ph: 2.1 } },
        ],
        layers: [
          { T: 8, S: 1.75 },
          { T: 6, S: 1 },
          { T: 3, S: 1.25 },
        ],
      },
      {
        name: "LEVEL 3",
        goal: 80,
        debt: 80,
        random: !0,
        noWater: !0,
        ball: { weight: 1 },
        balls: 5,
        water: { resistance: 0 },
        layerGap: 3,
        world: { fall: 350, waterDepth: 296.5 },
        cups: [],
        layers: [],
      },
    ];
_C.Al = { kick: 1.2, min: 2.5, vmax: 12, tang: 0.9, vmin0: 0.4 };
_C.Oe = "glassdrop.live121.";
_C.bw = _C.Oe + "v25.l3seed";

function Lf(t) {
    const l = (d) => Math.round(d * 2) / 2,
      o = (t.layerGap || 3) * 2 * 10.1;
    let i = l(105.25 + (t.world.fall || 350));
    const c = [];
    t.layers.forEach((d, h) => {
      const y = _C.Ss(d, t.ball && t.ball.weight);
      (c.push({ y: i, b: i + y / 2 }), (i = l(i + y / 2 + (t.gaps && t.gaps[h] != null ? t.gaps[h] : o))));
    });
    const s = c[c.length - 1].b,
      f = l(l(s + 10) + (t.world.waterDepth || 296.5)),
      u = t.cups.map((d) => {
        if (d.kind === "bowl") {
          const g = d.w / 2;
          return { x0: d.x - g, x1: d.x + g, i0: d.x - (g - d.t), i1: d.x + (g - d.t), top: l(f - d.d) };
        }
        const h = d.scale,
          y = l(d.x - 24.5 * h),
          x = l(d.x + 24.5 * h);
        return { x0: y, x1: l(y + 62.5 * h), i0: y + 9 * h, i1: x - 7.5 * h, top: l(f - 48.5 * h) };
      });
    return { P: c, lb: s, FY: f, T: u, GR: 10.1, HY: 105.25 };
  }

function ww(t, e) {
    const n = JSON.parse(JSON.stringify(_C.Tr[2]));
    (delete n.random, (n.genSeed = e));
    const l = (W, z) => W + (z - W) * t(),
      o = (W, z) => Math.floor(l(W, z + 1 - 1e-9)),
      i = (W, z, q) => Math.max(z, Math.min(q, W)),
      c = (W) => Math.round(W * 2) / 2,
      s = _C.Or,
      f = t() < 0.55 ? 3 : 4,
      u = o(21, 25),
      d = Array.from({ length: f }, () => l(0.6, 1.4)),
      h = d.reduce((W, z) => W + z, 0);
    n.layers = d.map((W) => {
      const z = Math.max(2, Math.round((u * W) / h)),
        q = s(l(1, 9)),
        it = i(s(z / (2.75 + 0.25 * q)), 0.5, 10);
      return { T: q, S: it };
    });
    const y = Lf({ ...n, cups: [] }),
      x = t() < 0.5,
      g = o(2, 3);
    n.goal = n.debt;
    let b = [];
    for (let W = 0; W < 50; W++) {
      b = [];
      for (let z = 0; z < g; z++)
        if (x) {
          const q = c(l(64, g === 3 ? 84 : 104)),
            it = t() < 0.5 ? 5 : 6;
          b.push({
            kind: "bowl",
            w: q,
            d: c(l(24, 32)),
            t: it,
            pal: o(0, 2),
            W: s(l(4, 6)),
            S: s(l(3.5, 5.5)),
            T: s(l(4, 6)),
            ow: q,
          });
        } else {
          const q = g === 3 ? [1, 1.25, 1.5] : [1, 1.25, 1.5, 1.75],
            it = q[o(0, q.length - 1)];
          b.push({ scale: it, W: s(3 * it * l(0.9, 1.3)), S: s(l(4, 6)), T: s(l(4, 8)), ow: 62.5 * it });
        }
      if (b.reduce((z, q) => z + q.ow, 0) <= 280 - 6 * (g + 1)) break;
    }
    const m = 280 - b.reduce((W, z) => W + z.ow, 0),
      k = Array.from({ length: g + 1 }, () => l(0.3, 1.7)),
      v = k.reduce((W, z) => W + z, 0);
    let A = 10 + ((m - 6 * (g + 1)) * k[0]) / v;
    n.cups = b.map((W, z) => {
      const q = { ...W };
      (W.kind === "bowl" ? (q.x = c(A + W.w / 2)) : (q.x = c(A + 24.5 * W.scale)),
        (A += W.ow + 6 + ((m - 6 * (g + 1)) * k[z + 1]) / v));
      const it = W.kind === "bowl" ? W.w - 2 * W.t : 32.5 * W.scale,
        rt = i(1 - (it - 30) / 60, 0, 1),
        pt = i((W.S - 3.5) / 2.5, 0, 1);
      return (
        (q.value = i(Math.round((15 + 60 * (0.75 * rt + 0.25 * pt) + l(-5, 5)) / 5) * 5, 15, 75)),
        W.kind === "bowl" && (q.d = _C.Jd(q.value)),
        delete q.ow,
        q
      );
    });
    const T = Lf(n),
      C = T.GR,
      H = [];
    for (let W = 0; W + 1 < T.P.length; W++) H.push([T.P[W].b + 4, T.P[W + 1].y - 4]);
    const I = Math.max(...T.T.map((W) => T.FY - W.top));
    (H.push([T.lb + 34, T.FY - I - 34]), H.push([T.lb + 34, T.FY - I - 34]));
    const D = o(2, 5);
    n.bumpers = [];
    for (let W = 0; W < D; W++)
      for (let z = 0; z < 80; z++) {
        const q = H[o(0, H.length - 1)],
          it = t() < 0.6;
        let rt;
        if (it) {
          const st = c(l(7, 10));
          rt = { kind: "round", r: st, ex: st, ey: st };
        } else {
          const st = c(l(26, 38)),
            Mt = +((t() < 0.5 ? -1 : 1) * l(0.35, 0.7)).toFixed(3);
          rt = {
            kind: "pad",
            len: st,
            ang: Mt,
            ex: (st / 2) * Math.abs(Math.cos(Mt)) + 3,
            ey: (st / 2) * Math.abs(Math.sin(Mt)) + 3,
          };
        }
        if (q[1] - q[0] < 2 * rt.ey) continue;
        const pt = rt.ex + 2 * C + 4;
        if (
          ((rt.x = c(l(pt, 288 - pt))),
          (rt.y = c(l(q[0] + rt.ey, q[1] - rt.ey))),
          !n.bumpers.some(
            (st) => Math.hypot(st.x - rt.x, st.y - rt.y) < Math.max(st.ex, st.ey) + Math.max(rt.ex, rt.ey) + 2 * C + 4,
          ))
        ) {
          n.bumpers.push(rt);
          break;
        }
      }
    return (
      (n.bumpers = n.bumpers.map((W) =>
        W.kind === "round"
          ? { kind: "round", x: W.x, y: W.y, r: W.r }
          : { kind: "pad", x: W.x, y: W.y, len: W.len, ang: W.ang },
      )),
      n
    );
  }

function vw(t) {
    const e = [],
      n = (o, i, c, s, f, u, d, h) =>
        e.push({ s: 1, x: o, y: i, ux: Math.cos(c), uy: Math.sin(c), hl: s, th: f, e: u, abs: d, belt: h || 0 }),
      l = (o, i, c, s, f) => e.push({ s: 0, x: o, y: i, r: c, e: s, abs: f });
    for (const o of t.objs || []) {
      const i = o.k,
        c = o.mv && o.mv.ax === "x" ? o.mv.A * Math.sin(o.mv.ph) : 0,
        s = o.mv && o.mv.ax === "y" ? o.mv.A * Math.sin(o.mv.ph) : 0;
      if (i === "paddle") n(o.x + c, o.y + s, 0, o.len / 2, 3.5, 0.5);
      else if (i === "spinner") l(o.x, o.y, o.R * 0.5, 0.6);
      else if (i === "diamond") l(o.x, o.y, Math.max(o.hw, o.hh) * 0.8, 0.3);
      else if (i === "piggy") l(o.x, o.y, 12, 0.3);
      else if (i === "shot") l(o.x, o.y, 17, 0, 1);
      else if (i === "hippo" || i === "slot" || i === "wheel") l(o.x, o.y, 13, 0, 1);
      else if (i === "pool") n(o.x, o.y - o.d / 2 - 2, 0, o.w / 2, o.d / 2 + 2, 0, 1);
      else if (i === "conveyor") n(o.x, o.y, 0, o.len / 2, 4, 0.2, 0, o.belt);
      else if (i === "ice") n(o.x, o.y, o.ang, o.len / 2, 2.5, 0.1);
      else if (i === "pendulum") {
        const f = -o.A * Math.sin(o.ph);
        l(o.x - Math.sin(f) * o.L, o.y + Math.cos(f) * o.L, 11, 0.4);
      } else
        i === "trapdoor"
          ? n(o.x + (o.s * o.len) / 2, o.y, 0, o.len / 2, 2.5, 0.3)
          : i === "magnet" && l(o.x, o.y, 9, 0.3);
    }
    for (const o of t.bumpers || [])
      o.mv &&
        l(
          o.x + (o.mv.ax === "x" ? o.mv.A * Math.sin(o.mv.ph) : 0),
          o.y + (o.mv.ax === "y" ? o.mv.A * Math.sin(o.mv.ph) : 0),
          o.r,
          1.2,
        );
    return e;
  }

function du(t) {
    const e = Lf(t),
      n = e.GR,
      l = 0.2778,
      o = e.T.map(() => 0),
      i = vw(t),
      c = (t.bumpers || []).filter((u) => !u.mv);
    let s = 0,
      f = 0;
    for (let u = 14; u <= 274; u += 4) {
      f++;
      let d = u,
        h = e.HY + 12,
        y = 0,
        x = 0,
        g = -1;
      for (let b = 0; b < 1500; b++) {
        x += l;
        const m = h;
        ((d += y),
          (h += x),
          d < n && ((d = n), (y = Math.abs(y) * 0.55)),
          d > 288 - n && ((d = 288 - n), (y = -Math.abs(y) * 0.55)));
        for (const A of c) {
          let T, C, H, I;
          if (A.kind === "round") ((T = d - A.x), (C = h - A.y), (H = Math.hypot(T, C)), (I = A.r + n));
          else {
            const D = Math.cos(A.ang),
              W = Math.sin(A.ang),
              z = Math.max(-A.len / 2, Math.min(A.len / 2, (d - A.x) * D + (h - A.y) * W)),
              q = A.x + D * z,
              it = A.y + W * z;
            ((T = d - q), (C = h - it), (H = Math.hypot(T, C)), (I = 3 + n));
          }
          if (H < I && H > 1e-6) {
            ((T /= H), (C /= H));
            const D = y * T + x * C;
            if (D < 0) {
              const W = y - T * D,
                z = x - C * D,
                q = Math.max(_C.Al.min, _C.Al.kick * -D);
              ((y = W * _C.Al.tang + T * q), (x = z * _C.Al.tang + C * q));
              const it = Math.hypot(y, x);
              it > _C.Al.vmax && ((y *= _C.Al.vmax / it), (x *= _C.Al.vmax / it));
            }
            ((d += T * (I - H)), (h += C * (I - H)));
          }
        }
        let k = !1;
        for (const A of i) {
          let T, C, H, I;
          if (A.s) {
            const D = Math.max(-A.hl, Math.min(A.hl, (d - A.x) * A.ux + (h - A.y) * A.uy)),
              W = A.x + A.ux * D,
              z = A.y + A.uy * D;
            ((T = d - W), (C = h - z), (H = Math.hypot(T, C)), (I = A.th + n));
          } else ((T = d - A.x), (C = h - A.y), (H = Math.hypot(T, C)), (I = A.r + n));
          if (H < I && H > 1e-6) {
            if (A.abs) {
              k = !0;
              break;
            }
            ((T /= H), (C /= H));
            const D = y * T + x * C;
            (D < 0 &&
              ((y -= T * D * (1 + A.e)), (x -= C * D * (1 + A.e)), A.belt && C < -0.7 && (y += (A.belt - y) * 0.3)),
              (d += T * (I - H)),
              (h += C * (I - H)));
          }
        }
        if (k) break;
        let v = !1;
        for (let A = 0; A < e.T.length; A++) {
          const T = e.T[A];
          if (m < T.top && h >= T.top && d > T.x0 - n * 0.5 && d < T.x1 + n * 0.5) {
            (d > T.i0 + 1 && d < T.i1 - 1 && (g = A), (v = !0));
            break;
          }
        }
        if (v || h > e.FY - n) break;
      }
      g >= 0 && (o[g]++, s++);
    }
    return {
      ok: t.jackpot ? o.every((u) => u >= 2) : o.every((u) => u >= 2) && s / f >= 0.3,
      hits: o,
      frac: +(s / f).toFixed(2),
      drops: f,
    };
  }

function a5(t) {
    const e = [35, 25, 40];
    [...t.cups]
      .sort((l, o) => l.x - o.x)
      .forEach((l, o) => {
        e[o] != null && (l.value = e[o]);
      });
    const n = [...(t.bumpers || [])].sort((l, o) => l.y - o.y)[0];
    if (n) {
      const l = n.kind === "round" ? n.r : n.len / 2;
      ((n.x = 144), (n.y = +(n.y - l).toFixed(2)), (n.mv = { ax: "x", A: +(144 - l - 1).toFixed(1), P: 1.6, ph: 0 }));
    }
    return t;
  }

function i5(t) {
    t = t >>> 0 || 1;
    const e = _C.createSeededRng(t);
    let n = null;
    for (let l = 0; l < 40; l++) {
      const o = ww(e, t),
        i = _C.du(o);
      if (((o.gen = { seed: t, attempt: l, valid: i }), i.ok)) return o;
      n = o;
    }
    return ((n.gen.fallback = !0), n);
  }

function r5() {
    return (Math.floor(Math.random() * 2147483646) + 1) >>> 0;
  }

_C.ln = { hw: 11.1, t: 3, top: -17, bot: 14 };
_C.hu = 512 / 6;
_C.pu = {
      rows: (t) => (t >= 40 ? [1, 2, 3, 4] : t >= 30 ? [1, 2, 3] : t >= 20 ? [2, 3] : t >= 10 ? [2] : []),
      wheelY: (4 * 512) / 6 + 12,
      hipRows: 3,
    };
_C.Df = { dens: 0.0015, air: 0.03, wmax: 0.35 };
_C.Rr = { k: 0.4, reach: 120, h: 46 };
_C.Hn = [
      { name: "L1 DESIGN", lvl: 0, cfg: () => _C.s5() },
      ...[4, 5, 6, 7, 8, 9, 10, 12].map((t) => ({ name: "L" + t + " DESIGN", lvl: t - 1, cfg: () => _C.Ra(t) })),
      { name: "L10 BOSS", lvl: 9, cfg: () => _C.pc(10), boss: !0 },
      { name: "BOSS TEST: TURNS", lvl: 9, cfg: () => Mw(10), boss: !0 },
      { name: "BOSS TEST: ARENA", lvl: 9, cfg: () => u5(10), boss: !0 },
    ];
_C.yu = 0;

function s5() {
    return {
      name: "L1 DESIGN",
      goal: 50,
      debt: 50,
      ball: { weight: 1 },
      balls: 5,
      water: { resistance: 0.5 },
      noWater: !0,
      layerGap: 3,
      design: !0,
      world: { fall: 430, waterDepth: 323.75 },
      gaps: [549.75],
      layers: [
        { T: 4, S: 1 },
        { T: 6, S: 2.25 },
      ],
      cups: [
        {
          kind: "bowl",
          x: 144,
          w: 72,
          d: 52,
          t: 5,
          pal: 1,
          W: 5,
          S: 4.5,
          T: 5,
          value: 50,
          move: { A: 102, P: 8, ph: 0 },
        },
      ],
      bumpers: [],
      objs: [
        { k: "paddle", x: 144, y: 447, len: 52, mv: { ax: "x", A: 112, P: 6, ph: 0 } },
        { k: "paddle", fan: 1, fanK: 6, x: 144, y: 759, len: 42, mv: { ax: "x", A: 123, P: 2.5, ph: 1.6 } },
        { k: "rotor", x: 70, y: 919, len: 96 },
        { k: "slab", x: 222, y: 927, len: 84, h: 10 },
      ],
    };
  }

_C.Gn = { L: 46, H: 16, hp: 2, val: 25 };
_C.Mgd = { L: 184, H: 79.6, hp: 5, val: 150 };
_C.Hi = {
      bucket: { hw: 17, top: -14, bot: 12, t: 3 },
      vase: { hw: 11.5, top: -34, bot: 14, t: 2.5 },
      jar: { hw: 14, top: -20, bot: 12, t: 3 },
    };
_C.d0 = { r: 16, pull: 72, eat: 18, k: 16 };
_C.h0 = { r: 15 };
_C._d = { r: 11 };
_C.kw = {
      paddle: 1,
      slab: 1,
      dpane: 1,
      ice: 1,
      ghost: 1,
      rotor: 1,
      conveyor: 1,
      trapdoor: 1,
      pendulum: 1,
      spinner: 1,
    };

function c5(t, e, n, l, o, i) {
    const c = Math.atan2(l - e, n - t),
      s = Math.hypot(n - t, l - e) / o,
      f = [];
    for (let u = 0; u < o; u++) {
      const d = (u + 0.5) / o;
      f.push({
        k: "dpane",
        x: +(t + (n - t) * d).toFixed(2),
        y: +(e + (l - e) * d).toFixed(2),
        len: +(s + 1).toFixed(2),
        th: 8,
        tilt: +c.toFixed(4),
        hp: i,
        grp: 1,
      });
    }
    return f;
  }

function Ra(t) {
    const e = _C._f(t),
      n = 105.25,
      l = 489.5,
      o = Math.PI / 2,
      i = l - n;
    let c;
    if (t === 4) {
      const m = +(n + i * 2).toFixed(2),
        k = (m - 208) / (l - 208),
        v = (A) => +(208 + (A - 208) * k).toFixed(2);
      c = {
        balls: 5,
        fy: m,
        panes: [
          [208, 6],
          [v(298), 6],
        ],
        water: v(365),
        objs: [
          { k: "paddle", x: 144, y: 177, len: 52, mv: { ax: "x", A: 118, P: 3, ph: -o } },
          { k: "shot", float: !0, x: 144, value: 60 },
        ],
        bumpers: [
          { kind: "round", x: 144, y: v(236), r: 9 },
          { kind: "round", x: 240, y: v(236), r: 9 },
          { kind: "round", x: 44, y: v(263), r: 9 },
          { kind: "round", x: 176, y: v(263), r: 9 },
        ],
        cups: [
          {
            kind: "bowl",
            x: 144,
            w: 72,
            d: 30,
            t: 5,
            pal: 1,
            W: 5,
            S: 4.5,
            T: 5,
            value: 35,
            move: { A: 104, P: 7, ph: -o },
          },
        ],
      };
    }
    if (t === 5) {
      const m = +(i * 2).toFixed(2),
        k = (A) => +(A + m).toFixed(2);
      c = {
        balls: 5,
        fy: +(l + m).toFixed(2),
        panes: [
          [k(162), 4],
          [k(298), 4],
        ],
        water: k(222),
        objs: [
          { k: "paddle", x: 50, y: k(262), len: 56, tilt: 0.35 },
          { k: "paddle", x: 238, y: k(262), len: 56, tilt: -0.35 },
          { k: "shark", x: 144, y: k(384), hp: _C.Gn.hp, value: _C.Gn.val, mv: { ax: "x", A: 200, P: 4, ph: -0.5 } },
          {
            k: "shark",
            x: 144,
            y: k(315),
            hp: _C.Gn.hp,
            value: _C.Gn.val,
            mv: { ax: "x", A: 200, P: 8, ph: -0.5 + Math.PI },
          },
          { k: "paddle", x: 96, y: k(412), len: 36, tilt: -0.45 },
          { k: "paddle", x: 192, y: k(412), len: 36, tilt: 0.45 },
        ],
        bumpers: [],
        cups: [
          { x: 30.5, scale: 1, value: 30, W: 3, S: 4, T: 5 },
          { x: 135.6, scale: 1.25, value: 50, W: 3.75, S: 4, T: 5 },
          { x: 244, scale: 1, value: 30, W: 3, S: 4, T: 5 },
        ],
      };
    }
    if (
      (t === 6 &&
        (c = {
          balls: 5,
          panes: [],
          water: 420,
          objs: [
            ...c5(0, 170.7, 288, 384, 8, 6),
            { k: "paddle", fan: 1, fanK: 6, x: 18, y: 392, len: 30, fanOn: 1.5, fanOff: 0.5 },
          ],
          bumpers: [],
          cups: [
            { x: 56, scale: 1, value: 40, W: 3, S: 4, T: 5 },
            { x: 152, scale: 1, value: 45, W: 3, S: 4, T: 5 },
          ],
        }),
      t === 7)
    ) {
      const m = +(n + i * 4).toFixed(2),
        k = (I) => +(n + (I - n) * 4).toFixed(2),
        v = +(m - 260).toFixed(2),
        A = +(k(325) + 40).toFixed(2),
        T = +(v - 20).toFixed(2),
        C = [0, 1, 2, 3, 4, 5].map((I) => +(A + ((T - A) * I) / 5).toFixed(2)),
        H = [
          { len: 50, A: 108, P: 3.2, ph: -o },
          { len: 46, A: 90, P: 5.8, ph: o },
          { len: 54, A: 80, P: 4.1, ph: 0 },
          { len: 44, A: 112, P: 6.6, ph: Math.PI },
          { len: 52, A: 70, P: 3.7, ph: -0.4 },
          { len: 48, A: 100, P: 7.4, ph: 2.2 },
        ];
      c = {
        balls: 8,
        fy: m,
        panes: [
          [k(171), 2],
          [k(213), 4],
          [k(256), 6],
          [k(298), 8],
          [k(325), 10],
        ],
        bumpers: [],
        objs: [
          { k: "vessel", v: "bucket", floorV: !0, x: 98.9, value: 30 },
          { k: "vessel", v: "vase", floorV: !0, x: 146.9, value: 55 },
          { k: "vessel", v: "jar", floorV: !0, x: 191.9, value: 40 },
          ...H.map((I, D) => ({ k: "paddle", x: 144, y: C[D], len: I.len, mv: { ax: "x", A: I.A, P: I.P, ph: I.ph } })),
        ],
        cups: [
          { x: 36.4, scale: 0.75, value: 25, W: 2.5, S: 4, T: 5 },
          { x: 241.3, scale: 0.75, value: 25, W: 2.5, S: 4, T: 5 },
        ],
        wzone: { top: v, bot: +(m - 52).toFixed(2), gust: 2, pause: 1.3, k: 3.2 },
      };
    }
    if (
      (t === 8 &&
        (c = {
          balls: 5,
          panes: [],
          objs: [
            { k: "paddle", fan: 1, fanK: 6, x: 144, y: 213, len: 42, mv: { ax: "x", A: 123, P: 4, ph: -o } },
            { k: "shark", x: 144, y: 299, hp: _C.Gn.hp, value: _C.Gn.val, mv: { ax: "x", A: 200, P: 4, ph: Math.PI - 0.5 } },
            { k: "paddle", x: 144, y: 320, len: 52, mv: { ax: "x", A: 118, P: 5, ph: -o } },
            { k: "paddle", x: 144, y: 345, len: 52, mv: { ax: "x", A: 118, P: 4, ph: o } },
            { k: "paddle", sticky: !0, x: 70, y: 400, len: 46 },
            { k: "paddle", x: 192, y: 400, len: 46 },
          ],
          bumpers: [{ kind: "round", x: 131, y: 400, r: 9 }],
          cups: [{ x: 133.9, scale: 1.5, value: 50, W: 4.5, S: 4, T: 5 }],
        }),
      t === 9 &&
        (c = {
          balls: 5,
          panes: [[180, 5]],
          water: 320,
          objs: [
            { k: "paddle", x: 144, y: 220, len: 56, mv: { ax: "x", A: 116, P: 5.5, ph: -o } },
            { k: "hole", x: 144, y: 268 },
          ],
          bumpers: [
            { kind: "round", x: 48, y: 300, r: 9 },
            { kind: "round", x: 144, y: 300, r: 9 },
            { kind: "round", x: 240, y: 300, r: 9 },
          ],
          cups: [
            { x: 40, scale: 1, value: 30, W: 3, S: 4, T: 5 },
            { kind: "bowl", x: 144, w: 64, d: 28, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 40 },
            { x: 248, scale: 1, value: 30, W: 3, S: 4, T: 5 },
          ],
        }),
      t === 10)
    ) {
      const m = +(n + i * 3).toFixed(2),
        k = (v) => +(n + (v - n) * 3).toFixed(2);
      c = {
        balls: 5,
        fy: m,
        panes: [
          [k(155), 4],
          [k(290), 30, "metal"],
        ],
        objs: [
          { k: "worm", pair: 1, x: 48, y: k(200) },
          { k: "worm", pair: 1, x: 200, y: k(355) },
          { k: "paddle", fan: 1, fanK: 6, x: 144, y: k(230), len: 42, mv: { ax: "x", A: 123, P: 4.5, ph: -o } },
        ],
        bumpers: [{ kind: "round", x: 144, y: k(250), r: 9 }],
        cups: [
          { x: 56, scale: 1, value: 35, W: 3, S: 4, T: 5 },
          { x: 200, scale: 1.25, value: 50, W: 3.75, S: 4, T: 5 },
        ],
      };
    }
    if (
      (t === 11 &&
        (c = {
          balls: 5,
          panes: [[200, 6]],
          water: 250,
          objs: [
            { k: "paddle", x: 220, y: 176, len: 36 },
            { k: "vessel", v: "bucket", floorV: !0, x: 70, y: 470, value: 30 },
            { k: "vessel", v: "jar", floorV: !0, x: 220, y: 470, value: 40 },
          ],
          bumpers: [
            { kind: "round", x: 70, y: 230, r: 9 },
            { kind: "round", x: 144, y: 248, r: 9 },
          ],
          cups: [{ x: 144, scale: 1.25, value: 45, W: 3.75, S: 4, T: 5 }],
        }),
      t === 12)
    ) {
      const m = +(n + i * 2).toFixed(2);
      c = {
        balls: 5,
        fy: m,
        panes: [
          [158, 2],
          [420, 6],
        ],
        objs: [
          { k: "pup", typ: "acid", x: 144, y: 132 },
          { k: "hole", x: 196, y: 310, mv: { ax: "x", A: 72, P: 5.5, ph: 0 } },
          { k: "shark", x: 144, y: 560, hp: _C.Gn.hp, value: _C.Gn.val, mv: { ax: "x", A: 200, P: 4, ph: Math.PI - 0.5 } },
          { k: "paddle", x: 72, y: +(m - 62).toFixed(2), len: 50, mv: { ax: "x", A: 40, P: 4.5, ph: -o } },
          { k: "paddle", x: 216, y: +(m - 62).toFixed(2), len: 50, mv: { ax: "x", A: 40, P: 5, ph: o } },
        ],
        bumpers: [],
        cups: [
          { x: 48, scale: 0.85, value: 25, W: 2.7, S: 4, T: 5 },
          { x: 230, scale: 1.25, value: 55, W: 3.75, S: 4, T: 5 },
        ],
      };
    }
    t === 13 &&
      (c = {
        balls: 5,
        panes: [[168, 4]],
        water: 390,
        objs: [
          ...c5(0, 200, 260, 320, 7, 6),
          { k: "worm", pair: 2, x: 48, y: 150 },
          { k: "worm", pair: 2, x: 230, y: 300 },
          { k: "paddle", fan: 1, fanK: 6, x: 24, y: 345, len: 30, fanOn: 1.5, fanOff: 0.5 },
        ],
        bumpers: [{ kind: "round", x: 144, y: 360, r: 9 }],
        cups: [
          {
            kind: "bowl",
            x: 80,
            w: 64,
            d: 28,
            t: 5,
            pal: 1,
            W: 4.5,
            S: 4.5,
            T: 5,
            value: 40,
            move: { A: 90, P: 7, ph: -o },
          },
          { x: 230, scale: 1, value: 35, W: 3, S: 4, T: 5 },
        ],
      });
    let s,
      f,
      u = [],
      d,
      h = !1;
    if (c.panes.length) {
      s = c.panes.map((k) => ({ T: 5, S: k[1] / 4, metal: k[2] === "metal" }));
      const m = s.map((k) => _C.Ss(k, 1) / 2);
      f = c.panes[0][0] - n;
      for (let k = 1; k < c.panes.length; k++) u.push(+(c.panes[k][0] - c.panes[k - 1][0] - m[k - 1]).toFixed(2));
      d = c.panes[c.panes.length - 1][0] + m[m.length - 1];
    } else ((s = [{ T: 1, S: 0 }]), (f = 370 - n), (d = 373.5), (h = !0));
    const y = c.fy != null ? c.fy : l,
      x = Math.round((d + 10) * 2) / 2,
      g = _C.Lo(_C.bn.debt3 * e),
      b = {
        name: "LEVEL " + t,
        lvl: t,
        design: !0,
        designN: t,
        goal: g,
        debt: g,
        ball: { weight: 1 },
        balls: c.balls,
        layerGap: 3,
        world: { fall: f, waterDepth: y - x },
        gaps: u,
        layers: s,
        hideAir: h,
        cups: c.cups,
        bumpers: c.bumpers,
        objs: c.objs,
        cupPass: !!c.cupPass,
        complexity: +((s.length + c.cups.length + c.objs.length) / _C.bn.p1).toFixed(2),
        lengthK: c.fy ? +((y - n) / i).toFixed(2) : 1,
        attrs: { budget: 0, spent: 0, count: 0, list: [] },
      };
    return (
      c.water != null
        ? ((b.noWater = !1), (b.water = { resistance: 0.5 }), (b.waterH = y - c.water), (b.waterTop = !0))
        : ((b.noWater = !0), (b.water = { resistance: 0.5 })),
      c.wzone && (b.wzone = c.wzone),
      b
    );
  }

function Sw(t, e) {
    let i,
      c,
      s = [],
      f,
      u = !1;
    if (e.panes.length) {
      i = e.panes.map((g) => ({ T: 5, S: g[1] / 4, metal: g[2] === "metal" }));
      const x = i.map((g) => _C.Ss(g, 1) / 2);
      c = e.panes[0][0] - 105.25;
      for (let g = 1; g < e.panes.length; g++) s.push(+(e.panes[g][0] - e.panes[g - 1][0] - x[g - 1]).toFixed(2));
      f = e.panes[e.panes.length - 1][0] + x[x.length - 1];
    } else ((i = [{ T: 1, S: 0 }]), (c = 370 - 105.25), (f = 373.5), (u = !0));
    const d = e.fy != null ? e.fy : 489.5,
      h = Math.round((f + 10) * 2) / 2,
      y = {
        name: "LEVEL " + t,
        lvl: t,
        design: !0,
        designN: t,
        liveFix: !0,
        goal: e.debt,
        debt: e.debt,
        ball: { weight: 1 },
        balls: e.balls,
        layerGap: 3,
        world: { fall: c, waterDepth: d - h },
        gaps: s,
        layers: i,
        hideAir: u,
        cups: e.cups,
        bumpers: e.bumpers,
        objs: e.objs,
        cupPass: !!e.cupPass,
        complexity: +((i.length + e.cups.length + e.objs.length) / _C.bn.p1).toFixed(2),
        lengthK: e.fy ? +((d - 105.25) / 384.25).toFixed(2) : 1,
        attrs: { budget: 0, spent: 0, count: 0, list: [] },
      };
    return (
      e.water != null
        ? ((y.noWater = !1), (y.water = { resistance: 0.5 }), (y.waterH = d - e.water), (y.waterTop = !0))
        : ((y.noWater = !0), (y.water = { resistance: 0.5 })),
      e.wzone && (y.wzone = e.wzone),
      y
    );
  }

function p0(t) {
    const l = Math.PI / 2,
      o = 489.5 - 105.25;
    let i;
    if (
      (t === 6 &&
        (i = {
          balls: 6,
          fy: +(105.25 + o * 2).toFixed(2),
          debt: 125,
          goal: 190,
          panes: [
            [198, 5],
            [430, 6],
          ],
          water: 520,
          objs: [
            { k: "paddle", fan: 1, fanK: 6, x: 22, y: 310, len: 32, fanOn: 1.6, fanOff: 0.7 },
            { k: "shot", float: !0, x: 200, value: 55 },
            { k: "rotor", x: 232, y: 697, len: 72 },
          ],
          bumpers: [
            { kind: "round", x: 72, y: 250, r: 9 },
            { kind: "round", x: 216, y: 250, r: 9 },
            { kind: "round", x: 144, y: 360, r: 10 },
          ],
          cups: [
            {
              kind: "bowl",
              x: 120,
              w: 68,
              d: 28,
              t: 5,
              pal: 1,
              W: 4.5,
              S: 4.5,
              T: 5,
              value: 40,
              move: { A: 88, P: 6.5, ph: -l },
            },
            { x: 232, scale: 1.1, value: 45, W: 3.3, S: 4, T: 5 },
          ],
        }),
      t === 7)
    ) {
      const c = +(105.25 + o * 2).toFixed(2);
      i = {
        balls: 6,
        fy: c,
        debt: 140,
        goal: 210,
        panes: [
          [170, 4],
          [390, 5],
        ],
        objs: [
          { k: "shark", x: 144, y: 230, hp: _C.Gn.hp, value: _C.Gn.val, mv: { ax: "x", A: 200, P: 6.5, ph: Math.PI } },
          {
            k: "shark",
            x: 144,
            y: 280,
            hp: _C.Gn.hp,
            value: _C.Gn.val,
            mv: { ax: "x", A: 200, P: 5 / 3, ph: 0, alt: 1, fast: 4 },
          },
          { k: "shark", x: 144, y: 340, hp: _C.Gn.hp, value: _C.Gn.val, mv: { ax: "x", A: 200, P: 3.8, ph: Math.PI } },
          { k: "paddle", x: 64, y: 470, len: 50, tilt: 0.4 },
          { k: "paddle", x: 224, y: 470, len: 50, tilt: -0.4 },
          { k: "paddle", x: 144, y: +(c - 80).toFixed(2), len: 54, mv: { ax: "x", A: 100, P: 4.8, ph: -l } },
        ],
        bumpers: [],
        cups: [
          { x: 48, scale: 1, value: 40, W: 3, S: 4, T: 5 },
          { x: 230, scale: 1.25, value: 55, W: 3.75, S: 4, T: 5 },
        ],
      };
    }
    if (
      (t === 8 &&
        (i = {
          balls: 6,
          fy: +(105.25 + o * 2).toFixed(2),
          debt: 150,
          goal: 225,
          panes: [
            [168, 4],
            [410, 6],
            [687, 2],
          ],
          water: 500,
          objs: [
            { k: "pup", typ: "acid", x: 144, y: 374 },
            { k: "paddle", x: 144, y: 300, len: 56, mv: { ax: "x", A: 110, P: 5.2, ph: -l } },
            { k: "vessel", v: "bucket", floorV: !0, x: 19, value: 35 },
          ],
          bumpers: [
            { kind: "round", x: 48, y: 250, r: 9 },
            { kind: "round", x: 240, y: 250, r: 9 },
          ],
          cups: [
            { x: 168, scale: 1.15, value: 50, W: 3.4, S: 4, T: 5 },
            { x: 246, scale: 0.9, value: 35, W: 2.8, S: 4, T: 5 },
          ],
        }),
      t === 9)
    ) {
      const c = +(105.25 + o * 3).toFixed(2),
        s = (u) => +(105.25 + (u - 105.25) * 3).toFixed(2),
        f = +(c - 240).toFixed(2);
      i = {
        balls: 7,
        fy: c,
        debt: 165,
        goal: 245,
        panes: [
          [s(160), 4],
          [s(255), 20, "metal"],
        ],
        objs: [
          { k: "worm", pair: 1, x: 52, y: s(200) },
          { k: "worm", pair: 1, x: 216, y: s(390) },
          { k: "star", x: 180, y: s(370), value: 0 },
          { k: "star", x: 180, y: s(378), value: 0 },
          { k: "star", x: 180, y: s(386), value: 0 },
          { k: "star", x: 180, y: s(394), value: 0 },
          { k: "star", x: 180, y: s(402), value: 0 },
          { k: "vessel", v: "vase", floorV: !0, x: 16, value: 100 },
          { k: "vessel", v: "jar", floorV: !0, x: 216, value: 40 },
        ],
        bumpers: [{ kind: "round", x: 144, y: s(220), r: 9 }],
        cups: [{ x: 56, scale: 0.85, value: 75, W: 2.7, S: 4, T: 5 }],
        wzone: { top: f, bot: +(c - 52).toFixed(2), gust: 1.8, pause: 2, k: 2.8 },
      };
    }
    return Sw(t, i);
  }

_C.ms = { n: 40, rise: 2.2, life: [50, 80], cells: 1, spread: 0.9 };
_C.pe = {
      tHits: 6,
      hHits: 6,
      heavyHead: 2,
      hr: 26,
      tN: 8,
      tH: 215,
      first: 2.2,
      period: [3.2, 4.4],
      tel: 0.8,
      gooR: 9,
      gooG: 0.12,
      handHP: 3,
      retry: 100,
      idle: 3600,
      winF: 210,
      bite: 0.26,
    };

function pc(t) {
    const e = _C._f(t),
      n = _C.Lo(_C.bn.debt3 * e),
      l = {
        name: "LEVEL " + t + " BOSS",
        boss: !0,
        lvl: t,
        goal: n,
        debt: n,
        ball: { weight: 1 },
        balls: 5,
        water: { resistance: 0.5 },
        noWater: !0,
        layerGap: 3,
        world: { fall: 1400, waterDepth: 1048 },
        layers: [{ T: 1, S: 0 }],
        cups: [],
        bumpers: [],
        objs: [],
      },
      o = Lf(l).FY,
      i = (c, s, f, u) =>
        l.objs.push(u ? { k: "paddle", x: c, y: o - s, len: f, mv: u } : { k: "paddle", x: c, y: o - s, len: f });
    return (
      i(70, 330, 60),
      i(218, 330, 60),
      i(144, 640, 64, { ax: "x", A: 80, P: 6, ph: 0 }),
      i(60, 1e3, 54),
      i(228, 1e3, 54, { ax: "x", A: 30, P: 5, ph: 1 }),
      i(144, 1400, 70, { ax: "x", A: 100, P: 8, ph: 2 }),
      i(92, 1850, 50),
      i(200, 2150, 50, { ax: "x", A: 50, P: 7, ph: 0.5 }),
      l
    );
  }

function Mw(t) {
    const e = _C.pc(t);
    return ((e.name = "BOSS TEST: TURNS"), (e.bossTurns = !0), e);
  }

function mo() {
    return !!(_C.B && _C.B.bossTurns);
  }

function f5(t, e, n) {
    const l = _C._f(t),
      o = _C.Lo(_C.bn.debt3 * l),
      i = {
        name: e,
        boss: !0,
        lvl: t,
        goal: o,
        debt: o,
        ball: { weight: 1 },
        balls: 5,
        water: { resistance: 0.5 },
        noWater: !0,
        layerGap: 3,
        world: { fall: 200, waterDepth: 170.75 },
        layers: [{ T: 1, S: 0 }],
        cups: [],
        bumpers: [],
        objs: [],
      };
    return ((i[n] = !0), i);
  }

function u5(t) {
    return f5(t, "BOSS TEST: ARENA", "bossArena");
  }

function Aw(t) {
    const e = u5(t);
    return ((e.name = "LEVEL " + t + " BOSS"), e);
  }

function Yd(t, e, n) {
    return ((t.name = "LEVEL " + e), (t.lvl = e), n != null && (t.balls = n), t);
  }

function gT(t) {
    return f5(t, "BOSS TEST: SWEEP", "bossSweep");
  }

function bs() {
    return !!(_C.B && _C.B.bossArena);
  }

function yc() {
    return !!(_C.B && _C.B.bossSweep);
  }

function Tw() {
    return _C.bs() ? { h: 3, t: 3 } : { h: _C.pe.hHits, t: _C.pe.tHits };
  }

function d5(t) {
    if (!t) return !1;
    if (t.boss != null) return !!t.boss;
    try {
      const e = t.cfg && t.cfg();
      return !!(e && e.boss);
    } catch {
      return !1;
    }
  }

function Er() {
    const t = [],
      e = new Set(),
      n = (l) => {
        !l || !l.name || e.has(l.name) || (e.add(l.name), t.push(l));
      };
    n({ name: "L10 BOSS", lvl: 9, cfg: () => _C.pc(10), boss: !0 });
    for (const l of _C.Hn) _C.d5(l) && n(l);
    return t;
  }

_C.Rw = 128;
_C.Gd = 146;
_C.Hf = 48;
_C.h5 = 160;
_C.p5 = 186;
_C.y5 = 214;
_C.ni = {
      count: 6,
      stagger: 32,
      delay: 50,
      speeds: [2.2, 2.7, 3.2, 3.7, 4.3, 4.9],
      home: 0.018,
      rise: 18,
      arrive: 380,
      mouth: [-16, -10, -4, 4, 10, 16],
    };
_C.x5 = { period: [2, 2.6], tel: 0.7 };
_C.xc = { tel: 45, period: 200, spd: 4.2, n: 4, spread: 8 };

_C.E = null;
_C.Bf = _C.createSeededRng(45141);
_C.ws = null;
_C.rl = null;

function Ew() {
    if (((_C.E = null), !_C.B || !_C.B.boss)) return;
    _C.Bf = _C.createSeededRng((45141 ^ (_C.B.lvl || 10)) >>> 0);
    const t = Tw();
    _C.E = {
      hx: 144,
      hy: _C.xt - 40,
      hp: t.h,
      hHits: t.h,
      tHits: t.t,
      t: [-1, 1].map((n) => ({ side: n, hp: t.t, dead: !1, hitF: -99, bodies: [] })),
      next: Math.round(_C.pe.first * 60),
      tel: -1,
      fireF: -99,
      goo: [],
      handHP: _C.pe.handHP,
      handHitF: -99,
      dead: !1,
      deadF: 0,
      why: null,
      lost: !1,
      outF: null,
      hitF: -99,
      blockF: -99,
      flashF: -99,
      shots: 0,
      handHits: 0,
      headHits: 0,
      turn: _C.mo() ? "drop" : null,
      turnF: 0,
      awaitBoss: !1,
      wave: null,
      melt: !1,
    };
    const e = _C.on.circle(_C.E.hx, _C.E.hy, _C.pe.hr, { isStatic: !0, label: "monHead", restitution: 0.5, friction: 0.2 }, 24);
    ((e.mon = "head"), (_C.E.head = e), _C.jt.add(_C.xe, e));
    for (const n of _C.E.t) {
      for (let l = 0; l < _C.pe.tN; l++) {
        const o = Vd(n, l, 0),
          i = _C.on.circle(o.x, o.y, o.r, { isStatic: !0, label: "monTent", restitution: 0.4, friction: 0.2 }, 16);
        ((i.mon = "t" + (n.side < 0 ? 0 : 1)), (i.tent = n), n.bodies.push(i));
      }
      _C.jt.add(_C.xe, n.bodies);
    }
  }

function Vd(t, e, n) {
    const l = e / (_C.pe.tN - 1),
      o = t.side < 0 ? 24 : 264,
      i = _C.E && _C.E.intro === "scream",
      c = i ? 22 : 6,
      s = i ? 16 : 48;
    return {
      x: o - t.side * 34 * l * l + Math.sin(n / s + t.side + l * 2.6) * c * l,
      y: _C.xt + 8 - l * _C.pe.tH + (i ? Math.sin(n / 7 + t.side) * 4 * l : 0),
      r: 15 - 8 * l,
    };
  }

_C.To = () => _C.E && _C.E.tel < 0 && _C.simFrame - _C.E.fireF > 24;

function Kd(t) {
    if (!(!_C.E || !t || t.dead)) {
      ((t.hp = 0), (t.dead = !0), (t.hitF = _C.simFrame), (_C.me = Math.max(_C.me, 6)));
      for (const e of t.bodies) {
        for (let n = 0; n < 8; n++)
          _C.At.push({
            t: "spark",
            x: e.position.x,
            y: e.position.y,
            vx: (_C._() * 2 - 1) * 2,
            vy: -_C._() * 2.5,
            life: 40,
            max: 40,
          });
        _C.jt.remove(_C.xe, e);
      }
      (_C.de.push({ txt: "TENTACLE DOWN!", x: t.side < 0 ? 70 : 218, y: _C.xt - 200, f: _C.simFrame }),
        _C.playSfxCue("shatter", 0.9),
        _C.E.t.every((e) => e.dead) && _C.Bi("tentacles"));
    }
  }

function Pw(t, e) {
    if (!_C.E || _C.E.dead || _C.E.lost || e.isStatic || !(_C.cn(e) || e.isItem)) return;
    const n = e.prevVel || e.velocity;
    if (Math.hypot(n.x, n.y) < 0.8) return;
    const l = t.mon;
    if (
      ((e.monHit = e.monHit || {}),
      _C.simFrame - (e.monHit[l] == null ? -99 : e.monHit[l]) < 40 || ((e.monHit[l] = _C.simFrame), e.isItem && e.item === "acid"))
    )
      return;
    if (e.isItem && e.item === "grenade") {
      if (l === "head") {
        if (!_C.To()) {
          ((_C.E.blockF = _C.simFrame), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.playSfxCue("clink", 0.6));
          return;
        }
        (_C.de.push({ txt: "GRENADE!", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.Bi("grenade"));
        return;
      }
      const i = _C.E.t[l === "t0" ? 0 : 1];
      i && !i.dead && (_C.de.push({ txt: "GRENADE!", x: t.position.x, y: t.position.y - 16, f: _C.simFrame }), Kd(i));
      return;
    }
    if (l === "head") {
      if (!_C.To()) {
        ((_C.E.blockF = _C.simFrame), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.playSfxCue("clink", 0.6), _C.cn(e) && _C.Xv(e));
        return;
      }
      const i = e.heavy ? _C.pe.heavyHead : 1;
      ((_C.E.hp -= i),
        (_C.E.hitF = _C.simFrame),
        (_C.E.headHits += i),
        (_C.me = Math.max(_C.me, 3)),
        _C.de.push({ txt: "HEAD -" + i, x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }),
        _C.playSfxCue("crack", 0.8));
      for (let c = 0; c < 10; c++)
        _C.At.push({
          t: "spark",
          x: _C.E.hx + (_C._() * 2 - 1) * 14,
          y: _C.E.hy - 16,
          vx: (_C._() * 2 - 1) * 1.5,
          vy: -_C._() * 2,
          life: 30,
          max: 30,
        });
      ((_C.R.monHits = _C.R.monHits || []).push({ part: "head", d: i, f: _C.simFrame }), _C.E.hp <= 0 && _C.Bi("head"));
      return;
    }
    const o = _C.E.t[l === "t0" ? 0 : 1];
    o.dead ||
      (o.hp--,
      (o.hitF = _C.simFrame),
      (_C.me = Math.max(_C.me, 2)),
      _C.de.push({ txt: "-1", x: t.position.x, y: t.position.y - 16, f: _C.simFrame }),
      _C.playSfxCue("crack", 0.7),
      (_C.R.monHits = _C.R.monHits || []).push({ part: l, d: 1, f: _C.simFrame }),
      o.hp <= 0 && Kd(o));
  }

function g5(t, e) {
    if (!_C.E || _C.E.dead) return !1;
    if (Math.hypot(t - _C.E.hx, e - _C.E.hy) < _C.pe.hr + 20)
      return _C.To()
        ? !0
        : ((_C.E.blockF = _C.simFrame), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.playSfxCue("clink", 0.6), "blocked");
    for (const n of _C.E.t)
      if (!n.dead) {
        for (const l of n.bodies)
          if (Math.hypot(t - l.position.x, e - l.position.y) < (l.circleRadius || 8) + 16) return !0;
      }
    return !1;
  }

function Ow() {
    if (_C.E) {
      _C.E.melt = !0;
      for (let t = 0; t < 48; t++) {
        const e = _C._() * 6.28,
          n = 0.4 + _C._() * 1.8;
        _C.At.push({
          t: "skin",
          x: _C.E.hx + (_C._() * 2 - 1) * 22,
          y: _C.E.hy - 8 + (_C._() * 2 - 1) * 16,
          vx: Math.cos(e) * n * 0.4,
          vy: 0.6 + _C._() * 2.2,
          life: 50 + _C._() * 40,
          max: 90,
        });
      }
      for (let t = 0; t < 18; t++)
        _C.At.push({
          t: "fizz",
          x: _C.E.hx + (_C._() * 2 - 1) * 18,
          y: _C.E.hy + (_C._() * 2 - 1) * 12,
          vx: (_C._() * 2 - 1) * 0.4,
          vy: 0.8 + _C._(),
          life: 40,
          max: 40,
        });
    }
  }

function Cw(t, e, n) {
    if (!(!_C.E || _C.E.dead || _C.E.lost)) {
      for (const l of _C.E.t)
        if (
          !l.dead &&
          (l.bodies.some((o) => Math.hypot(o.position.x - t, o.position.y - e) < n + (o.circleRadius || 8)) && Kd(l),
          _C.E.dead)
        )
          return;
      if (Math.hypot(_C.E.hx - t, _C.E.hy - e) < n + _C.pe.hr) {
        if (!_C.To()) {
          ((_C.E.blockF = _C.simFrame), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.playSfxCue("clink", 0.6));
          return;
        }
        (_C.de.push({ txt: "GRENADE!", x: _C.E.hx, y: _C.E.hy - 40, f: _C.simFrame }), _C.Bi("grenade"));
      }
    }
  }

function Bi(t) {
    if (!_C.E || _C.E.dead || _C.E.lost) return;
    (t === "acid" && Ow(),
      (_C.E.dead = !0),
      (_C.E.deadF = _C.simFrame),
      (_C.E.why = t),
      (_C.E.goo = []),
      (_C.E.tel = -1),
      _C.E.head && (_C.jt.remove(_C.xe, _C.E.head), (_C.E.head = null)));
    for (const n of _C.E.t) if (!n.dead) for (const l of n.bodies) _C.jt.remove(_C.xe, l);
    const e = 2 * _C.Xt().debt;
    (_C.awardBonusMoney(e, _C.E.hx, _C.E.hy - 50, "BOSS DEFEATED!"),
      _C.E.worthPaid || ((_C.E.worthPaid = !0), (_C.ht += 25), _C.scheduleEconomySave()),
      _C.E.checkPaid || ((_C.E.checkPaid = !0), _C.H5()),
      (_C.R.boss44 = _C.R.boss44 || []).push({ why: t, v: e, f: _C.simFrame, worth: _C.ht }),
      (_C.me = 10),
      (_C.E.flashF = _C.simFrame),
      _C.playSfxCue("win"),
      typeof _C.Jr == "function" && _C.Jr(!0));
  }

function Nf(t) {
    !_C.E ||
      _C.E.dead ||
      _C.E.lost ||
      ((_C.E.lost = !0),
      (_C.E.goo = []),
      (_C.R.bossLose = _C.R.bossLose || []).push({ why: t, f: _C.simFrame, bank: _C.runBank }),
      _C.playSfxCue("lose"),
      (_C.K = { kind: "bosslose", why: t, f: _C.simFrame }),
      typeof _C.Jr == "function" && _C.Jr(!1));
  }

function Fw() {
    const t = _C.Pr.filter((e) => !e.once && (_C.si[e.id] || 0) > 0).map((e) => e.price);
    return t.length ? Math.min(...t) : 1 / 0;
  }

function gc() {
    !_C.E ||
      _C.E.dead ||
      ((_C.E.intro = "scream"),
      (_C.E.introF = _C.simFrame),
      (_C.E.next = 1e9),
      (_C.E.tel = -1),
      (_C.vt = _C.wn()),
      (_C.rn = !0),
      (_C.Ol = _C.simFrame),
      (_C.Vo = 0),
      (_C.dropState = "intro"),
      (_C.me = Math.max(_C.me, 3)),
      _C.playSfxCue("boom"));
  }

function xu() {
    !_C.E ||
      !_C.E.intro ||
      ((_C.E.intro = null),
      (_C.vt = 0),
      (_C.rn = !1),
      (_C.Vo = 0),
      _C.nt && ((_C.nt.skip = !0), (_C.nt.mode = null)),
      _C.dropState === "intro" && (_C.dropState = "aim"),
      _C.dropState === "aim" && _C._r(),
      (_C.E.next = _C.simFrame + Math.round(_C.pe.first * 60)),
      (_C.E.tel = -1),
      (_C.E.fireF = -99),
      _C.mo() && ((_C.E.turn = "drop"), (_C.E.next = 1e9), (_C.E.tel = -1), (_C.E.awaitBoss = !1), (_C.E.wave = null)));
  }

function sa() {
    _C.E && _C.E.intro && _C.xu();
  }

function Iw() {
    const t = _C.simFrame,
      e = t - (_C.E.introF || 0);
    if (((_C.rn = !0), (_C.Ol = t), (_C.Vo = 0), _C.E.intro === "scream"))
      ((_C.vt = _C.wn()),
        (_C.me = Math.max(_C.me, 1.6 + 1 * Math.abs(Math.sin(t / 2)))),
        (e === 0 || e === 18 || e === 36) && _C.playSfxCue("boom"),
        e >= 130 && ((_C.E.intro = "pan"), (_C.E.panF = t)));
    else if (_C.E.intro === "pan") {
      const n = Math.min(1, (t - _C.E.panF) / 170),
        l = n * n * (3 - 2 * n);
      ((_C.vt = _C.wn() * (1 - l)), n >= 1 && _C.xu());
    }
  }
})();
