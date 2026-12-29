// Matter.js bindings, game constants, saves, SFX & music worker bridge
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.du = du;
  _C.a5 = a5;
  _C.i5 = i5;
  _C.s5 = s5;
  _C.Ra = Ra;
  _C.p0 = p0;
  _C.pc = pc;
  _C.mo = mo;
  _C.bs = bs;
  _C.yc = yc;
  _C.d5 = d5;
  _C.Er = Er;
  _C.Ew = Ew;
  _C.Pw = Pw;
  _C.g5 = g5;
  _C.Cw = Cw;
  _C.Bi = Bi;
  _C.Nf = Nf;
  _C.gc = gc;
  _C.xu = xu;
  _C.sa = sa;
  _C.Lw = Lw;
  _C.Bw = Bw;
  _C.m5 = m5;
  _C.Wf = Wf;
  _C.Xd = Xd;
  _C.y0 = y0;
  _C._w = _w;
  _C.Yw = Yw;
  _C.S5 = S5;
  _C.R5 = R5;
  _C.Ss = Ss;
  _C.Gi = Gi;
  _C.I5 = I5;
  _C.wc = wc;
  _C.vc = vc;
  _C.kc = kc;
  _C.H5 = H5;
  _C.nh = nh;
  _C.oi = oi;
  _C.B5 = B5;
  _C.N5 = N5;
  _C.$w = $w;
  _C.W5 = W5;
  _C._5 = _5;
  _C.oh = oh;
  _C.Y5 = Y5;
  _C.lh = lh;
  _C.G5 = G5;
  _C.Ro = Ro;
  _C.Zw = Zw;
  _C.cl = cl;
  _C.e6 = e6;
  _C.le = le;
  _C._o = _o;
  _C.tn = tn;
  _C.Kf = Kf;
  _C.Cr = Cr;
  _C.n6 = n6;
  _C.Uf = Uf;
  _C.r6 = r6;
  _C.s6 = s6;
  _C.c6 = c6;
  _C.U = U;
  _C.S0 = S0;
  _C.u6 = u6;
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
  _C.G = G;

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
          ((e.friction = j5.friction), (e.frictionStatic = j5.frictionStatic)));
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
const bw = _C.Oe + "v25.l3seed";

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
    const e = _C.cl(t);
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

const Rw = 128;
_C.Gd = 146;
_C.Hf = 48;
const h5 = 160;
const p5 = 186;
const y5 = 214;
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
const x5 = { period: [2, 2.6], tel: 0.7 };
const xc = { tel: 45, period: 200, spd: 4.2, n: 4, spread: 8 };

_C.E = null;
let Bf = _C.cl(45141);
_C.ws = null;
_C.rl = null;

function Ew() {
    if (((_C.E = null), !_C.B || !_C.B.boss)) return;
    Bf = _C.cl((45141 ^ (_C.B.lvl || 10)) >>> 0);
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

_C.To = () => _C.E && _C.E.tel < 0 && _C.O - _C.E.fireF > 24;

function Kd(t) {
    if (!(!_C.E || !t || t.dead)) {
      ((t.hp = 0), (t.dead = !0), (t.hitF = _C.O), (_C.me = Math.max(_C.me, 6)));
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
      (_C.de.push({ txt: "TENTACLE DOWN!", x: t.side < 0 ? 70 : 218, y: _C.xt - 200, f: _C.O }),
        _C.U("shatter", 0.9),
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
      _C.O - (e.monHit[l] == null ? -99 : e.monHit[l]) < 40 || ((e.monHit[l] = _C.O), e.isItem && e.item === "acid"))
    )
      return;
    if (e.isItem && e.item === "grenade") {
      if (l === "head") {
        if (!_C.To()) {
          ((_C.E.blockF = _C.O), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.U("clink", 0.6));
          return;
        }
        (_C.de.push({ txt: "GRENADE!", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.Bi("grenade"));
        return;
      }
      const i = _C.E.t[l === "t0" ? 0 : 1];
      i && !i.dead && (_C.de.push({ txt: "GRENADE!", x: t.position.x, y: t.position.y - 16, f: _C.O }), Kd(i));
      return;
    }
    if (l === "head") {
      if (!_C.To()) {
        ((_C.E.blockF = _C.O), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.U("clink", 0.6), _C.cn(e) && _C.Xv(e));
        return;
      }
      const i = e.heavy ? _C.pe.heavyHead : 1;
      ((_C.E.hp -= i),
        (_C.E.hitF = _C.O),
        (_C.E.headHits += i),
        (_C.me = Math.max(_C.me, 3)),
        _C.de.push({ txt: "HEAD -" + i, x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }),
        _C.U("crack", 0.8));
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
      ((_C.R.monHits = _C.R.monHits || []).push({ part: "head", d: i, f: _C.O }), _C.E.hp <= 0 && _C.Bi("head"));
      return;
    }
    const o = _C.E.t[l === "t0" ? 0 : 1];
    o.dead ||
      (o.hp--,
      (o.hitF = _C.O),
      (_C.me = Math.max(_C.me, 2)),
      _C.de.push({ txt: "-1", x: t.position.x, y: t.position.y - 16, f: _C.O }),
      _C.U("crack", 0.7),
      (_C.R.monHits = _C.R.monHits || []).push({ part: l, d: 1, f: _C.O }),
      o.hp <= 0 && Kd(o));
  }

function g5(t, e) {
    if (!_C.E || _C.E.dead) return !1;
    if (Math.hypot(t - _C.E.hx, e - _C.E.hy) < _C.pe.hr + 20)
      return _C.To()
        ? !0
        : ((_C.E.blockF = _C.O), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.U("clink", 0.6), "blocked");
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
          ((_C.E.blockF = _C.O), _C.de.push({ txt: "BLOCKED", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.U("clink", 0.6));
          return;
        }
        (_C.de.push({ txt: "GRENADE!", x: _C.E.hx, y: _C.E.hy - 40, f: _C.O }), _C.Bi("grenade"));
      }
    }
  }

function Bi(t) {
    if (!_C.E || _C.E.dead || _C.E.lost) return;
    (t === "acid" && Ow(),
      (_C.E.dead = !0),
      (_C.E.deadF = _C.O),
      (_C.E.why = t),
      (_C.E.goo = []),
      (_C.E.tel = -1),
      _C.E.head && (_C.jt.remove(_C.xe, _C.E.head), (_C.E.head = null)));
    for (const n of _C.E.t) if (!n.dead) for (const l of n.bodies) _C.jt.remove(_C.xe, l);
    const e = 2 * _C.Xt().debt;
    (_C.hl(e, _C.E.hx, _C.E.hy - 50, "BOSS DEFEATED!"),
      _C.E.worthPaid || ((_C.E.worthPaid = !0), (_C.ht += 25), _C.Ee()),
      _C.E.checkPaid || ((_C.E.checkPaid = !0), _C.H5()),
      (_C.R.boss44 = _C.R.boss44 || []).push({ why: t, v: e, f: _C.O, worth: _C.ht }),
      (_C.me = 10),
      (_C.E.flashF = _C.O),
      _C.U("win"),
      typeof _C.Jr == "function" && _C.Jr(!0));
  }

function Nf(t) {
    !_C.E ||
      _C.E.dead ||
      _C.E.lost ||
      ((_C.E.lost = !0),
      (_C.E.goo = []),
      (_C.R.bossLose = _C.R.bossLose || []).push({ why: t, f: _C.O, bank: _C.Q }),
      _C.U("lose"),
      (_C.K = { kind: "bosslose", why: t, f: _C.O }),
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
      (_C.E.introF = _C.O),
      (_C.E.next = 1e9),
      (_C.E.tel = -1),
      (_C.vt = _C.wn()),
      (_C.rn = !0),
      (_C.Ol = _C.O),
      (_C.Vo = 0),
      (_C.yt = "intro"),
      (_C.me = Math.max(_C.me, 3)),
      _C.U("boom"));
  }

function xu() {
    !_C.E ||
      !_C.E.intro ||
      ((_C.E.intro = null),
      (_C.vt = 0),
      (_C.rn = !1),
      (_C.Vo = 0),
      _C.nt && ((_C.nt.skip = !0), (_C.nt.mode = null)),
      _C.yt === "intro" && (_C.yt = "aim"),
      _C.yt === "aim" && _C._r(),
      (_C.E.next = _C.O + Math.round(_C.pe.first * 60)),
      (_C.E.tel = -1),
      (_C.E.fireF = -99),
      _C.mo() && ((_C.E.turn = "drop"), (_C.E.next = 1e9), (_C.E.tel = -1), (_C.E.awaitBoss = !1), (_C.E.wave = null)));
  }

function sa() {
    _C.E && _C.E.intro && _C.xu();
  }

function Iw() {
    const t = _C.O,
      e = t - (_C.E.introF || 0);
    if (((_C.rn = !0), (_C.Ol = t), (_C.Vo = 0), _C.E.intro === "scream"))
      ((_C.vt = _C.wn()),
        (_C.me = Math.max(_C.me, 1.6 + 1 * Math.abs(Math.sin(t / 2)))),
        (e === 0 || e === 18 || e === 36) && _C.U("boom"),
        e >= 130 && ((_C.E.intro = "pan"), (_C.E.panF = t)));
    else if (_C.E.intro === "pan") {
      const n = Math.min(1, (t - _C.E.panF) / 170),
        l = n * n * (3 - 2 * n);
      ((_C.vt = _C.wn() * (1 - l)), n >= 1 && _C.xu());
    }
  }

function Lw() {
    if (!_C.E || _C.E.dead || _C.E.lost) return;
    ((_C.E.turn = "boss"), (_C.E.turnF = _C.O), (_C.E.awaitBoss = !1));
    const t = _C.ni.mouth.slice();
    for (let e = t.length - 1; e > 0; e--) {
      const n = (Bf() * (e + 1)) | 0,
        [l, o] = [t[e], t[n]];
      ((t[e] = o), (t[n] = l));
    }
    ((_C.E.wave = { launched: 0, next: 1e9, ready: null, cam: "down", mouth: t }),
      (_C.Cl = !1),
      (_C.rn = !0),
      (_C.Ol = _C.O),
      (_C.yt = "aim"));
  }

function Dw() {
    !_C.E ||
      _C.E.dead ||
      _C.E.lost ||
      ((_C.E.turn = "drop"),
      (_C.E.turnF = _C.O),
      (_C.E.wave = null),
      (_C.E.tel = -1),
      (_C.E.next = 1e9),
      (_C.rn = !1),
      (_C.Cl = !1),
      _C.Kt > 0 || _C.Me.length ? ((_C.yt = "aim"), _C._r()) : (_C.yt = "wait"));
  }

function Hw(t) {
    const e = _C.E.wave;
    if (e) {
      if (e.cam === "down") {
        if (_C.vt < _C.wn() - 12) return;
        e.ready == null && ((e.ready = t), (e.next = t + 12));
      }
      if (e.launched < _C.ni.count && t >= e.next) {
        const n = _C.ni.speeds[e.launched],
          l = _C.E.hx + (e.mouth[e.launched % e.mouth.length] || 0),
          o = _C.E.hy - _C.pe.hr - 6;
        (_C.E.goo.push({
          x: l,
          y: o,
          vx: 0,
          vy: -_C.ni.rise,
          r: _C.pe.gooR,
          f: t,
          home: !1,
          ascent: !0,
          rise: _C.ni.rise,
          arrive: _C.ni.arrive,
          spd: n,
          turn: _C.ni.home,
        }),
          e.launched++,
          (e.next = t + _C.ni.stagger),
          _C.E.shots++,
          (_C.E.fireF = t),
          _C.U("pop", 0.8),
          e.launched === 1 && (e.cam = "up"));
        for (let i = 0; i < 8; i++)
          _C.At.push({
            t: "fizz",
            x: l + (_C._() * 2 - 1) * 8,
            y: o,
            vx: (_C._() * 2 - 1) * 0.8,
            vy: -_C._() * 1.5,
            life: 30,
            max: 30,
          });
      }
      e.launched >= _C.ni.count && !_C.E.goo.length && Dw();
    }
  }

function Bw() {
    if (!_C.E) return;
    const t = _C.O;
    for (const n of _C.E.t)
      n.dead ||
        n.bodies.forEach((l, o) => {
          const i = Vd(n, o, t);
          _C.ot.setPosition(l, { x: i.x, y: i.y });
        });
    if (_C.E.intro) {
      Iw();
      return;
    }
    if (_C.E.dead) {
      const n = t - _C.E.deadF;
      if (((_C.rn = !0), (_C.Ol = t), (_C.vt += (_C.wn() - _C.vt) * 0.08), n < 150 && n % 5 === 0)) {
        const l = _C.E.hx + (_C._() * 2 - 1) * 120,
          o = _C.E.hy - _C._() * 170;
        for (let i = 0; i < 12; i++) {
          const c = _C._() * 6.28;
          _C.At.push({
            t: i % 3 ? "spark" : "coin",
            x: l,
            y: o,
            vx: Math.cos(c) * (1 + _C._() * 2),
            vy: Math.sin(c) * (1 + _C._() * 2) - 1,
            life: 40 + _C._() * 30,
            max: 70,
          });
        }
        (_C.Ha(l, o, 6), (_C.me = Math.max(_C.me, 4)), n % 20 === 0 && _C.U("pop", 0.7));
      }
      ((n === 40 || n === 90 || n === 140) && (_C.E.flashF = t), n === _C.pe.winF && !_C.K && (_C.K = { kind: "bosswin", f: t }));
      return;
    }
    if (_C.E.lost || _C.K) return;
    if (!(_C.yt === "wait" && _C.Kt <= 0 && !_C.Me.length && !_C.Pa())) _C.E.outF = null;
    else if ((_C.E.outF == null && (_C.E.outF = t), !_C.He)) {
      if (_C.Q < Fw()) {
        _C.Nf("broke");
        return;
      }
      if (t - _C.E.outF >= _C.pe.idle) {
        _C.K = { kind: "bossidle", f: t };
        return;
      }
    }
    if (_C.mo()) _C.E.turn === "boss" && Hw(t);
    else if (_C.yc()) Nw(t);
    else {
      const n = _C.bs() ? x5.period : _C.pe.period,
        l = _C.bs() ? x5.tel : _C.pe.tel;
      if ((_C.E.tel < 0 && t >= _C.E.next && (_C.E.tel = t), _C.E.tel >= 0 && t - _C.E.tel >= l * 60)) {
        ((_C.E.tel = -1), (_C.E.fireF = t), _C.E.shots++, (_C.E.next = t + Math.round(60 * (n[0] + Bf() * (n[1] - n[0])))));
        const o = _C.pe.gooG,
          i = _C.E.hy - _C.pe.hr - 6,
          c = i - _C.Re + 30,
          s = -Math.sqrt(2 * o * c),
          f = i - _C.Re,
          u = (-s - Math.sqrt(Math.max(0, s * s - 2 * o * f))) / o,
          d = ((_C.et.x - _C.E.hx) / u) * (0.92 + Bf() * 0.16);
        (_C.E.goo.push({ x: _C.E.hx, y: i, vx: d, vy: s, r: _C.pe.gooR, f: t }), _C.U("pop", 0.8));
        for (let h = 0; h < 8; h++)
          _C.At.push({
            t: "fizz",
            x: _C.E.hx + (_C._() * 2 - 1) * 8,
            y: i,
            vx: (_C._() * 2 - 1) * 0.8,
            vy: -_C._() * 1.5,
            life: 30,
            max: 30,
          });
      }
    }
    for (const n of _C.E.goo)
      if (
        (t % 2 === 0 &&
          _C.At.push({ t: "fizz", x: n.x + (_C._() * 2 - 1) * 3, y: n.y + n.r * 0.6, vx: 0, vy: 0.3, life: 18, max: 18 }),
        _C.m5(n, t),
        _C.E.lost)
      )
        return;
    _C.E.goo = _C.E.goo.filter((n) => !n.dead);
  }

function Ud(t) {
    _C.ig();
    const e = [
      [0, 0],
      [0, -t.r],
      [0, t.r],
      [-t.r, 0],
      [t.r, 0],
      [-t.r * 0.71, -t.r * 0.71],
      [t.r * 0.71, -t.r * 0.71],
      [-t.r * 0.71, t.r * 0.71],
      [t.r * 0.71, t.r * 0.71],
    ];
    for (const [n, l] of e) {
      const o = _C.yl(t.x + n, t.y + l);
      if (o) return o;
    }
    return null;
  }

function Nw(t) {
    if (
      (_C.E.tel < 0 && t >= _C.E.next && ((_C.E.tel = t), (_C.E.sweepDir = Bf() < 0.5 ? -1 : 1)), _C.E.tel >= 0 && t - _C.E.tel >= xc.tel)
    ) {
      ((_C.E.tel = -1), (_C.E.fireF = t), _C.E.shots++, (_C.E.next = t + xc.period));
      const e = _C.E.sweepDir || 1,
        n = e < 0 ? _C.S + 14 : -14,
        l = _C.Re,
        o = xc.n;
      for (let i = 0; i < o; i++) {
        const c = l + (i - (o - 1) / 2) * xc.spread;
        _C.E.goo.push({ x: n, y: c, vx: e * xc.spd, vy: 0, r: _C.pe.gooR, f: t, home: !1, sweep: !0, spd: xc.spd });
      }
      _C.U("pop", 0.8);
      for (let i = 0; i < 8; i++)
        _C.At.push({
          t: "fizz",
          x: n,
          y: l + (_C._() * 2 - 1) * 12,
          vx: e * (0.4 + _C._()),
          vy: (_C._() * 2 - 1) * 0.8,
          life: 30,
          max: 30,
        });
    }
  }

function m5(t, e) {
    if (t.ascent) {
      if (((t.y -= t.rise || 18), t.y <= (t.arrive || 380))) {
        ((t.ascent = !1), (t.home = !0));
        const l = t.spd || 3,
          o = Math.atan2(_C.Re - t.y, _C.et.x - t.x);
        ((t.vx = Math.cos(o) * l), (t.vy = Math.sin(o) * l));
      }
      _C.Wf(t);
      return;
    }
    if (t.sweep) {
      if (((t.x += t.vx), t.x < -40 || t.x > _C.S + 40)) {
        t.dead = !0;
        return;
      }
      if (_C.Wf(t)) return;
      const l = typeof Ud == "function" ? Ud(t) : null;
      if (l) {
        b5(t, l);
        return;
      }
      if (_C.E && Math.abs(t.x - _C.et.x) < 18 && t.y > _C.Re - 28 && t.y < _C.Re + 16) {
        if (
          ((t.dead = !0),
          _C.E.handHP--,
          _C.E.handHits++,
          (_C.E.handHitF = e),
          (_C.me = Math.max(_C.me, 8)),
          _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: e }),
          _C.U("shatter", 0.6),
          _C.Ot.vib && navigator.vibrate)
        )
          try {
            navigator.vibrate(80);
          } catch {}
        _C.E.handHP <= 0 && _C.Nf("hits");
      }
      return;
    }
    if (t.home) {
      const l = Math.atan2(_C.Re - t.y, _C.et.x - t.x),
        o = Math.atan2(t.vy, t.vx);
      let i = l - o;
      for (; i > Math.PI;) i -= Math.PI * 2;
      for (; i < -Math.PI;) i += Math.PI * 2;
      const c = o + Math.max(-(t.turn || 0.032), Math.min(t.turn || 0.032, i)),
        s = t.spd || Math.hypot(t.vx, t.vy) || 3;
      ((t.vx = Math.cos(c) * s), (t.vy = Math.sin(c) * s));
    } else t.vy += _C.pe.gooG;
    const n = Math.max(1, Math.ceil(Math.hypot(t.vx, t.vy) / 4));
    for (let l = 0; l < n; l++) {
      if (
        ((t.x += t.vx / n),
        (t.y += t.vy / n),
        t.x < t.r && ((t.x = t.r), (t.vx = Math.abs(t.vx))),
        t.x > _C.S - t.r && ((t.x = _C.S - t.r), (t.vx = -Math.abs(t.vx))),
        t.y < -40)
      ) {
        t.dead = !0;
        return;
      }
      if (_C.Wf(t)) return;
      if (_C.E && Math.abs(t.x - _C.et.x) < 18 && t.y > _C.Re - 28 && t.y < _C.Re + 16) {
        if (
          ((t.dead = !0),
          _C.E.handHP--,
          _C.E.handHits++,
          (_C.E.handHitF = e),
          (_C.me = Math.max(_C.me, 8)),
          _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: e }),
          _C.U("shatter", 0.6),
          _C.Ot.vib && navigator.vibrate)
        )
          try {
            navigator.vibrate(80);
          } catch {}
        _C.E.handHP <= 0 && _C.Nf("hits");
        return;
      }
      const o = Ud(t);
      if (o) {
        b5(t, o);
        return;
      }
      if (t.y > _C.xt - t.r) {
        ((t.dead = !0),
          gu(t.x, t.y),
          (_C.R.gooDestroy = _C.R.gooDestroy || []).push({ f: _C.O, x: +t.x.toFixed(1), y: +t.y.toFixed(1), kind: "floor" }));
        return;
      }
    }
  }

function gu(t, e) {
    for (let n = 0; n < 22; n++) {
      const l = _C._() * 6.28,
        o = 0.3 + _C._() * 1.1;
      _C.At.push({
        t: "poof",
        x: t + (_C._() * 2 - 1) * 6,
        y: e + (_C._() * 2 - 1) * 6,
        vx: Math.cos(l) * o,
        vy: Math.sin(l) * o - 0.25,
        life: 28 + _C._() * 22,
        max: 50,
        s: 3 + _C._() * 5,
      });
    }
    for (let n = 0; n < 10; n++)
      _C.At.push({
        t: "smoke",
        x: t + (_C._() * 2 - 1) * 8,
        y: e + (_C._() * 2 - 1) * 6,
        vx: (_C._() * 2 - 1) * 0.5,
        vy: -0.25 - _C._() * 0.5,
        life: 36 + _C._() * 24,
        max: 70,
      });
    (_C.U("pop", 0.9), (_C.me = Math.max(_C.me, 3)));
  }

function Wf(t) {
    if (!t || t.dead) return !1;
    for (const e of _C.Wt) {
      if (!e || e.dissolved || e.acidGone) continue;
      const n = e.circleRadius || _C.Et;
      if (Math.hypot(e.position.x - t.x, e.position.y - t.y) < t.r + n) return (_C.Xd(t, e), !0);
    }
    for (const e of _C.On) {
      if (!e || e.burstF != null) continue;
      const n = e.circleRadius || _C.Et;
      if (Math.hypot(e.position.x - t.x, e.position.y - t.y) < t.r + n) return (Ww(t, e), !0);
    }
    return !1;
  }

function Xd(t, e) {
    t.dead = !0;
    const n = (t.x + e.position.x) / 2,
      l = (t.y + e.position.y) / 2;
    (gu(n, l),
      _C.Hs(e, "cancel"),
      (_C.R.gooCancel = _C.R.gooCancel || []).push({ f: _C.O, x: +n.toFixed(1), y: +l.toFixed(1), no: e.no }));
  }

function Ww(t, e) {
    t.dead = !0;
    const n = (t.x + e.position.x) / 2,
      l = (t.y + e.position.y) / 2;
    gu(n, l);
    const o = _C.On.indexOf(e);
    o >= 0 && _C.On.splice(o, 1);
    try {
      _C.jt.remove(_C.xe, e);
    } catch {}
    ((e.burstF = _C.O),
      (e.fizzled = !0),
      (e.cancelled = !0),
      (_C.R.gooDestroy = _C.R.gooDestroy || []).push({ f: _C.O, x: +n.toFixed(1), y: +l.toFixed(1), item: e.item || "item" }));
  }

function b5(t, e) {
    t.dead = !0;
    const n = t.x,
      l = t.y;
    gu(n, l);
    const o = { f: _C.O, x: +n.toFixed(1), y: +l.toFixed(1), kind: "none" };
    if (!e) {
      (_C.R.gooDestroy = _C.R.gooDestroy || []).push(o);
      return;
    }
    if (e[0] === "obj") {
      const i = e[1];
      ((o.kind = (i && i.k) || "obj"), i && !i.gone && typeof _C.Ds == "function" && _C.Ds(i, "goo"));
    } else if (e[0] === "bump") {
      const i = e[1];
      if (((o.kind = "bump"), i && !i.gone && ((i.gone = !0), i.body)))
        try {
          _C.jt.remove(_C.xe, i.body);
        } catch {}
    } else if (e[0] && e[0].kind === "floor") o.kind = "floor";
    else if (e[0] && e[0].kind === "pane") {
      const i = e[0];
      o.kind = "pane";
      const c =
        _C.Fe.find((s) => s.pane === i.pane && s.alive && n >= s.x0 - 1 && n <= s.x1 + 1) ||
        _C.Fe.find((s) => s.pane === i.pane && s.alive);
      c &&
        _C.l1(
          c,
          n,
          { label: "goo", position: { x: n, y: l }, velocity: { x: t.vx || 0, y: t.vy || 0 } },
          { x: t.vx || 0, y: t.vy || 0 },
          "goo",
        );
    } else if (e[0] && e[0].kind === "cup") {
      const i = e[0],
        c = _C.Nt[i.ci];
      if (((o.kind = "cup"), c && c.body && !c.gone && typeof _C.e1 == "function")) {
        const s = _C.Nr(c, n, l);
        _C.e1(i.ci, Math.max(c.HP || 1, c.damage || 0) + 99, s.x, s.y, 24, { x: n, y: l }, 4, "goo");
      }
    }
    (_C.R.gooDestroy = _C.R.gooDestroy || []).push(o);
  }

function mT(t, e) {
    if (!e) {
      _C.y0(t, null);
      return;
    }
    if (e[0] === "obj") {
      _C.y0(t, e[1]);
      return;
    }
    if (e[0] === "bump") {
      _C.y0(t, e[1], "bump");
      return;
    }
    const n = e[0];
    if (n && n.kind === "pane") {
      _C.y0(t, { pane: n.pane }, "pane");
      return;
    }
    if (n && n.kind === "cup") {
      _C.y0(t, { ci: n.ci }, "cup");
      return;
    }
    _C.y0(t, null);
  }

function y0(t, e, n) {
    let l = t.y,
      o = n || (e && e.k) || "none";
    if ((!n || n === "obj") && e && !e.gone && e.k) {
      e.hitF = _C.O;
      const i = e.body ? e.body.bounds : null;
      (i && t.x >= i.min.x - t.r && t.x <= i.max.x + t.r && (l = i.max.y + 1.5), e.a0 == null && (e.a0 = _C.Fh(e)));
      const c = (e.a0 || 1) * 0.25;
      ((e.eatA = (e.eatA || 0) + c),
        e.hp ? _C.Ls(e, e.hp * 0.25, t.x, t.y, "acid") : ((e.acidDirty = !0), _C.Ox()),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: e.k, f: _C.O }));
    } else if (n === "bump" && e && !e.gone)
      (e.a0 == null && ((e.a0 = _C.rg(e)), (e.eatA = 0), (e.sc = 1), (e.pits = [])),
        (e.eatA = (e.eatA || 0) + (e.a0 || 1) * 0.25),
        (e.acidDirty = !0),
        _C.sg(),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "bump", f: _C.O }));
    else if (n === "pane" && e && e.pane != null) {
      const i = e.pane,
        c = _C.$t[i],
        s =
          _C.Fe.find((f) => f.pane === i && f.alive && t.x >= f.x0 - 1 && t.x <= f.x1 + 1) ||
          _C.Fe.find((f) => f.pane === i && f.alive);
      c &&
        s &&
        ((s.damage += (c.HP || 1) * 0.25),
        (s.hitF = _C.O),
        typeof _C.Dc == "function" && _C.Dc(s, t.x, 8 + 40 * Math.min(1, s.damage / Math.max(1, c.HP))),
        s.damage >= c.HP - 1e-9 &&
          _C.Ic.push({
            seg: s,
            ix: t.x,
            hitter: { label: "goo", position: { x: t.x, y: t.y }, velocity: { x: t.vx || 0, y: t.vy || 0 } },
            pv: { x: t.vx || 0, y: t.vy || 0 },
            cause: "acid",
          }),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "pane", i, f: _C.O }));
    } else if (n === "cup" && e && e.ci != null) {
      const i = _C.Nt[e.ci];
      if (i && i.body && !i.gone && !i.dead) {
        const c = _C.Nr(i, t.x, t.y);
        (_C.e1(e.ci, i.HP * 0.25, c.x, c.y, 14, { x: t.x, y: t.y }, 1.5, "acid"),
          (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "cup", ci: e.ci, f: _C.O }));
      }
    }
    for (let i = 0; i < _C.ms.n; i++) {
      const c = _C._() * 6.28,
        s = 0.4 + _C._() * 1.6;
      _C.Kn.push({
        up: !0,
        x: t.x + (_C._() * 2 - 1) * 7,
        y: l + _C._() * 4,
        vx: Math.cos(c) * s * _C.ms.spread,
        vy: -_C._() * _C.ms.rise,
        budget: _C.ms.cells,
        life: Math.round(_C.ms.life[0] + _C._() * (_C.ms.life[1] - _C.ms.life[0])),
        life0: 80,
        dir: _C._() < 0.5 ? -1 : 1,
        water: !1,
      });
    }
    for (let i = 0; i < 10; i++) {
      const c = _C._() * 6.28;
      _C.At.push({ t: "skin", x: t.x, y: t.y, vx: Math.cos(c) * 1.5, vy: Math.sin(c) * 1.5, life: 24, max: 24 });
    }
    ((_C.R.gooSplat = _C.R.gooSplat || []).push({ k: o, f: _C.O }), _C.U("fizz"));
  }

function _w() {
    const t = _C.E,
      e = _C.O,
      n = t.dead ? e - t.deadF : 0,
      l = t.dead ? Math.max(0, 1 - n / 150) : 1;
    if (l <= 0 && !t.goo.length) return;
    const o = (g, b, m, k, v) => {
        ((_C.a.fillStyle = g), _C.a.fillRect(Math.round(b * 2) / 2, Math.round(m * 2) / 2, k, v));
      },
      i = (g, b, m, k) => {
        ((_C.a.fillStyle = k), _C.a.beginPath(), _C.a.arc(g, b, m, 0, 7), _C.a.fill());
      };
    (_C.a.save(), (_C.a.globalAlpha = l));
    const c = t.dead && t.why === "acid",
      s = t.dead ? n * (c ? 0.55 : 0.25) : 0;
    _C.a.translate(0, s);
    for (const g of t.t) {
      if (g.dead) continue;
      const b = e - g.hitF < 6;
      for (let k = 0; k < _C.pe.tN; k++) {
        const v = Vd(g, k, e);
        (i(v.x, v.y + 1.5, v.r, "rgb(30,14,40)"),
          i(v.x, v.y, v.r, b ? "#fff" : "rgb(96,48,120)"),
          i(v.x - v.r * 0.25, v.y - v.r * 0.3, v.r * 0.55, b ? "#fff" : "rgb(140,80,160)"),
          k % 2 === 0 &&
            (i(v.x + g.side * v.r * 0.45, v.y + v.r * 0.2, Math.max(1.2, v.r * 0.22), "rgb(230,170,200)"),
            i(v.x + g.side * v.r * 0.45, v.y + v.r * 0.2, Math.max(0.6, v.r * 0.1), "rgb(120,50,90)")));
      }
      const m = t.tHits || _C.pe.tHits;
      for (let k = 0; k < m; k++)
        o(
          k < g.hp ? "rgb(240,90,110)" : "rgba(60,60,70,0.8)",
          (g.side < 0 ? 24 : 264) - m * 2.5 + k * 5,
          _C.xt - _C.pe.tH - 18,
          4,
          2,
        );
    }
    const f = t.hx,
      u = t.hy,
      d = _C.pe.hr,
      h = t.tel >= 0 ? (e - t.tel) / (_C.pe.tel * 60) : 0,
      y = e - t.hitF < 8,
      x = e - t.blockF < 10;
    if (!t.dead || n < 150) {
      (i(f, u + 2, d + 1, "rgb(24,10,30)"),
        i(f, u, d, y ? "#fff" : "rgb(110,54,132)"),
        i(f - 7, u - 8, d * 0.55, y ? "#fff" : "rgb(150,90,170)"));
      for (const C of [-1, 1])
        (i(f + C * d * 0.8, u - d * 0.6, 4, "rgb(110,54,132)"),
          i(f + C * d * 0.8, u - d * 0.6 - 2, 2, "rgb(250,220,120)"));
      const g = f,
        b = u - 8,
        m = Math.max(-4, Math.min(4, (_C.et.x - f) / 30));
      if (c) {
        const C = Math.min(1, n / 90);
        for (let H = 0; H < 22; H++) {
          const I = (n * 1.4 + H * 17) % 78;
          i(
            f + ((H * 37) % 40) - 20,
            u - 6 + I,
            2 + (H % 3) + C,
            `rgba(120,240,80,${0.45 + 0.35 * Math.sin(e / 4 + H)})`,
          );
        }
        (o(`rgba(80,200,60,${0.45 + 0.25 * C})`, f - 18 - C * 14, u + d - 1, 36 + C * 28, 3 + C * 5),
          n % 3 === 0 &&
            _C.At.push({
              t: "skin",
              x: f + (_C._() * 2 - 1) * 16,
              y: u + 8,
              vx: (_C._() * 2 - 1) * 0.3,
              vy: 0.8 + _C._() * 1.2,
              life: 36,
              max: 36,
            }));
      }
      t.dead
        ? ((_C.a.strokeStyle = "rgb(20,8,20)"),
          (_C.a.lineWidth = 2),
          _C.a.beginPath(),
          _C.a.moveTo(g - 5, b - 5),
          _C.a.lineTo(g + 5, b + 5),
          _C.a.moveTo(g + 5, b - 5),
          _C.a.lineTo(g - 5, b + 5),
          _C.a.stroke())
        : (i(g, b, 8, "rgb(250,246,230)"),
          i(g + m, b - 2, 4, h > 0 ? "rgb(120,240,80)" : "rgb(200,30,40)"),
          i(g + m, b - 2, 1.8, "rgb(10,10,10)"),
          o("rgb(60,20,70)", g - 9, b - 10, 18, 2));
      const k = t.intro === "scream",
        v = k ? 24 : 14 + h * 6,
        A = k ? 16 : t.tel >= 0 ? 4 + h * 6 : 3;
      (o("rgb(30,8,30)", f - v / 2, u + 6, v, A),
        (t.tel >= 0 || k) &&
          o(
            `rgba(120,240,80,${k ? 0.55 + 0.35 * Math.sin(e / 3) : 0.4 + 0.5 * h})`,
            f - v / 2 + 2,
            u + 7,
            v - 4,
            Math.max(1, A - 2),
          ));
      for (let C = -v / 2 + 2; C < v / 2 - 1; C += 4) o("rgb(250,246,230)", f + C, u + 6, 2, 2);
      if (k) for (let C = -v / 2 + 3; C < v / 2 - 1; C += 5) o("rgb(250,246,230)", f + C, u + 6 + A - 3, 2, 2);
      if (k) {
        const C = 3.2 + 0.4 * Math.sin(e / 4);
        _C.G("ROAR", f, u - d - 28, C, "rgb(255,230,120)", 1);
      }
      (!_C.To() &&
        !t.dead &&
        ((_C.a.strokeStyle = `rgba(140,255,120,${x ? 0.9 : 0.35 + 0.2 * Math.sin(e / 4)})`),
        (_C.a.lineWidth = 1.5),
        _C.a.beginPath(),
        _C.a.arc(f, u, d + 5, 0, 7),
        _C.a.stroke()),
        t.tel >= 0 && e % 10 < 6 && _C.G("!", f, u - d - 22, 3, "rgb(140,255,120)", 1));
      const T = t.hHits || _C.pe.hHits;
      for (let C = 0; C < T; C++)
        o(C < t.hp ? "rgb(240,90,110)" : "rgba(60,60,70,0.8)", f - T * 3 + C * 6, u - d - 10, 5, 2.5);
    }
    _C.a.restore();
    for (const g of t.goo)
      (i(g.x, g.y + 1, g.r, "rgb(30,70,20)"),
        i(g.x, g.y, g.r, "rgb(110,220,60)"),
        i(g.x - 3, g.y - 3, g.r * 0.4, "rgb(200,255,160)"),
        i(g.x + 2, g.y + g.r - 2, 2, "rgb(80,180,40)"));
  }

function Yw() {
    const t = _C.E,
      e = _C.O;
    if ((_C.a.save(), _C.a.setTransform(2, 0, 0, 2, 0, 0), !t.dead)) {
      const y = t.t.map((x) => (x.dead ? "X" : x.hp)).join(" / ");
      _C.G("BOSS HEAD " + Math.max(0, t.hp) + " TENTACLES " + y, _C.S / 2, 52, 1.5, "rgb(230,180,236)", 1);
    }
    const n = 68,
      l = 1.25,
      o = _C.wt("HAND", l),
      i = 5,
      c = _C.pe.handHP * 14 - 4,
      s = o + i + c,
      f = (_C.S - s) / 2,
      u = f + o + i;
    ((_C.a.fillStyle = "rgba(5,6,10,0.82)"),
      _C.a.fillRect(f - 5, n - 3, s + 10, 14),
      _C.G("HAND", f + o / 2, n + 3, l, "rgb(200,210,214)", 1));
    for (let y = 0; y < _C.pe.handHP; y++) {
      const x = u + y * 14,
        g = n,
        b = y < t.handHP,
        m = b ? "rgb(240,70,90)" : "rgba(70,70,80,0.9)";
      ((_C.a.fillStyle = m),
        _C.a.fillRect(x + 1, g, 3, 2),
        _C.a.fillRect(x + 6, g, 3, 2),
        _C.a.fillRect(x, g + 1, 10, 3),
        _C.a.fillRect(x + 1, g + 4, 8, 2),
        _C.a.fillRect(x + 3, g + 6, 4, 2),
        b && ((_C.a.fillStyle = "rgb(255,200,210)"), _C.a.fillRect(x + 2, g + 1, 2, 1)));
    }
    let d = null;
    if (_C.mo() && !t.intro && !t.dead && !t.lost && t.turn) {
      const y = t.turn === "boss" ? "BOSS ATTACK" : "YOUR DROP",
        x = t.turn === "boss" ? "rgb(230,180,236)" : _C.tt,
        g = 2,
        b = _C.wt(y, g),
        m = _C.S / 2 - b / 2,
        k = Rw;
      ((_C.a.fillStyle = "rgba(5,6,10,0.82)"),
        _C.a.fillRect(m - 5, k - 2, b + 10, 14),
        _C.G(y, m + b / 2, k, g, x, 1),
        (d = { lab: y, x: m - 5, y: k - 2, w: b + 10, h: 14, cx: _C.S / 2 }));
    }
    const h = { bossY: h5, defY: p5, acidY: y5, h: 20 };
    _C.rl = {
      hand: { x: f, y: n + 3, s: 1.25, str: "HAND", w: o, h: 5 * 1.5 },
      hearts: Array.from({ length: _C.pe.handHP }, (y, x) => ({ x: u + x * 14, y: n, w: 10, h: 8 })),
      boss: { y: 52, s: 1.5, h: 5 * 1.5 },
      hy: n,
      block: { x: f - 5, y: n - 3, w: s + 10, h: 14, cx: _C.S / 2 },
      banner: d,
      win: h,
      spr: { x: 84, y: 0, w: 91, h: 117 },
      hitY: _C.Re + _C.Hf,
      hudMsgY: _C.Gd,
    };
    for (const y of t.goo) {
      if (y.y < _C.vt + _C.X - 130) continue;
      const x = _C.at(y.x, 10, _C.S - 10),
        g = 0.6 + 0.4 * Math.sin(e / 3);
      ((_C.a.fillStyle = `rgba(120,240,80,${g})`),
        _C.a.fillRect(x - 5, _C.X - 128, 10, 3),
        _C.a.fillRect(x - 3, _C.X - 131, 6, 3),
        _C.a.fillRect(x - 1, _C.X - 134, 2, 3),
        _C.G(Math.round((y.y - _C.vt - _C.X + 130) / 10) + "", x, _C.X - 122, 1, "rgb(150,255,120)", g));
    }
    if (
      (e - t.handHitF < 10 &&
        ((_C.a.fillStyle = `rgba(255,40,40,${0.35 * (1 - (e - t.handHitF) / 10)})`), _C.a.fillRect(0, 0, _C.S, _C.X)),
      t.flashF >= 0 &&
        e - t.flashF < 8 &&
        ((_C.a.fillStyle = `rgba(255,255,255,${0.6 * (1 - (e - t.flashF) / 8)})`), _C.a.fillRect(0, 0, _C.S, _C.X)),
      t.intro)
    ) {
      const y = 0.75 + 0.25 * Math.sin(e / 7),
        x = { x: _C.S - 60, y: 10, w: 52, h: 20 };
      ((_C.a.fillStyle = "rgba(0,0,0,0.75)"),
        _C.a.fillRect(x.x, x.y, x.w, x.h),
        (_C.a.fillStyle = `rgba(246,214,120,${y})`),
        _C.a.fillRect(x.x, x.y, x.w, 1),
        _C.a.fillRect(x.x, x.y + x.h - 1, x.w, 1),
        _C.a.fillRect(x.x, x.y, 1, x.h),
        _C.a.fillRect(x.x + x.w - 1, x.y, 1, x.h),
        _C.G("SKIP", x.x + x.w / 2, x.y + 5, 2, _C.tt, y),
        (_C.ws = x));
    }
    if (t.dead && e - t.deadF < _C.pe.winF) {
      const y = e - t.deadF,
        x = y < 10 ? 1 + (0.2 * (10 - y)) / 10 : 1;
      (_C.G("BOSS", _C.S / 2, h5, 4 * x, "rgb(255,220,120)", 1),
        _C.G("DEFEATED!", _C.S / 2, p5, 4 * x, "rgb(255,220,120)", 1),
        t.why === "acid" && _C.G("ACID TO THE FACE!", _C.S / 2, y5, 2, "rgb(150,255,120)", 1));
    }
    _C.a.restore();
  }

_C.mc = { at: 10, p: 0.1, scale: 0.9, A: 70, P: 3.85 };
_C.Tl = {
      at: 4,
      p0: 0.45,
      p1: 0.6,
      nRamp: 36,
      pLen: 0.05,
      hMin: 60,
      hMax: 233.5,
      res: 0.5,
      floatP: 0.5,
      geyserP: 0.4,
      geyserAt: 8,
    };
_C.Ni = { at: 7, chance: 0.3, each: 0.6, A: [6, 18], P: [4, 7] };
_C.Rl = { lift: 1.1, on: 2.2, off: 1.6, w: 22, tel: 0.8, airLift: 1.25, airH: 60, spray: 3, bulge: 0.22 };
_C.sl = {
      pane: { cost: 1, at: 1, cap: 6, w: 1.1 },
      target: { cost: 1, at: 1, cap: 3, w: 0.6 },
      bumper: { cost: 1, at: 3, cap: 6, w: 1 },
      hard: { cost: 1, at: 4, cap: 8, w: 0.45 },
      ring: { cost: 1, at: 4, cap: 2, w: 0.7 },
      mbumper: { cost: 2, at: 5, cap: 4, w: 1, mov: 1 },
      vent: { cost: 2, at: 5, cap: 2, w: 0.7, zone: 1 },
      paddle: { cost: 2, at: 6, cap: 2, w: 1, mov: 1 },
      shot: { cost: 2, at: 6, cap: 2, w: 0.6 },
      spinner: { cost: 2, at: 7, cap: 3, w: 1, mov: 1 },
      conveyor: { cost: 2, at: 7, cap: 2, w: 0.7 },
      pool: { cost: 3, at: 8, cap: 2, w: 0.8 },
      goo: { cost: 2, at: 8, cap: 2, w: 0.6, zone: 1 },
      piggy: { cost: 2, at: 9, cap: 1, w: 0.6 },
      diamond: { cost: 2, at: 10, cap: 1, w: 0, chance: 0.25 },
      spikes: { cost: 2, at: 11, cap: 2, w: 0.7 },
      magnet: { cost: 2, at: 12, cap: 2, w: 0.7, zone: 1 },
      hippo: { cost: 2, at: 12, cap: 1, w: 0.6 },
      ice: { cost: 2, at: 14, cap: 2, w: 0.7 },
      pendulum: { cost: 3, at: 15, cap: 2, w: 0.8, mov: 1 },
      slot: { cost: 3, at: 16, cap: 1, w: 0.6 },
      wheel: { cost: 2, at: 5, cap: 1, w: 0.35 },
      trapdoor: { cost: 2, at: 18, cap: 2, w: 0.7, mov: 1 },
      portal: { cost: 3, at: 20, cap: 1, w: 0.6, zone: 1 },
      flip: { cost: 3, at: 22, cap: 1, w: 0.6, zone: 1 },
      stars: { cost: 1, at: 6, cap: 2, w: 0.8 },
      movecup: { cost: 2, at: 8, cap: 3, w: 0.9 },
      ghost: { cost: 2, at: 9, cap: 2, w: 0.8, mov: 1 },
      splitter: { cost: 2, at: 10, cap: 1, w: 0.6, zone: 1 },
      wind: { cost: 2, at: 10, cap: 1, w: 0.5 },
      boss: { cost: 3, at: 12, cap: 1, w: 0.3 },
    };
_C.zd = { hits: 6, glintF: 150 };
_C.bc = { r: 9, val: 5 };
_C.vs = { k: 0.2, featherK: 1.4, tel: 60 };
const w5 = { hitsK: 1.8, pay: 250 };
_C.x0 = { r: 11, vx: 1.6 };
_C.jd = (t) => (t < 5 ? 1 : Math.min(4, +(1 + 0.3 * Math.floor(t / 5)).toFixed(1)));
_C.v5 = (t) => Math.round(1 + ((t - 1) * 4) / 3);
_C.mu = [1]
      .concat(Array.from({ length: 10 }, (t, e) => _C.jd(5 * (e + 1))))
      .map((t, e) => ({ k: t, cost: _C.v5(t), at: e ? 5 * e : 1 }));
_C.bn = {
      budget0: 8,
      perLevel: 1.5,
      cap: 60,
      p1: 7,
      movCap: 6,
      zoneCap: 5,
      econ: 1.1,
      goal: { cups: 170, bowls: 100 },
      debt3: 80,
      diamond: 500,
      piggy: 80,
      ring: 15,
      shot: 60,
      hippo: 45,
      slot: 25,
      attempts: 80,
    };
_C.k5 = (t) => Math.min(_C.bn.cap, Math.round(_C.bn.budget0 + _C.bn.perLevel * (t - 4)));
_C._f = (t) => Math.pow(_C.bn.econ, Math.max(0, t - 3));
_C.Lo = (t) => Math.max(5, Math.round(t / 5) * 5);
_C.$d = 18;
_C.bu = [60, 36];
_C.Jd = (t) => Math.round((_C.bu[0] + (_C.bu[1] - _C.bu[0]) * Math.max(0, Math.min(1, (t - 15) / 45))) * 2) / 2;
const Gw = (t, e) => t.w * (1 + 0.08 * Math.max(0, e - t.at)) * (1 + t.at / 8);

function S5(t, e) {
    e = e >>> 0 || 1;
    const n = _C.cl(e ^ (t * 2654435761));
    let l = null;
    for (let o = 0; o < _C.bn.attempts; o++) {
      const i = M5(
          t,
          n,
          e,
          o < 12 ? 1 : o < 30 ? Math.max(0.5, 1 - 0.05 * (o - 11)) : Math.max(0.3, 0.5 - 0.01 * (o - 30)),
        ),
        c = _C.du(i);
      if (((i.gen = { seed: e, attempt: o, valid: c }), c.ok)) return i;
      l = i;
    }
    return ((l.gen.fallback = !0), l);
  }

function M5(t, e, n, l, o) {
    const i = (Y, Z) => Y + (Z - Y) * e(),
      c = (Y, Z) => Math.floor(i(Y, Z + 1 - 1e-9)),
      s = (Y, Z, r) => Math.max(Z, Math.min(r, Y)),
      f = (Y) => Math.round(Y * 2) / 2,
      u = _C.Or,
      d = _C._f(t),
      h = 10.1,
      y = (Y) => {
        let Z = 0;
        for (const p of Y) Z += p[1];
        let r = e() * Z;
        for (const p of Y) if (((r -= p[1]), r <= 0)) return p[0];
        return Y[Y.length - 1][0];
      };
    let x = Math.round(_C.k5(t) * (l || 1)),
      g = x;
    const b = {};
    for (const Y in _C.sl) b[Y] = 0;
    const m = [];
    let k;
    if (o) {
      ((k = _C.mu[_C.mu.length - 1]), m.push(["length" + k.k + "x", k.cost]));
      for (const Y in o) {
        b[Y] = o[Y];
        for (let Z = 0; Z < o[Y]; Z++) m.push([Y, _C.sl[Y].cost]);
      }
      g = 0;
    } else
      ((k = _C.mu.find((Y) => Y.k === _C.jd(t))),
        g < k.cost + 4 && (x = g = k.cost + 4),
        (g -= k.cost),
        m.push(["length" + k.k + "x", k.cost]),
        (b.pane = 2),
        (b.target = 2),
        (g -= 4),
        m.push(["pane", 1], ["pane", 1], ["target", 1], ["target", 1]));
    !o &&
      t >= _C.sl.diamond.at &&
      e() < _C.sl.diamond.chance &&
      g >= 2 &&
      ((b.diamond = 1), (g -= 2), m.push(["diamond", 2]));
    for (let Y = 0; Y < 200 && g > 0; Y++) {
      let Z = 0,
        r = 0;
      for (const F in _C.sl) (_C.sl[F].mov && (Z += b[F]), _C.sl[F].zone && (r += b[F]));
      const p = [];
      for (const F in _C.sl) {
        const V = _C.sl[F];
        V.at > t ||
          V.cost > g ||
          b[F] >= V.cap ||
          !V.w ||
          (V.mov && Z >= _C.bn.movCap) ||
          (V.zone && r >= _C.bn.zoneCap) ||
          (F === "pane" && k.k < 1.5 && b.pane >= 4) ||
          p.push([F, Gw(V, t)]);
      }
      if (!p.length) break;
      const M = y(p);
      (b[M]++, (g -= _C.sl[M].cost), m.push([M, _C.sl[M].cost]));
    }
    const v = JSON.parse(JSON.stringify(_C.Tr[2]));
    ((v.name = "LEVEL " + t), (v.lvl = t), (v.genSeed = n), (v.noWater = !0), (v.bumpers = []), (v.objs = []));
    const A = b.pane,
      T = c(21, 25) + b.hard,
      C = Array.from({ length: A }, () => i(0.6, 1.4)),
      H = C.reduce((Y, Z) => Y + Z, 0);
    if (
      ((v.layers = C.map((Y) => {
        const Z = Math.max(2, Math.round((T * Y) / H)),
          r = u(i(1, 9)),
          p = s(u(Z / (2.75 + 0.25 * r)), 0.5, 10);
        return { T: r, S: p };
      })),
      b.boss > 0 && A >= 2)
    ) {
      const Y = c(0, A - 2),
        Z = v.layers[Y];
      ((Z.boss = !0),
        (Z.S = s(u(Math.max(Z.S, 2) * w5.hitsK), 1, 10)),
        (Z.T = Math.max(Z.T, 6)),
        (Z.jack = _C.Lo(w5.pay * d)));
    }
    const I = k.k,
      D = f(350 + 150 * (I - 1)),
      W = f(296.5 + 80 * (I - 1)),
      z = v.layers.map((Y) => _C.Ss(Y, v.ball && v.ball.weight) / 2),
      q = z.reduce((Y, Z) => Y + Z, 0),
      it = Math.max(61 * (A - 1), 830 * I - D - W - q - 10),
      rt = Array.from({ length: Math.max(1, A - 1) }, () => i(0.6, 1.4)),
      pt = rt.reduce((Y, Z) => Y + Z, 0);
    ((v.gaps = A > 1 ? rt.map((Y) => f(Math.max(61, (it * Y) / pt))) : []),
      (v.world = { fall: D, waterDepth: W }),
      (v.lengthK = I));
    const st = e(),
      Mt = st < 0.375 ? "cups" : st < 0.75 ? "bowls" : "mix",
      _t = Math.min(3, b.target);
    let se = [],
      Qe = b.hippo > 0 && e() < 0.5;
    const qe = () => (e() < 0.5 ? -1 : 1),
      sn = () => {
        const Y = f(i(64, _t === 3 ? 84 : 104)),
          Z = e() < 0.5 ? 5 : 6;
        return {
          kind: "bowl",
          w: Y,
          d: f(i(24, 32)),
          t: Z,
          pal: c(0, 2),
          W: u(i(4, 6)),
          S: u(i(3.5, 5.5)),
          T: u(i(4, 6)),
          ow: Y,
        };
      },
      to = () => {
        const Y = _t === 3 ? [1, 1.25, 1.5] : [1, 1.25, 1.5, 1.75],
          Z = Y[c(0, Y.length - 1)];
        return { scale: Z, W: u(3 * Z * i(0.9, 1.3)), S: u(i(4, 6)), T: u(i(4, 8)), ow: 62.5 * Z };
      };
    for (let Y = 0; Y < 50; Y++) {
      se = [];
      const Z = Array.from({ length: _t }, (r, p) =>
        Mt === "cups" ? "cup" : Mt === "bowls" || p === 0 ? "bowl" : p === 1 ? "cup" : e() < 0.5 ? "bowl" : "cup",
      );
      if (Mt === "mix")
        for (let r = Z.length - 1; r > 0; r--) {
          const p = c(0, r);
          [Z[r], Z[p]] = [Z[p], Z[r]];
        }
      for (const r of Z) se.push(r === "bowl" ? sn() : to());
      if (
        (Qe && se.splice(c(0, se.length), 0, { kind: "hippo", ow: 52 }),
        se.reduce((r, p) => r + p.ow, 0) <= 280 - 6 * (se.length + 1))
      )
        break;
      Qe && Y >= 20 && (Qe = !1);
    }
    const un = se.length,
      gt = 280 - se.reduce((Y, Z) => Y + Z.ow, 0),
      Pt = Array.from({ length: un + 1 }, () => i(0.3, 1.7)),
      Qt = Pt.reduce((Y, Z) => Y + Z, 0);
    let ke = 10 + ((gt - 6 * (un + 1)) * Pt[0]) / Qt;
    const ie = [];
    ((v.cups = []),
      se.forEach((Y, Z) => {
        const r = { ...Y };
        if (
          (Y.kind === "hippo"
            ? (r.x = f(ke + Y.ow / 2))
            : Y.kind === "bowl"
              ? (r.x = f(ke + Y.w / 2))
              : (r.x = f(ke + 24.5 * Y.scale)),
          (ke += Y.ow + 6 + ((gt - 6 * (un + 1)) * Pt[Z + 1]) / Qt),
          Y.kind === "hippo")
        ) {
          ie.push({ k: "hippo", x: r.x, value: _C.Lo(_C.bn.hippo * d), face: qe(), floor: !0 });
          return;
        }
        const p = Y.kind === "bowl" ? Y.w - 2 * Y.t : 32.5 * Y.scale,
          M = s(1 - (p - 30) / 60, 0, 1),
          F = s((Y.S - 3.5) / 2.5, 0, 1),
          V = s(Math.round((15 + 60 * (0.75 * M + 0.25 * F) + i(-5, 5)) / 5) * 5, 15, 75);
        ((r.value = _C.Lo(V * d)), Y.kind === "bowl" && (r.d = _C.Jd(V)), delete r.ow, v.cups.push(r));
      }));
    const je = v.cups.filter((Y) => Y.kind === "bowl").length,
      eo = v.cups.length - je;
    ((v.debt = _C.Lo(_C.bn.debt3 * d)), (v.goal = v.debt), (v.floorMix = je && eo ? "mix" : je ? "bowls" : "cups"));
    const Mn = _C.cl((n ^ 8045744) >>> 0);
    if (!o && t >= _C.mc.at && Mn() < _C.mc.p) {
      const Y = _C.mc.scale,
        Z = _C.mc.A;
      ((v.cups = [
        {
          scale: Y,
          W: u(3 * Y * 1.1),
          S: 5,
          T: 6,
          x: f(144 - 6.5 * Y),
          value: v.debt,
          move: { A: Z, P: _C.mc.P, ph: +(Mn() * 6.28).toFixed(2) },
          jack: !0,
        },
      ]),
        (ie.length = 0),
        (v.jackpot = !0),
        (v.floorMix = "jackpot"));
    }
    const oe = Lf(v),
      Io = [],
      ia = _C.cl(((n >>> 0) ^ Math.imul(t, 625341585) ^ 7999973) >>> 0),
      yn = (Y, Z) => Y + (Z - Y) * ia();
    v.paneMv = null;
    const ko = oe.P.map(() => 0);
    if (!o && t >= _C.Ni.at && oe.P.length >= 2 && ia() < _C.Ni.chance) {
      const Y = oe.P.map(() => null);
      for (let Z = 0; Z < oe.P.length - 1; Z++) {
        if (ia() >= _C.Ni.each && !(Z === oe.P.length - 2 && !Y.some(Boolean))) continue;
        const r = Z === 0 ? oe.P[0].y - (oe.HY + 80) : oe.P[Z].y - oe.P[Z - 1].b - ko[Z - 1],
          p = oe.P[Z + 1].y - oe.P[Z].b,
          M = f(Math.min(_C.Ni.A[1], r - 3 * h, (p - 3 * h) / 2, yn(_C.Ni.A[0], _C.Ni.A[1])));
        M < _C.Ni.A[0] ||
          ((ko[Z] = M), (Y[Z] = { A: M, P: +yn(_C.Ni.P[0], _C.Ni.P[1]).toFixed(2), ph: +yn(0, 6.28).toFixed(2) }));
      }
      Y.some(Boolean) && (v.paneMv = Y);
    }
    oe.P[0].y - ko[0] - (oe.HY + 80) > 60 && Io.push([oe.HY + 80, oe.P[0].y - 8 - ko[0]]);
    for (const Y of ie) v.objs.push({ ...Y, y: f(oe.FY - _C.$d) });
    for (let Y = 0; Y + 1 < oe.P.length; Y++) Io.push([oe.P[Y].b + 5 + ko[Y], oe.P[Y + 1].y - 5 - ko[Y + 1]]);
    const il = Math.max(...oe.T.map((Y) => oe.FY - Y.top));
    Io.push([oe.lb + 30, oe.FY - il - 30]);
    const Li = [],
      us = (Y, Z, r, p) =>
        Y >= 4 &&
        r <= 284 &&
        !Li.some((M) => Y < M[2] + 2 * h + 4 && r > M[0] - 2 * h - 4 && Z < M[3] + 2 * h + 4 && p > M[1] - 2 * h - 4),
      ds = (Y, Z, r, p, M, F) => {
        for (let V = 0; V < (p || 60); V++) {
          const J = Io.map((bt) => (F ? [Math.max(bt[0], F[0] - Z), Math.min(bt[1], F[1] + Z)] : bt)).filter(
            (bt) => bt[1] - bt[0] >= 2 * Z + 2,
          );
          if (!J.length) return null;
          const ct = y(J.map((bt) => [bt, bt[1] - bt[0]])),
            mt = f(M ? i(M[0], M[1]) : i(Y + 4, 288 - Y - 4)),
            Ft = f(i(ct[0] + Z, ct[1] - Z));
          if (us(mt - Y, Ft - Z, mt + Y, Ft + Z)) return (Li.push([mt - Y, Ft - Z, mt + Y, Ft + Z]), r(mt, Ft, ct), !0);
        }
        return null;
      },
      Sr = o ? [] : _C.pu.rows(t),
      cc = (Y) => [Y * _C.hu, (Y + 1) * _C.hu],
      hs = () => {
        for (const Y of Sr) {
          const [Z, r] = cc(Y);
          if (!Li.some((p) => (p[1] + p[3]) / 2 >= Z && (p[1] + p[3]) / 2 < r) && Io.some((p) => p[0] < r && p[1] > Z))
            return [Z, r];
        }
        return null;
      },
      Ze = (Y, Z, r, p, M, F) => {
        if (!F) {
          const V = hs();
          if (V) {
            const J = ds(Y, Z, r, 30, M, V);
            if (J) return J;
          }
        }
        return ds(Y, Z, r, p, M, F);
      },
      ps = (Y, Z, r) => {
        for (let p = 0; p < 40; p++) {
          const M = c(0, oe.P.length - 1),
            F = oe.P[M].y,
            V = f(i(Y / 2 + 6, 288 - Y / 2 - 6));
          if (us(V - Y / 2, F - Z, V + Y / 2, F)) return (Li.push([V - Y / 2, F - Z, V + Y / 2, F]), r(V, F, M), !0);
        }
        return null;
      },
      So = e() < 0.5 ? -1 : 1,
      ra = () => (e() < 0.5 ? -1 : 1),
      Di = {},
      ys = (Y) => {
        Di[Y] = (Di[Y] || 0) + 1;
      };
    ie.length && ys("hippo");
    const f0 = Object.keys(b)
      .filter((Y) => !["pane", "target", "hard"].includes(Y))
      .sort((Y, Z) => _C.sl[Z].cost - _C.sl[Y].cost);
    for (const Y of f0)
      for (let Z = Y === "hippo" ? ie.length : 0; Z < b[Y]; Z++) {
        let r = null;
        if (Y === "bumper")
          if (e() < 0.6) {
            const M = f(i(7, 10));
            r = Ze(M, M, (F, V) => v.bumpers.push({ kind: "round", x: F, y: V, r: M }));
          } else {
            const M = f(i(26, 38)),
              F = +(ra() * i(0.35, 0.7)).toFixed(3);
            r = Ze((M / 2) * Math.abs(Math.cos(F)) + 3, (M / 2) * Math.abs(Math.sin(F)) + 3, (V, J) =>
              v.bumpers.push({ kind: "pad", x: V, y: J, len: M, ang: F }),
            );
          }
        else if (Y === "mbumper") {
          const p = f(i(7, 9)),
            M = e() < 0.65 ? "x" : "y",
            F = f(M === "x" ? i(20, 55) : i(12, 30));
          r = Ze(p + (M === "x" ? F : 0), p + (M === "y" ? F : 0), (V, J) =>
            v.bumpers.push({
              kind: "round",
              x: V,
              y: J,
              r: p,
              mv: { ax: M, A: F, P: +i(2.5, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "paddle") {
          const p = f(i(40, 58)),
            M = t >= 12 && e() < 0.3 ? "y" : "x",
            F = f(M === "x" ? i(30, 70) : i(14, 28));
          r = Ze(p / 2 + (M === "x" ? F : 0), 5 + (M === "y" ? F : 0), (V, J) =>
            v.objs.push({
              k: Y,
              x: V,
              y: J,
              len: p,
              mv: { ax: M, A: F, P: +i(2.8, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "spinner") {
          const p = f(i(16, 25)),
            M = e() < 0.5 ? 1 : 2;
          r = Ze(p, p, (F, V) =>
            v.objs.push({ k: Y, x: F, y: V, R: p, bars: M, w: +(ra() * i(0.03, 0.06)).toFixed(3) }),
          );
        } else if (Y === "diamond")
          r = Ze(12, 17, (p, M) =>
            v.objs.push({
              k: Y,
              x: p,
              y: M,
              hw: f(i(10, 12)),
              hh: f(i(14, 16)),
              hp: +Math.min(12, 6 + 0.25 * Math.max(0, t - 10)).toFixed(2),
              value: _C.Lo(_C.bn.diamond * Math.pow(_C.bn.econ, Math.max(0, t - 10))),
            }),
          );
        else if (Y === "piggy")
          r = Ze(16, 12, (p, M) => v.objs.push({ k: Y, x: p, y: M, hp: 5, value: _C.Lo(_C.bn.piggy * d) }));
        else if (Y === "ring") {
          const p = f(i(16, 20));
          r = Ze(p + 3, 6, (M, F) => v.objs.push({ k: Y, x: M, y: F, rw: p, value: _C.Lo(_C.bn.ring * d) }));
        } else if (Y === "shot") r = Ze(19, 18, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.shot * d) }));
        else if (Y === "hippo")
          r = Ze(20, 16, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.hippo * d), face: ra() }), 60, null, [
            oe.FY - _C.pu.hipRows * _C.hu,
            1e9,
          ]);
        else if (Y === "slot") r = Ze(22, 22, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.slot * d) }));
        else if (Y === "wheel")
          r = Ze(40, 54, (p, M) => v.objs.push({ k: Y, x: p, y: f(M + 39.5) }), 60, [80, 244], [_C.pu.wheelY, 1e9]);
        else if (Y === "conveyor") {
          const p = f(i(50, 80));
          r = Ze(p / 2, 5, (M, F) => v.objs.push({ k: Y, x: M, y: F, len: p, belt: +(ra() * i(1.2, 2.2)).toFixed(2) }));
        } else if (Y === "ice") {
          const p = f(i(44, 70)),
            M = +(ra() * i(0.22, 0.45)).toFixed(3);
          r = Ze((p / 2) * Math.cos(M) + 3, (p / 2) * Math.abs(Math.sin(M)) + 4, (F, V) =>
            v.objs.push({ k: Y, x: F, y: V, len: p, ang: M }),
          );
        } else if (Y === "pendulum") {
          const p = f(i(40, 62)),
            M = +i(0.55, 0.95).toFixed(2);
          r = Ze(p * Math.sin(M) + 12, (p + 10) / 2, (F, V) =>
            v.objs.push({
              k: Y,
              x: F,
              y: f(V - (p + 10) / 2),
              L: p,
              A: M,
              P: +i(2.4, 3.8).toFixed(2),
              ph: +i(0, 6.28).toFixed(2),
            }),
          );
        } else if (Y === "trapdoor") {
          const p = f(i(40, 56)),
            M = ra();
          r = Ze(p / 2 + 4, p / 2, (F, V) =>
            v.objs.push({
              k: Y,
              x: f(F - (M * p) / 2),
              y: f(V - p / 2),
              len: p,
              s: M,
              P: +i(3.5, 5).toFixed(2),
              ph: +i(0, 3).toFixed(2),
            }),
          );
        } else if (Y === "magnet") {
          const p = f(i(48, 66));
          r = Ze(
            10,
            10,
            (M, F) => v.objs.push({ k: Y, x: M, y: F, R: p, on: +i(1.6, 2.4).toFixed(2), off: +i(1, 1.6).toFixed(2) }),
            80,
          );
        } else if (Y === "vent") {
          const p = ra(),
            M = f(i(50, 90)),
            F = f(i(50, 100));
          r = Ze(
            M / 2,
            F / 2,
            (V, J) => v.objs.push({ k: Y, x: p < 0 ? M / 2 + 4 : 284 - M / 2, y: J, w: M, h: F, s: -p }),
            40,
          );
        } else if (Y === "flip") {
          const p = f(i(60, 100)),
            M = f(i(40, 64));
          r = Ze(p / 2, M / 2, (F, V) => v.objs.push({ k: Y, x: F, y: V, w: p, h: M }));
        } else if (Y === "portal") {
          let p = null;
          ((r = Ze(13, 13, (M, F) => {
            p = { x: M, y: F };
          })),
            r && (r = Ze(13, 13, (M, F) => v.objs.push({ k: Y, x: p.x, y: p.y, x2: M, y2: F }))));
        } else if (Y === "pool") {
          const p = f(i(44, 70)),
            M = f(i(14, 20));
          r = ps(p, M + 8, (F, V, J) => v.objs.push({ k: Y, x: F, y: V, w: p, d: M, pane: J, hp: 1.2 }));
        } else if (Y === "goo")
          if (e() < 0.5) {
            const p = f(i(40, 58)),
              M = t >= 12 && e() < 0.3 ? "y" : "x",
              F = f(M === "x" ? i(30, 70) : i(14, 28));
            r = Ze(p / 2 + (M === "x" ? F : 0), 5 + (M === "y" ? F : 0), (V, J) =>
              v.objs.push({
                k: "paddle",
                sticky: !0,
                x: V,
                y: J,
                len: p,
                mv: { ax: M, A: F, P: +i(2.8, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
              }),
            );
          } else {
            const p = f(i(16, 25)),
              M = e() < 0.5 ? 1 : 2;
            r = Ze(p, p, (F, V) =>
              v.objs.push({
                k: "spinner",
                sticky: !0,
                x: F,
                y: V,
                R: p,
                bars: M,
                w: +(ra() * i(0.03, 0.06)).toFixed(3),
              }),
            );
          }
        else if (Y === "spikes") {
          const p = f(i(30, 56));
          r = ps(p, 6, (M, F, V) => v.objs.push({ k: Y, x: M, y: F, w: p, pane: V }));
        } else if (Y === "ghost") {
          const p = f(i(34, 46)),
            M = e() < 0.65 ? "x" : "y",
            F = f(M === "x" ? i(24, 60) : i(12, 24));
          r = Ze(p / 2 + (M === "x" ? F : 0), 4 + (M === "y" ? F : 0), (V, J) =>
            v.objs.push({
              k: Y,
              x: V,
              y: J,
              len: p,
              hp: _C.zd.hits,
              mv: { ax: M, A: F, P: +i(3, 5.5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "splitter") r = Ze(_C.x0.r + 3, _C.x0.r + 3, (p, M) => v.objs.push({ k: Y, x: p, y: M }));
        else if (Y === "stars") {
          const p = c(3, 5),
            M = Z + (Di.stars || 0) * 10,
            F = Math.PI / 2 + i(-0.25, 0.25),
            V = 18,
            J = (((p - 1) * V) / 2) * Math.abs(Math.cos(F)) + _C.bc.r,
            ct = (((p - 1) * V) / 2) * Math.abs(Math.sin(F)) + _C.bc.r;
          r = Ze(J, ct, (mt, Ft) => {
            for (let bt = 0; bt < p; bt++) {
              const ce = (bt - (p - 1) / 2) * V;
              v.objs.push({
                k: "star",
                cl: M,
                x: f(mt + ce * Math.cos(F)),
                y: f(Ft + ce * Math.sin(F)),
                value: _C.Lo(_C.bc.val * d),
              });
            }
          });
        } else if (Y === "wind")
          ((v.wind = {
            k: +i(0.8, 1.2).toFixed(2),
            P: +i(6, 9).toFixed(2),
            gust: +i(2, 3).toFixed(2),
            ph: +i(0, 6).toFixed(2),
            seed: c(1, 1e6),
          }),
            (r = !0));
        else if (Y === "boss") r = v.layers.some((p) => p.boss) ? !0 : null;
        else if (Y === "movecup") {
          const p = v.cups
              .map((V) =>
                V.kind === "bowl"
                  ? [V.x - V.w / 2, V.x + V.w / 2]
                  : [V.x - 24.5 * V.scale, V.x - 24.5 * V.scale + 62.5 * V.scale],
              )
              .concat(v.objs.filter((V) => V.floor).map((V) => [V.x - 26, V.x + 26])),
            M = v.cups.map((V, J) => {
              if (V.move) return 0;
              const ct = p[J];
              let mt = ct[0] - 4,
                Ft = 284 - ct[1];
              for (let bt = 0; bt < p.length; bt++) {
                if (bt === J) continue;
                const ce = p[bt];
                (ce[1] <= ct[0] && (mt = Math.min(mt, ct[0] - ce[1])),
                  ce[0] >= ct[1] && (Ft = Math.min(Ft, ce[0] - ct[1])));
              }
              return Math.min(mt, Ft) - 3;
            });
          let F = -1;
          if (
            (M.forEach((V, J) => {
              V >= 10 && (F < 0 || V > M[F]) && (F = J);
            }),
            F >= 0)
          )
            ((v.cups[F].move = { A: f(Math.min(40, M[F])), P: +i(4, 7).toFixed(2), ph: +i(0, 6.28).toFixed(2) }),
              (r = !0));
          else {
            const V = Io[Io.length - 1],
              J = f(i(20, 40));
            r = Ze(
              16 + J,
              12,
              (ct, mt) =>
                v.objs.push({
                  k: "piggy",
                  x: ct,
                  y: mt,
                  hp: 5,
                  value: _C.Lo(_C.bn.piggy * d),
                  mv: { ax: "x", A: J, P: +i(3.5, 6).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
                  floorMover: !0,
                }),
              40,
            );
          }
        }
        r && ys(Y);
      }
    v.waterH = null;
    {
      const Y = k.k,
        Z = _C.Tl.p0 + (_C.Tl.p1 - _C.Tl.p0) * Math.min(1, Math.max(0, t - _C.Tl.at) / _C.Tl.nRamp) + (_C.Tl.pLen * (Y - 1)) / 3,
        r = v.objs.some((p) => p.k === "pool" && p.pane === oe.P.length - 1);
      if (((v.waterP = +Z.toFixed(3)), !o && t >= _C.Tl.at && !r && ia() < Z)) {
        const p = ia(),
          M = f(oe.lb + 10);
        let F = f(_C.Tl.hMin + p * p * (_C.Tl.hMax - _C.Tl.hMin));
        (oe.FY - F < M && (F = oe.FY - M), (v.noWater = !1), (v.water = { resistance: _C.Tl.res }), (v.waterH = F));
        const V = oe.FY - F;
        if (ia() < _C.Tl.floatP && V < oe.FY - il - 24)
          for (let J = 0; J < 30; J++) {
            const ct = f(yn(30, 258)),
              mt = f(V - 2);
            if (us(ct - 19, mt - 20, ct + 19, mt + 18)) {
              (Li.push([ct - 19, mt - 20, ct + 19, mt + 18]),
                v.objs.push({ k: "shot", float: !0, x: ct, y: mt, value: _C.Lo(_C.bn.shot * d) }));
              break;
            }
          }
        if (t >= _C.Tl.geyserAt && ia() < _C.Tl.geyserP && F >= 90) {
          const J = f(yn(20, 268));
          v.objs.push({
            k: "geyser",
            x: J,
            y: f(oe.FY - F / 2),
            w: _C.Rl.w,
            h: F,
            on: _C.Rl.on,
            off: _C.Rl.off,
            ph: +yn(0, 3).toFixed(2),
          });
        }
      }
    }
    const u0 = m.filter((Y) => {
      const Z = Y[0];
      return Z.startsWith("length") || Z === "pane" || Z === "target" || Z === "hard"
        ? !0
        : Di[Z] > 0
          ? (Di[Z]--, !0)
          : !1;
    });
    return (
      (v.attrs = { budget: x, spent: u0.reduce((Y, Z) => Y + Z[1], 0), count: u0.length, list: u0.map((Y) => Y[0]) }),
      (v.complexity = +(v.attrs.spent / _C.bn.p1).toFixed(2)),
      v
    );
  }

_C.ks = null;
var wu = null;

{
    const t = new URLSearchParams(location.search).get("gs");
    t && (wu = +t >>> 0 || 1);
  }

function Vw(t) {
    return wu != null ? ((_C.ks = wu), (wu = null), _C.ks) : ((t || _C.ks == null) && (_C.ks = r5()), _C.ks);
  }

_C.Qd = 1323;

_C.Wi = null;

{
    const t = new URLSearchParams(location.search).get("l3");
    t && (_C.Wi = +t >>> 0 || 1);
  }

function bT(t) {
    return ((t || !_C.Wi) && (_C.Wi = r5()), _C.Wi);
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
_C.th = _C.Oe + "v33.settings";
_C.Ot = { sound: !0, vol: 0.8, shake: !0, vib: !0 };

try {
    Object.assign(_C.Ot, JSON.parse(localStorage.getItem(_C.th) || "{}"));
  } catch {}

function Gi() {
    try {
      localStorage.setItem(_C.th, JSON.stringify(_C.Ot));
    } catch {}
    E5();
  }

function E5() {
    _C.$l && (_C.$l.gain.value = _C.Ot.sound ? 0.55 * _C.Ot.vol : 0);
  }

_C.eh = _C.Oe + "camMode";

_C.No = "always";
_C.Wo = null;

try {
    _C.No = localStorage.getItem(_C.eh) === "never" ? "never" : "always";
  } catch {}

_C.Su = _C.Oe + "v22.cfg.L";
_C.P5 = _C.Oe + "v22.bank";
_C.O5 = _C.Oe + "v22.level";
_C.C5 = _C.Oe + "v22.prog";
_C.F5 = _C.Oe + "v22.skin";
_C.Mu = 0;

_C.Q = _C.Mu;
let TT = !1;

try {
    for (const t of [_C.P5, _C.O5, _C.C5, _C.Oe + "v23.entry", bw, _C.Su + 1, _C.Su + 2, _C.Su + 3]) localStorage.removeItem(t);
  } catch {}

function I5() {}

_C.Yf = _C.Oe + "v82.check";
_C.m0 = _C.Oe + "v82.run";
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

function wc() {
    return L5[Math.min(Math.max(0, _C.Vn | 0), L5.length - 1)];
  }

function vc() {
    try {
      localStorage.setItem(_C.Yf, JSON.stringify({ level: _C.Ke, bosses: _C.Vn }));
    } catch {}
  }

function D5() {
    try {
      const t = JSON.parse(localStorage.getItem(_C.Yf) || "null");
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

function kc() {
    return !!_C.Oa;
  }

function H5() {
    if (!zw()) return;
    const t = _C.at(_C.lt + 1, 0, _C.dn - 1);
    (t > _C.Ke && (_C.Ke = t), _C.Vn++, _C.vc(), typeof _C.oi == "function" && _C.oi());
  }

function nh() {
    return {
      v: 82,
      level: _C.lt,
      bank: _C.Q,
      entryBank: _C.li,
      entryLaser: _C.di,
      laserOwned: _C.Qn,
      carry: JSON.parse(JSON.stringify(_C.pa || { balls: 0, inv: [], boost: null })),
      ballsLeft: _C.Kt,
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
      earned: _C.Ca,
      inPlay: !_C.L && !_C.Se && !_C.Oa,
      homePaused: !!_C.Oa,
      state: _C.yt,
      modal: (_C.K && _C.K.kind) || null,
    };
  }

_C.Tu = !1;

function oi() {
    if (!(_C.Se || _C.Tu))
      try {
        (_C.vc(), localStorage.setItem(_C.m0, JSON.stringify(_C.nh())));
      } catch {}
  }

function B5(t, e) {
    if (((e = e || {}), !t || t.v !== 82)) return !1;
    if (
      (isFinite(+t.level) && (_C.lt = _C.at(+t.level | 0, 0, _C.dn - 1)),
      isFinite(+t.bank) && (_C.Q = +t.bank),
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
      isFinite(+t.earned) && (_C.Ca = +t.earned),
      "homePaused" in t && (_C.Oa = !!t.homePaused),
      !0
    );
  }

function N5(t) {
    (Array.isArray(t.inv) && (_C.Me = [...t.inv]),
      isFinite(+t.ballsLeft) && (_C.Kt = +t.ballsLeft),
      isFinite(+t.extraBalls) && (_C.ci = +t.extraBalls),
      "nextBoost" in t && (_C.Ya = t.nextBoost || null),
      t.sel && typeof _C.c1 == "function" && (_C.ya(t.sel) > 0 ? (_C.ae = t.sel) : _C.xa()));
  }

function jw() {
    return !(Jw || _C.Ts.get("level") || _C.Ts.has("dev"));
  }

function $w() {
    if ((D5(), !jw())) return null;
    try {
      const t = JSON.parse(localStorage.getItem(_C.m0) || "null");
      return _C.B5(t) ? t : null;
    } catch {
      return null;
    }
  }

function W5() {
    if (!_C.Tu) {
      try {
        typeof _C.oi == "function" && _C.oi();
      } catch {}
      try {
        typeof _C.Aa == "function" && _C.$ && _C.$.open && _C.Aa(!0);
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
    (_C.a.setTransform(2, 0, 0, 2, 0, 0),
      (_C.a.fillStyle = "rgba(0,0,0,0.7)"),
      _C.a.fillRect(t.x + 1, t.y + 1, t.w, t.h),
      (_C.a.fillStyle = e ? "rgba(40,32,16,0.96)" : "rgba(12,10,8,0.92)"),
      _C.a.fillRect(t.x, t.y, t.w, t.h),
      (_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(t.x, t.y, t.w, 1),
      _C.a.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.a.fillRect(t.x, t.y, 1, t.h),
      _C.a.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      _C.G("MENU", t.x + t.w / 2, t.y + 4, 1.5, e ? "#C9F6FF" : _C.tt, 1, "T"),
      (_C.w.homeBtn = t));
  }

function Y5() {
    _C.L ||
      (_C.K && _C.K.kind === "homePause") ||
      ((_C.K = { kind: "homePause", f: _C.O, prev: _C.K && _C.K.kind !== "homePause" ? _C.K : null }), _C.U("tink", 0.5));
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
      (_C.b0 = _C.nh()),
      _C.oi(),
      (_C.L = "main"),
      _C.U("clink", 0.8),
      (_C.R.menu = _C.R.menu || []).push("play>home"));
  }

function G5() {
    const t =
      _C.b0 ||
      (function () {
        try {
          return JSON.parse(localStorage.getItem(_C.m0) || "null");
        } catch {
          return null;
        }
      })();
    ((_C.Oa = !1),
      (_C.K = null),
      (_C.He = !1),
      (_C.gn = _C.gn),
      (_C.B = _C.Ro(_C.lt, !1)),
      _C.da(),
      t && _C.N5(t),
      (_C.L = null),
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

_C.lt = 0;
_C.Ce = _C.w0();

try {
    D5();
  } catch {}

{
    const t = new URLSearchParams(location.search).get("level");
    if (t) {
      const e = +t - 1;
      e >= 0 && e < _C.dn && (_C.lt = e);
    }
  }

const ET = _C.Oe + "v23.entry";

_C.li = _C.Q;

function PT() {}

function OT() {}

_C.K5 = () => (_C.B.complexity != null ? _C.B.complexity : _C.lt === 1 ? 1.1 : 1);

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
      t = M5(10, _C.cl(n ^ 98484446), n, 1, Qw);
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

function Ro(t, e) {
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
      return (l && (l.value = 100), Yd(n, 4));
    }
    if (t === 4) {
      const n = Yd(_C.Ra(7), 5, 5);
      return (n.wzone && (n.wzone.pause = 2), n);
    }
    if (t >= 5 && t <= 8) return Yd(_C.p0(t + 1), t + 1);
    if (t === 9) return _C.U4();
    if (t === 19) return Aw(20);
    if (t >= 10 && t <= 18) return _C.jA(t + 1);
    if (t >= 20) {
      const n = _C.S5(t, Vw(e));
      return ((n.name = "LEVEL " + (t + 1)), (n.lvl = t + 1), n);
    }
    return JSON.parse(JSON.stringify(_C.Tr[t]));
  }

_C.B = _C.Ro(_C.lt);

_C.co = () => (_C.B && _C.B.debt != null ? _C.B.debt : (_C.Tr[Math.min(_C.lt, _C.Tr.length - 1)] || {}).debt);
_C.ih = () => _C.co();
_C.Xt = () => {
      const t = _C.Tr[Math.min(_C.lt, _C.Tr.length - 1)] || _C.Tr[0];
      return { ...t, name: (_C.B && _C.B.name) || t.name || "LEVEL " + (_C.lt + 1), goal: _C.co(), debt: _C.co(), gen: _C.lt >= 3 };
    };
_C.jl = () => _C.lt >= _C.dn - 1;

_C.$t = [];

_C.X5 = 52;
_C.wn = () => _C.no - _C.X + _C.X5;

_C.rh = 441;
_C.Nt = [];
_C.ca = [];
_C.Ru = [];

_C.Et = 10.1;
_C.Ms = 154.25;
_C.Re = 105.25;
const CT = 0.001;
_C.Vi = 0.0025;
_C.fo = 0.001;
_C.z5 = 0.55;
const j5 = { friction: 0.05, frictionStatic: 0.05 };
_C.Vf = { steps: 15, ang: 0.61, vmax: 0.35, push: 0.9 };

function Zw() {
    if (!(!_C.Wt || _C.Wt.length < 2))
      for (const t of _C.Wt) {
        if (!t || t.isStatic || t.isSensor) continue;
        let e = null;
        for (const l of _C.Wt) {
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
_C.a = _C.It.getContext("2d");
_C.Eu = document.createElement("canvas");

((_C.Eu.width = 576), (_C.Eu.height = 1024));

_C.$n = _C.Eu.getContext("2d");
_C.sh = document.createElement("canvas");
_C.t6 = _C.sh.getContext("2d");

[_C.a, _C.$n].forEach((t) => (t.imageSmoothingEnabled = !1));

_C.v0 = document.getElementById("wrap");
_C.Ts = new URLSearchParams(location.search);

function cl(t) {
    return function () {
      ((t |= 0), (t = (t + 1831565813) | 0));
      let e = Math.imul(t ^ (t >>> 15), 1 | t);
      return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
    };
  }

_C.k0 = _C.Ts.has("seed") ? +_C.Ts.get("seed") : (Math.random() * 1e9) | 0;
_C._ = _C.cl(_C.k0);

_C.at = (t, e, n) => (t < e ? e : t > n ? n : t);

function ch() {
    window.GAME && GAME.ready && typeof _C.U0 == "function" && _C.U0();
    const t = Math.min(innerWidth / _C.S, innerHeight / _C.X);
    ((_C.v0.style.width = _C.S * t + "px"), (_C.v0.style.height = _C.X * t + "px"));
  }

(addEventListener("resize", () => {
    (ch(), window.GAME && GAME.ready && _C.L && _C.ft());
  }),
    addEventListener("orientationchange", () => {
      (ch(), window.GAME && GAME.ready && _C.L && _C.ft());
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

function le() {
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

function _o(t, e, n, l, o, i = 0, c) {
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

function tn(t, e, n, l = "sine", o = 0, i) {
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
    (_C.le(), (_C.dt += 1), _C.Cr(t || "btnGeneric", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push((t || "btnGeneric") + ":direct"));
  }

let s1Q = [];

function s1Flush() {
    const q = s1Q;
    s1Q = [];
    q.forEach((x) => {
      if (_C.ai[x[0]]) {
        performance.now() - x[2] < 1500 && _C.Cr(x[0], x[1]);
      } else if (_C.Ac[x[0]] === "load") s1Q.push(x);
    });
  }

function Cr(t, e) {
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
    return !_C.L && !_C.ee && typeof _C.lt == "number" && !!_C.B;
  }

function s6() {
    if (!_C.ut || _C.ut.state !== "running") return;
    const t = (_C.lt | 0) + 1,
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
    (_C.a.save(),
      (_C.a.fillStyle = n || _C.tt),
      _C.a.fillRect(t + 4, e - 7, 2, 10),
      _C.a.fillRect(t + 10, e - 9, 2, 10),
      _C.a.fillRect(t + 4, e - 9, 8, 2),
      _C.a.fillRect(t + 4, e - 7, 8, 1),
      _C.a.beginPath(),
      _C.a.ellipse(t + 3, e + 3, 3, 2.2, -0.4, 0, 6.2832),
      _C.a.fill(),
      _C.a.beginPath(),
      _C.a.ellipse(t + 9, e + 1, 3, 2.2, -0.4, 0, 6.2832),
      _C.a.fill(),
      _C.a.restore());
  }

const f6 = {
      shatter(t) {
        (_C._o(0.5, "highpass", 2600, 0.7, 0.45 * t), _C._o(0.15, "bandpass", 900, 1, 0.3 * t));
        for (let e = 0; e < 9; e++)
          _C.tn(2400 + Math.random() * 5200, 0.08 + Math.random() * 0.35, 0.05 * t, "sine", Math.random() * 0.3);
      },
      crack(t) {
        (_C._o(0.05, "bandpass", 2800, 3, 0.35 * t), _C.tn(1500 + Math.random() * 1800, 0.06, 0.07 * t, "triangle"));
      },
      clink(t) {
        (_C.tn(2900 + Math.random() * 700, 0.3, 0.12 * t),
          _C.tn(5100 + Math.random() * 900, 0.18, 0.06 * t),
          _C.tn(160, 0.1, 0.25 * t, "sine", 0, 70));
      },
      thunk(t, e) {
        (_C.tn(e ? 95 : 140, e ? 0.25 : 0.18, 0.45 * t, "sine", 0, 50), _C._o(0.09, "lowpass", e ? 300 : 700, 1, 0.25 * t));
      },
      tink(t) {
        _C.tn(1750 + Math.random() * 1750, 0.08 + Math.random() * 0.08, 0.028 * t);
      },
      splash(t) {
        (_C._o(0.45, "bandpass", 1800, 0.8, 0.35 * t, 0, 350),
          _C._o(0.2, "lowpass", 500, 1, 0.3 * t),
          _C.tn(380, 0.12, 0.08 * t, "sine", 0.02, 900));
      },
      bubble() {
        _C.tn(500 + Math.random() * 500, 0.05, 0.02, "sine", 0, 1500 + Math.random() * 800);
      },
      creak() {
        (_C.tn(700 + Math.random() * 500, 0.07, 0.035, "square", 0, 400), _C._o(0.04, "bandpass", 3200, 4, 0.15));
      },
      win() {
        [523, 659, 784, 1047].forEach((t, e) => _C.tn(t, 0.35, 0.12, "triangle", e * 0.09));
      },
      coin(t) {
        ((t = t || 0), _C.tn(988, 0.08, 0.14, "square", t), _C.tn(1319, 0.22, 0.12, "square", 0.07 + t));
      },
      boom() {
        (_C._o(1.1, "lowpass", 420, 0.7, 0.9, 0, 50),
          _C.tn(90, 0.7, 0.5, "sine", 0, 28),
          _C._o(0.3, "bandpass", 1200, 0.6, 0.35));
      },
      pop() {
        (_C._o(0.12, "bandpass", 1400, 1.2, 0.5), _C._o(0.5, "lowpass", 900, 0.8, 0.3, 0.03, 200));
      },
      fizz() {
        _C._o(0.22, "highpass", 4200, 0.8, 0.06);
      },
      devBreak() {
        (_C._o(0.16, "lowpass", 650, 0.9, 0.55),
          _C._o(0.06, "bandpass", 2800, 3, 0.32, 0.05),
          _C.tn(1500 + Math.random() * 900, 0.06, 0.06, "triangle", 0.06),
          _C.tn(420, 0.5, 0.07, "square", 0.1, 55),
          _C._o(0.55, "highpass", 4200, 0.8, 0.07, 0.22));
      },
      lose() {
        [330, 262].forEach((t, e) => _C.tn(t, 0.3, 0.1, "triangle", e * 0.15));
      },
      bell(t) {
        ((t = t ?? 1),
          _C.tn(2093, 0.22, 0.13 * t, "sine", 0, 1700),
          _C.tn(4186, 0.12, 0.05 * t, "sine", 0),
          _C.tn(1568, 0.28, 0.11 * t, "sine", 0.11, 1300),
          _C.tn(3136, 0.14, 0.04 * t, "sine", 0.11));
      },
    },
    J5 = { shatter: 22, boom: 45, win: [30, 40, 30], coin: 10, lose: 70 };

let Q5 = -99;

function U(t, ...e) {
    try {
      if (typeof _C.TF !== "undefined" && _C.TF.active) _C.TF.snd.push({ cue: t, g: e[0], t: +performance.now().toFixed(1) });
    } catch (_) {}
    if (_C.fh && (t === "clink" || t === "tink") && !l6.has(_C.L) && _C.ut && _C.Ot.sound) {
      const n = _C.en || (_C.L === "albums" || _C.L === "albumView" ? "album" : _C.o6.has(_C.L) ? "mouse" : "btn");
      if (_C.ai[n === "mouse" ? "mouse" : n === "album" ? "albumOpen" : "btnGeneric"]) {
        (_C.dt > 0 &&
          (_C.dt--,
          _C.Xf++,
          _C.Cr(n === "mouse" ? "mouse" : n === "album" ? "albumOpen" : "btnGeneric", n === "album" ? 0.85 : 0.9)),
          (_C.R.v121snd = _C.R.v121snd || []).push(n + ":" + _C.L));
        return;
      }
    }
    if (_C.Ot.vib && J5[t] && _C.O - Q5 > 5 && navigator.vibrate) {
      Q5 = _C.O;
      try {
        navigator.vibrate(J5[t]);
      } catch {}
    }
    !_C.ut || !_C.Ot.sound || _C.dt <= 0 || (_C.dt--, _C.Xf++, f6[t](...e));
  }

_C.Xf = 0;
_C.q5 = [0, 0, 0];
_C.Ki = null;

function S0() {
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

function u6() {
    if ((_C.S0(), !_C.ut || !_C.Ot.sound)) return;
    const t = _C.ut.currentTime,
      e = _C.ol.flick / 1e3,
      n = _C.ol.total / 1e3,
      l = Math.max(0.7, (_C.ol.total - _C.ol.flick) / 1e3),
      o = e + Math.min(0.7, l * 0.8),
      i = [],
      c = _C.ut.createGain();
    ((c.gain.value = 1), c.connect(_C.$l));
    {
      const u = _C.ut.createBufferSource();
      u.buffer = Sc;
      const d = _C.ut.createBiquadFilter();
      ((d.type = "highpass"), (d.frequency.value = 800), (d.Q.value = 0.7));
      const h = _C.ut.createGain();
      (h.gain.setValueAtTime(0.7, t),
        h.gain.exponentialRampToValueAtTime(8e-4, t + 0.08),
        u.connect(d),
        d.connect(h),
        h.connect(c),
        u.start(t),
        u.stop(t + 0.1),
        i.push(u));
      const y = _C.ut.createOscillator();
      ((y.type = "sine"), (y.frequency.value = 160));
      const x = _C.ut.createGain();
      (x.gain.setValueAtTime(0.5, t),
        x.gain.exponentialRampToValueAtTime(8e-4, t + 0.08),
        y.connect(x),
        x.connect(c),
        y.start(t),
        y.stop(t + 0.1),
        i.push(y));
    }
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
      (_C._o(0.05, "lowpass", 900, 0.8, 0.18, 0),
      _C.tn(160, 0.09, 0.28, "sine", 0.02, 80),
      _C.tn(120, 0.07, 0.16, "sine", 0.03, 70));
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
      const u = _C.a.getTransform();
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
    ((_C.a.globalAlpha = o),
      _C.a.drawImage(f.c, i - f.ox / s, c - f.oy / s, f.c.width / s, f.c.height / s),
      (_C.a.globalAlpha = 1));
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
      const m = _C.a.getTransform();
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
    return ((_C.Ir.amtRed = !1), (_C.w.payLabel = { lab: s, R: f, w: y, maxW: l }), s);
  }

function an(t, e, n, l, o, i, c) {
    ((t = String(t)), (l = $f(l, c)));
    const s = c || _C.jf(t, l),
      f = Xi(t, s, _C.ii(l, s));
    _C.G(t, e + f / 2, n, l, o, i, s);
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

function G(t, e, n, l, o, i, c, s) {
    if (((t = String(t)), (l = $f(l, c)), i == null && (i = 1), /\bDEBT\b/i.test(t))) return _C.Ir(t, e, n, l, o, i, c, s);
    const f = c || _C.jf(t, l),
      u = _C.It.width / _C.S;
    let d = _C.ii(l, f),
      h = Xi(t, f, d);
    const y = _C.a.getTransform();
    if (Math.abs(y.b) < 1e-6 && Math.abs(y.c) < 1e-6 && Math.abs(y.a - u) < 0.001) {
      const b = y.e / u,
        m = 2 * Math.min(e + b - 2, _C.S - 2 - (e + b));
      for (; d > 8 && h > Math.min(m, s || 1e9);) ((d -= 4), (h = Xi(t, f, d)));
    } else if (s) for (; d > 8 && h > s;) ((d -= 4), (h = Xi(t, f, d)));
    const x = Math.round((e - h / 2) * 2) / 2;
    n = Math.round(n * 2) / 2;
    const g = _C.nx(t, f, d, o, u);
    if (
      ((_C.a.globalAlpha = i),
      _C.a.drawImage(g.c, x - g.ox / u, n - g.oy / u, g.c.width / u, g.c.height / u),
      (_C.a.globalAlpha = 1),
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
      const b = _C.a.getTransform(),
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
