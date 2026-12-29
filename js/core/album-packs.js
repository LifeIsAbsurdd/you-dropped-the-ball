// Card Album flip viewer (AVpage/AVflip), pack opening, rent & economy
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.xp = xp;
  _C.Ck = Ck;
  _C.tf = tf;
  _C.AVmove = AVmove;
  _C.AVup = AVup;
  _C.T1 = T1;
  _C.Hk = Hk;
  _C.Bk = Bk;
  _C.Wk = Wk;
  _C.am = am;
  _C.ba = ba;
  _C.E2 = E2;
  _C.im = im;
  _C.Hl = Hl;
  _C.mi = mi;
  _C.P2 = P2;
  _C.rm = rm;
  _C.E1 = E1;
  _C.O2 = O2;
  _C.C2 = C2;
  _C.fm = fm;
  _C.Gk = Gk;
  _C.Sp = Sp;
  _C.P1 = P1;
  _C.Mp = Mp;
  _C.nf = nf;
  _C.dm = dm;
  _C.$k = $k;
  _C.js = js;
  _C.lf = lf;
  _C.zr = zr;
  _C.Rp = Rp;
  _C.Ep = Ep;
  _C.hm = hm;
  _C.jr = jr;
  _C.Pp = Pp;
  _C.pm = pm;
  _C.ym = ym;
  _C.Op = Op;
  _C.af = af;
  _C.xm = xm;
  _C.gm = gm;
  _C.mm = mm;
  _C.V0 = V0;
  _C.Cp = Cp;
  _C.Fp = Fp;
  _C.Ip = Ip;
  _C.bm = bm;
  _C.Jk = Jk;
  _C.Qk = Qk;
  _C.wm = wm;
  _C.ar = ar;
  _C.Lp = Lp;
  _C.tS = tS;
  _C.C1 = C1;
  _C.eS = eS;
  _C.D2 = D2;
  _C.Dp = Dp;
  _C.Am = Am;
  _C.oS = oS;
  _C.Tm = Tm;
  _C.lS = lS;
  _C.Hp = Hp;
  _C.aS = aS;
  _C.Bp = Bp;
  _C.Rm = Rm;
  _C.Em = Em;
  _C.Pm = Pm;
  _C.Om = Om;
  _C.iS = iS;
  _C.Cm = Cm;
  _C.Np = Np;
  _C.rS = rS;
  _C.sS = sS;
  _C.$s = $s;
  _C.B2 = B2;
  _C.Yp = Yp;
  _C.Gp = Gp;
  _C.Nm = Nm;
  _C.dS = dS;
  _C.hS = hS;
  _C.pS = pS;
  _C.ja = ja;
  _C.rr = rr;
  _C.U0 = U0;
  _C.sr = sr;
  _C.fr = fr;
  _C.Kp = Kp;
  _C.bi = bi;
  _C.W2 = W2;
  _C.Up = Up;
  _C.F1 = F1;
  _C.PS = PS;
  _C.L1 = L1;
  _C.Vm = Vm;
  _C.Js = Js;
  _C.FS = FS;
  _C.IS = IS;
  _C.LS = LS;
  _C.DS = DS;
  _C.HS = HS;
  _C.BS = BS;
  _C.NS = NS;
  _C.jp = jp;
  _C.B1 = B1;
  _C.qs = qs;
  _C.jS = jS;
  _C.wi = wi;
  _C.Zs = Zs;
  _C.$m = $m;
  _C.Jm = Jm;
  _C.Qm = Qm;
  _C.pf = pf;
  _C.qm = qm;
  _C.yf = yf;
  _C.$S = $S;
  _C.t0 = t0;
  _C.vi = vi;
  _C.eb = eb;
  _C.Jr = Jr;
  _C.xo = xo;
  _C.JS = JS;
  _C.we = we;
  _C.e0 = e0;
  _C.dr = dr;
  _C.N1 = N1;
  _C.xf = xf;
  _C.Fo = Fo;
  _C.X2 = X2;
  _C.qp = qp;
  _C.nb = nb;
  _C.z2 = z2;
  _C.Zp = Zp;
  _C.ty = ty;
  _C.ob = ob;
  _C.rb = rb;
  _C.sb = sb;
  _C.ny = ny;
  _C.Q2 = Q2;
  _C.t8 = t8;
  _C.V1 = V1;
  _C.gf = gf;
  _C.td = td;
  _C.ay = ay;
  _C.pr = pr;
  _C.n8 = n8;
  _C.f8 = f8;
  _C.u8 = u8;
  _C.ry = ry;
  _C.k8 = k8;
  _C.T8 = T8;
  _C.od = od;
  _C.bb = bb;
  _C.gl = gl;
  _C.xr = xr;
  _C.Wl = Wl;
  _C.ld = ld;
  _C.ad = ad;
  _C.ro = ro;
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
  _C.N8 = N8;
  _C.xy = xy;
  _C.Db = Db;
  _C.sd = sd;
  _C.cd = cd;
  _C.Hb = Hb;
  _C.ka = ka;
  _C.G8 = G8;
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

function xp() {
    return _C.R2().length;
  }

function Ck(t) {
    _C.Ur = null;
    const e = _C.R2(),
      n = e.findIndex((l) => l.sec.id === t && l.p === 0);
    return ((_C.Nn = n < 0 ? 0 : n), (_C.Il = e[_C.Nn].sec.id), _C.Nn);
  }

_C.Ur = null;

const Fk = 400;

_C.avCoverShut = !0;

function tf(t) {
    if (_C.Ur) return !1;
    const cd = (t | 0) > 0 ? 1 : -1;
    if (_C.avCoverShut) {
      if (cd < 0) return !1;
      _C.Ur = { cover: !0, dir: 1, from: 0, to: 0, t0: performance.now(), p0: 0, tg: 1, dur: AVD };
      typeof _C.hh == "function" && _C.hh();
      return !0;
    }
    if (cd < 0 && (_C.Nn | 0) === 0) {
      _C.Ur = { cover: !0, dir: -1, from: 0, to: 0, t0: performance.now(), p0: 0, tg: 1, dur: AVD };
      typeof _C.hh == "function" && _C.hh();
      return !0;
    }
    const e = _C.xp(),
      n = Math.max(0, Math.min(e - 1, (_C.Nn | 0) + (t | 0)));
    return n === _C.Nn
      ? !1
      : ((_C.Ur = { dir: (t | 0) > 0 ? 1 : -1, from: _C.Nn, to: n, t0: performance.now(), p0: 0, tg: 1, dur: AVD }),
        typeof _C.hh == "function" && _C.hh(),
        typeof _C.ft == "function" && _C.ft(),
        !0);
  }

let tm = null,
    em = null;

function nm(t) {
    let e = t ? em : tm;
    return (
      e || ((e = document.createElement("canvas")), t ? (em = e) : (tm = e)),
      (e.width !== _C.It.width || e.height !== _C.It.height) && ((e.width = _C.It.width), (e.height = _C.It.height)),
      e.getContext("2d").drawImage(_C.It, 0, 0),
      e
    );
  }

let A1 = null,
    om = "";

function Ik(t) {
    const e = _C.It.width + "x" + _C.It.height;
    if (!A1 || om !== e)
      try {
        const n = document.createElement("canvas");
        ((n.width = _C.It.width), (n.height = _C.It.height));
        const l = n.getContext("2d");
        l.drawImage(t, 0, 0);
        const o = _C.It.width / _C.S,
          c = [
            [190, 1332, 1390, 1414],
            [270, 1250, 440, 1516],
            [680, 1250, 880, 1516],
            [1050, 1250, 1260, 1516],
          ].map((u) => {
            const d = _C.Ks(u[0], u[1]),
              h = _C.Ks(u[2], u[3]);
            return [d.x, d.y, h.x, h.y];
          }),
          s = l.getImageData(0, 0, n.width, n.height),
          f = s.data;
        for (let u = 0; u < n.height; u++)
          for (let d = 0; d < n.width; d++) {
            const h = (u * n.width + d) * 4,
              y = d / o,
              x = u / o;
            let g = !1;
            for (const T of c)
              if (y >= T[0] && y <= T[2] && x >= T[1] && x <= T[3]) {
                g = !0;
                break;
              }
            const b = f[h],
              m = f[h + 1],
              k = f[h + 2],
              v = Math.max(b, m, k),
              A = Math.min(b, m, k);
            f[h + 3] = g && v < 195 && v - A < 45 ? 255 : 0;
          }
        {
          const u = n.width,
            d = n.height,
            h = new Uint8Array(u * d),
            y = new Uint8Array(u * d),
            x = c[0],
            g = Math.floor(x[0] * o),
            b = Math.ceil(x[2] * o),
            m = Math.floor(x[1] * o),
            k = Math.ceil(x[3] * o),
            v = [];
          for (let A = Math.max(0, m); A < Math.min(d, k); A++)
            for (let T = Math.max(0, g); T < Math.min(u, b); T++) {
              const C = A * u + T;
              f[C * 4 + 3] && !h[C] && ((h[C] = 1), v.push(C));
            }
          for (; v.length;) {
            const A = v.pop();
            y[A] = 1;
            const T = A % u,
              C = (A - T) / u;
            for (let H = -1; H <= 1; H++)
              for (let I = -1; I <= 1; I++) {
                const D = T + I,
                  W = C + H;
                if (D < 0 || W < 0 || D >= u || W >= d) continue;
                const z = W * u + D;
                !h[z] && f[z * 4 + 3] && ((h[z] = 1), v.push(z));
              }
          }
          for (let A = 0; A < u * d; A++) y[A] || (f[A * 4 + 3] = 0);
          for (let A = 1; A < c.length; A++) {
            const T = c[A],
              C = Math.max(0, Math.floor(T[0] * o)),
              H = Math.min(u, Math.ceil(T[2] * o)),
              I = Math.max(0, Math.floor(T[1] * o)),
              D = Math.min(d, Math.ceil(T[3] * o));
            for (let W = I; W < D; W++) {
              if (W >= m && W < k) continue;
              let z = -1,
                q = -1;
              for (let it = C; it < H; it++) {
                const rt = W * u + it;
                f[rt * 4 + 3] &&
                  Math.max(f[rt * 4], f[rt * 4 + 1], f[rt * 4 + 2]) < 120 &&
                  (z < 0 && (z = it), (q = it));
              }
              for (let it = C; it < H; it++) {
                const rt = W * u + it;
                (z < 0 || it < z || it > q) && (f[rt * 4 + 3] = 0);
              }
            }
          }
        }
        (l.putImageData(s, 0, 0), (A1 = n), (om = e));
      } catch {
        A1 = null;
        return;
      }
    A1 && _C.a.drawImage(A1, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X);
  }

function Lk() {
    const t = _C.Ur,
      e = Math.max(0, Math.min(1, (performance.now() - t.t0) / Fk));
    if (e >= 1) {
      ((_C.Nn = t.to), (_C.Ur = null), _C.T1());
      return;
    }
    if (e >= 0.96) {
      ((_C.Nn = t.to), _C.T1());
      return;
    }
    const n = performance.now();
    ((_C.Nn = t.to), _C.T1());
    const l = nm(0);
    ((_C.Nn = t.from), _C.T1());
    const o = nm(1),
      i = _C.Ks(196, 296),
      c = _C.Ks(1366, 2392),
      s = _C.Ks(196, 1250),
      f = _C.Ks(196, 1516),
      u = i.x,
      d = c.x,
      h = d - u,
      y = i.y,
      x = c.y,
      g = x - y,
      b = s.y,
      m = f.y,
      k = t.dir > 0,
      v = k ? 1 : -1,
      A = Math.PI,
      T = g / 390,
      C = _C.It.width / _C.S,
      H = _C.It.height / _C.X,
      I = (b + m) / 2,
      D = k ? m - I : I - b,
      W = k ? x - I : I - y,
      z = (Y) => (Y <= 0 ? 0 : Y >= 1 ? 1 : Y * Y * (3 - 2 * Y)),
      q = (Y, Z) => Math.max(0, Math.min(1, (e - Y) / (Z - Y))),
      it = 0.65,
      rt = 12,
      pt = Math.tanh(rt / 2),
      st = (34 * A) / 180,
      Mt = (Y) =>
        Y <= 0
          ? 0
          : Y >= 1
            ? A
            : A * (0.5 + (0.5 * Math.tanh(rt * (Y - 0.5))) / pt) +
              (Y > 0.5 ? st * Math.pow(Math.sin(2 * A * (Y - 0.5)), 2) : 0),
      _t = q(0.02, 0.96),
      se = (1 + it) * (0.55 * _t + 0.45 * z(_t)),
      Qe = (Y) => {
        const Z = Math.min(0.6, Math.tan(Math.min(1.5, Y / 2)));
        return Math.cos(Y) + Z * Math.sin(Y);
      },
      qe = 0.045 * h,
      sn = 1 + (2 * qe) / h,
      to = (u + d) / 2,
      un = 4,
      gt = Math.round(I * H),
      Pt = gt / H,
      Qt = un / H,
      ke = Math.ceil(W / Qt),
      ie = 12,
      je = 0.09 * Math.sin(A * _t),
      eo = Math.round(u * C),
      Mn = Math.round(h * C),
      oe = [],
      Io = [];
    for (let Y = 0; Y <= ie; Y++) {
      const Z = Math.round((Y * Mn) / ie);
      oe.push(Z);
      const r = 2 * Math.abs(Z / Mn - 0.5);
      Io.push(je * r * r);
    }
    const ia = (Y, Z) => Mt(se - Z - it * (1 - Y / W)),
      yn = [];
    for (let Y = 0; Y <= ie; Y++) {
      const Z = [],
        r = oe[Y] / Mn;
      let p = 0,
        M = 0;
      for (let F = 0; F <= ke; F++) {
        const V = Math.min(W, F * Qt);
        if (F > 0) {
          const ct = Math.min(W, (F - 1) * Qt),
            mt = V - ct,
            Ft = ia((V + ct) / 2, Io[Y]);
          ((p += mt * Math.max(-1, Qe(Ft))), (M = Math.max(0, M + mt * Math.sin(Ft))));
        }
        const J = 1 + (sn - 1) * Math.sqrt(Math.min(1, M / (0.6 * W)));
        Z.push({ x: to + (r - 0.5) * h * J, y: Pt + v * p, Z: M, s: V });
      }
      yn.push(Z);
    }
    const ko = un * ke + un;
    let il = window.__curlTex;
    if (!il || il.w !== Mn || il.h !== ko) {
      const Y = () => {
        const Z = document.createElement("canvas");
        return ((Z.width = Mn), (Z.height = ko), Z);
      };
      ((il = { w: Mn, h: ko, f: Y(), b: Y() }), (window.__curlTex = il));
    }
    const Li = il.f.getContext("2d"),
      us = il.b.getContext("2d"),
      ds = (Y, Z, r) => {
        (Y.setTransform(1, 0, 0, 1, 0, 0),
          Y.clearRect(0, 0, Mn, ko),
          (Y.imageSmoothingEnabled = !1),
          r > 0
            ? Y.drawImage(Z, eo, gt, Mn, ko, 0, 0, Mn, ko)
            : (Y.setTransform(1, 0, 0, -1, 0, ko),
              Y.drawImage(Z, eo, gt - ko, Mn, ko, 0, 0, Mn, ko),
              Y.setTransform(1, 0, 0, 1, 0, 0)));
      };
    (ds(Li, o, v), ds(us, l, -v));
    const Sr = (Y) => Math.max(0, Math.min(1, Y)),
      cc = (40 * A) / 180,
      hs = (70 * A) / 180,
      Ze = (121 * A) / 180,
      ps = [];
    for (let Y = 0; Y < ie; Y++) {
      const Z = (Io[Y] + Io[Y + 1]) / 2,
        r = yn[Y],
        p = yn[Y + 1];
      for (let M = 0; M < ke; M++) {
        if (r[M + 1].s <= D) continue;
        const F = ia((r[M].s + r[M + 1].s) / 2, Z),
          V = Math.max(-1, Qe(F)),
          J = V >= 0,
          ct = (r[M].Z + p[M].Z + r[M + 1].Z + p[M + 1].Z) / 4,
          mt = Math.min(1, ct / (3 * T)),
          Ft = J
            ? 0.05 * Math.sin(F) + 0.3 * Math.pow(Sr((F - cc) / (Ze - cc)), 2)
            : 0.04 * Math.abs(Math.sin(F)) +
              0.5 * Math.pow(1 - Sr((F - Ze) / ((52 * A) / 180)), 1.2) +
              0.22 * Sr((F - A) / st),
          bt = J ? 0.12 * Math.pow(Math.max(0, Math.sin(A * Sr((F - hs) / (Ze - hs)))), 1.5) * mt : 0,
          ce = J ? Li : us,
          Ve = oe[Y + 1] - oe[Y];
        Ft > 0.004 && ((ce.fillStyle = "rgba(40,26,12," + Ft.toFixed(3) + ")"), ce.fillRect(oe[Y], un * M, Ve, un));
        const Mo = 0.4 * Sr(1 - Math.abs(V) / 0.35) * mt;
        (Mo > 0.004 &&
          ((ce.fillStyle = J ? "rgba(226,210,186," + Mo.toFixed(3) + ")" : "rgba(150,128,102," + Mo.toFixed(3) + ")"),
          ce.fillRect(oe[Y], un * M, Ve, un)),
          bt > 0.004 &&
            ((ce.fillStyle = "rgba(255,247,228," + bt.toFixed(3) + ")"), ce.fillRect(oe[Y], un * M, Ve, un)),
          ps.push({ j: Y, i: M, face: J, z: ct, flat: ct < 1e-6 && Math.abs(V) > 0.999 }));
      }
    }
    const So = _C.a.getTransform(),
      ra = _C.a.imageSmoothingEnabled;
    let Di = 0;
    const ys = (Y, Z, r, p) => {
      const M = yn[Z][r],
        F = yn[Z + 1][r],
        V = yn[Z][p],
        J = yn[Z + 1][p],
        ct = F.x - M.x,
        mt = F.y - M.y,
        Ft = (V.x - M.x + (J.x - F.x)) / 2,
        bt = (V.y - M.y + (J.y - F.y)) / 2,
        ce = Math.hypot(ct * C, mt * H),
        Ve = Math.abs(bt * H);
      if (ce < 0.01) return;
      const Mo = 0.6 / ce,
        Ml = 0.6 / Math.max(Ve, 0.01);
      (_C.a.setTransform(
        So.a * ct + So.c * mt,
        So.b * ct + So.d * mt,
        So.a * Ft + So.c * bt,
        So.b * Ft + So.d * bt,
        So.a * M.x + So.c * M.y + So.e,
        So.b * M.x + So.d * M.y + So.f,
      ),
        _C.a.drawImage(Y, oe[Z], un * r, oe[Z + 1] - oe[Z], un * (p - r), -Mo, -Ml, 1 + 2 * Mo, 1 + 2 * Ml),
        Di++);
    };
    ((_C.a.imageSmoothingEnabled = !0),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(u, y - 0.5, h, g + 1),
      _C.a.clip(),
      _C.a.drawImage(l, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X),
      _C.a.save(),
      _C.a.beginPath(),
      k ? _C.a.rect(u, y - 1, h, I - y + 1) : _C.a.rect(u, I, h, x - I + 1),
      _C.a.clip(),
      _C.a.drawImage(o, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X),
      _C.a.restore());
    const f0 = 2.5 * T;
    {
      _C.a.save();
      for (const [Y, Z] of [
        [0.5, 0.15],
        [0.85, 0.1],
        [1.25, 0.06],
      ]) {
        _C.a.beginPath();
        let r = !1;
        const p = (M, F) => {
          const V = Math.sign(M.y - I) || v;
          return [M.x + F * Y * 0.05 * M.Z + Y * 0.04 * M.Z, M.y + V * Y * 0.2 * M.Z];
        };
        for (let M = 0; M + 2 <= ke; M += 2) {
          const F = yn[ie >> 1][M].Z + yn[ie >> 1][M + 2].Z;
          if (yn[0][M + 2].s <= D || F < f0) continue;
          const V = [],
            J = [];
          for (let Ft = 0; Ft <= ie; Ft++) {
            const bt = Ft === 0 ? -1 : Ft === ie ? 1 : 0;
            (V.push(p(yn[Ft][M], bt)), J.push(p(yn[Ft][M + 2], bt)));
          }
          (((yn[0][M + 2].y - yn[0][M].y) * 1 >= 0 ? V.concat(J.reverse()) : J.concat(V.reverse())).forEach((Ft, bt) =>
            bt ? _C.a.lineTo(Ft[0], Ft[1]) : _C.a.moveTo(Ft[0], Ft[1]),
          ),
            _C.a.closePath(),
            (r = !0));
        }
        r && ((_C.a.fillStyle = "rgba(30,18,8," + Z + ")"), _C.a.fill("nonzero"));
      }
      _C.a.restore();
    }
    {
      let Y = null;
      const Z = () => {
        Y && (ys(Y.tex, Y.j, Y.ia, Y.ib), (Y = null));
      };
      for (const r of ps) {
        if (r.z >= f0) continue;
        const p = r.face ? il.f : il.b;
        if (r.flat && Y && Y.j === r.j && Y.tex === p && Y.ib === r.i) {
          Y.ib = r.i + 1;
          continue;
        }
        (Z(), r.flat ? (Y = { tex: p, j: r.j, ia: r.i, ib: r.i + 1 }) : ys(p, r.j, r.i, r.i + 1));
      }
      Z();
    }
    (_C.a.setTransform(So),
      _C.a.restore(),
      (_C.a.imageSmoothingEnabled = ra),
      Ik(o),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(u - qe - 0.5, y - 0.5, h + 2 * qe + 1, g + 1),
      _C.a.clip());
    const u0 = ps.filter((Y) => Y.z >= f0).sort((Y, Z) => Y.z - Z.z);
    for (const Y of u0) ys(Y.face ? il.f : il.b, Y.j, Y.i, Y.i + 1);
    _C.a.setTransform(So);
    {
      const Y = yn[ie >> 1][ke],
        Z = Math.min(1, Y.Z / (4 * T));
      if (Z > 0.02) {
        ((_C.a.lineWidth = 1), (_C.a.strokeStyle = "rgba(90,64,40," + (0.45 * Z).toFixed(3) + ")"), _C.a.beginPath());
        for (let p = 0; p <= ie; p++) {
          const M = yn[p][ke];
          p ? _C.a.lineTo(M.x, M.y) : _C.a.moveTo(M.x, M.y);
        }
        _C.a.stroke();
        const r = Math.sign(yn[ie >> 1][ke - 1].y - Y.y || 1);
        ((_C.a.lineWidth = 0.7), (_C.a.strokeStyle = "rgba(255,250,236," + (0.5 * Z).toFixed(3) + ")"), _C.a.beginPath());
        for (let p = 0; p <= ie; p++) {
          const M = yn[p][ke];
          p ? _C.a.lineTo(M.x, M.y + r * 0.8) : _C.a.moveTo(M.x, M.y + r * 0.8);
        }
        _C.a.stroke();
      }
    }
    (_C.a.restore(),
      (_C.a.imageSmoothingEnabled = ra),
      (window.__curlDbg = {
        u: e,
        tipY: yn[ie >> 1][ke].y,
        tipZ: yn[ie >> 1][ke].Z,
        nDraw: Di,
        ms: performance.now() - n,
      }),
      (_C.w.cards = []));
  }

const AVB = { p: new Image(), r: new Image() };

AVB.s = new Image();

AVB.s.src = "./assets/img_201_src.webp";

AVB.p.src = "./assets/img_202_src.webp";

AVB.r.src = "./assets/img_203_src.webp";

const AV = {
      k: 288 / 720,
      slots: [
        [106, 304, 332, 657],
        [383, 304, 611, 657],
        [106, 703, 332, 1055],
        [383, 703, 611, 1055],
      ],
      band: [95, 219, 622, 261],
      num: 1108,
      numDy: 0,
      page: [70, 156, 652, 1150],
      ring: [40, 63],
      hb: 65.5,
    },
    AVD = 460;

function AVr(r) {
    const k = AV.k;
    return { x: r[0] * k, y: r[1] * k, w: (r[2] - r[0]) * k, h: (r[3] - r[1]) * k };
  }

function AVmatUpgrade() {
    const k = AV.k;
    _C.a.save();
    _C.a.imageSmoothingEnabled = true;
    const lx0 = 17.5,
      ly0 = 27.5,
      lx1 = 273.5,
      ly1 = 468.5;
    const px0 = AV.page[0] * k,
      py0 = AV.page[1] * k,
      px1 = AV.page[2] * k,
      py1 = AV.page[3] * k;
    _C.a.save();
    _C.a.beginPath();
    _C.a.rect(lx0, ly0, lx1 - lx0, ly1 - ly0);
    _C.a.rect(px0, py0, px1 - px0, py1 - py0);
    _C.a.clip("evenodd");
    for (let i = 0; i < 1400; i++) {
      const x = lx0 + (((i * 73) % 1000) / 1000) * (lx1 - lx0);
      const y = ly0 + (((i * 191) % 997) / 997) * (ly1 - ly0);
      const warm = i % 3 !== 0;
      _C.a.fillStyle = warm ? "rgba(255,206,160,0.07)" : "rgba(28,8,4,0.12)";
      _C.a.fillRect(x, y, 1.15, 0.85);
    }
    const sheen = _C.a.createLinearGradient(lx0, ly0, lx1, ly1);
    sheen.addColorStop(0, "rgba(255,214,170,0.10)");
    sheen.addColorStop(0.45, "rgba(255,214,170,0)");
    sheen.addColorStop(1, "rgba(40,12,6,0.10)");
    _C.a.fillStyle = sheen;
    _C.a.fillRect(lx0, ly0, lx1 - lx0, ly1 - ly0);
    _C.a.restore();
    _C.a.save();
    _C.a.strokeStyle = "rgba(32,12,8,0.55)";
    _C.a.lineWidth = 1.6;
    _C.a.strokeRect(px0 + 0.8, py0 + 0.8, px1 - px0 - 1.6, py1 - py0 - 1.6);
    _C.a.strokeStyle = "rgba(18,6,4,0.42)";
    _C.a.lineWidth = 2.4;
    _C.a.beginPath();
    _C.a.moveTo(px0 + 1.2, py0 + 3);
    _C.a.lineTo(px0 + 1.2, py1 - 3);
    _C.a.stroke();
    _C.a.strokeStyle = "rgba(255,220,180,0.16)";
    _C.a.lineWidth = 0.8;
    _C.a.beginPath();
    _C.a.moveTo(px0 + 3.1, py0 + 4);
    _C.a.lineTo(px0 + 3.1, py1 - 4);
    _C.a.stroke();
    _C.a.restore();
    const brass = (x, y, sx, sy) => {
      _C.a.save();
      _C.a.translate(x, y);
      _C.a.scale(sx, sy);
      const g = _C.a.createLinearGradient(0, 0, 16, 16);
      g.addColorStop(0, "#f0d48a");
      g.addColorStop(0.35, "#c9a24a");
      g.addColorStop(0.7, "#8d6824");
      g.addColorStop(1, "#e6c36a");
      _C.a.fillStyle = g;
      _C.a.beginPath();
      _C.a.moveTo(0, 0);
      _C.a.lineTo(15, 0);
      _C.a.lineTo(15, 4.2);
      _C.a.lineTo(4.2, 4.2);
      _C.a.lineTo(4.2, 15);
      _C.a.lineTo(0, 15);
      _C.a.closePath();
      _C.a.fill();
      _C.a.strokeStyle = "rgba(70,46,12,0.75)";
      _C.a.lineWidth = 0.7;
      _C.a.stroke();
      _C.a.fillStyle = "rgba(255,244,200,0.55)";
      _C.a.beginPath();
      _C.a.ellipse(4.2, 3.2, 2.2, 1.1, -0.6, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.fillStyle = "rgba(60,40,12,0.7)";
      _C.a.beginPath();
      _C.a.arc(3.1, 3.1, 0.7, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
    };
    brass(lx0 + 1.2, 43.9, 1, 1);
    brass(lx1 - 1.2, 43.9, -1, 1);
    brass(lx0 + 1.2, ly1 - 1.2, 1, -1);
    brass(lx1 - 1.2, ly1 - 1.2, -1, -1);
    const rings = [78, 122, 166, 210];
    for (const rx of rings) {
      const cy = py0 + 1.5;
      _C.a.save();
      _C.a.strokeStyle = "#6e4e1c";
      _C.a.lineWidth = 2.6;
      _C.a.beginPath();
      _C.a.ellipse(rx, cy, 3.3, 6.2, 0, 0, Math.PI * 2);
      _C.a.stroke();
      _C.a.strokeStyle = "#d4b05a";
      _C.a.lineWidth = 1.5;
      _C.a.beginPath();
      _C.a.ellipse(rx, cy, 3.3, 6.2, 0, Math.PI * 1.05, Math.PI * 1.85);
      _C.a.stroke();
      _C.a.strokeStyle = "rgba(255,236,180,0.85)";
      _C.a.lineWidth = 0.7;
      _C.a.beginPath();
      _C.a.ellipse(rx - 0.4, cy - 0.6, 2.4, 4.6, 0, Math.PI * 1.15, Math.PI * 1.55);
      _C.a.stroke();
      _C.a.restore();
    }
    for (let s = 0; s < 4; s++) {
      const v = AVr(AV.slots[s]);
      _C.a.save();
      _C.a.beginPath();
      _C.a.rect(v.x + 1.5, v.y + 1.5, v.w - 3, v.h - 3);
      _C.a.clip();
      const sg = _C.a.createLinearGradient(v.x, v.y, v.x + v.w, v.y + v.h);
      sg.addColorStop(0, "rgba(255,255,255,0.16)");
      sg.addColorStop(0.28, "rgba(255,255,255,0.03)");
      sg.addColorStop(0.55, "rgba(255,255,255,0)");
      sg.addColorStop(0.78, "rgba(255,255,255,0.07)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      _C.a.fillStyle = sg;
      _C.a.fillRect(v.x, v.y, v.w, v.h);
      _C.a.strokeStyle = "rgba(255,255,255,0.22)";
      _C.a.lineWidth = 0.8;
      _C.a.beginPath();
      _C.a.moveTo(v.x + 3, v.y + v.h - 4);
      _C.a.lineTo(v.x + v.w - 4, v.y + 3);
      _C.a.stroke();
      _C.a.restore();
    }
    _C.a.restore();
  }

function AVpage(t) {
    const e = _C.R2();
    t = Math.max(0, Math.min(e.length - 1, t | 0));
    const n = e[t],
      l = n.sec;
    ((_C.a.fillStyle = "rgb(8,8,10)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8), (_C.a.imageSmoothingEnabled = !0));
    _C.a.imageSmoothingQuality = "high";
    _C.j.album_flip && _C.j.album_flip.width
      ? _C.a.drawImage(_C.j.album_flip, 0, 0, _C.S, _C.X)
      : _C.j.home_binder && _C.a.drawImage(_C.j.home_binder, _C.Zc.x, _C.Zc.y, _C.Zc.w, _C.Zc.h);
    const o = [],
      i = n.p * 4;
    for (let k = 0; k < 4; k++) {
      const v = AVr(AV.slots[k]),
        A = l.list[i + k],
        T = 3;
      let I = v.w - 2 * T,
        D = I * 1.5;
      D > v.h - 2 * T && ((D = v.h - 2 * T), (I = D / 1.5));
      const W = v.x + (v.w - I) / 2,
        z = v.y + (v.h - D) / 2;
      (A &&
        A.has &&
        A.id != null &&
        (_C.a.save(),
        _C.a.translate(W + I / 2, z + D / 2),
        _C.A2(-I / 2, -D / 2, I, D, A.id, A.holo),
        A.holo && _C.k1(I, D),
        _C.a.restore(),
        (function () {
          const tot = A.holo ? A.n || 0 : A.total || A.n || 0;
          if (tot > 1) {
            const tx = "x" + tot,
              bw = Math.max(18, _C.wt(tx, 1, "S") + 6),
              bh = 13,
              bx = W + (I - bw) / 2,
              by = z + D - bh;
            ((function () {
              const T = _C.a.getTransform(),
                u = T.a,
                X0 = Math.round(bx * u + T.e),
                Y0 = Math.round(by * u + T.f),
                X1 = Math.round((bx + bw) * u + T.e),
                Y1 = Math.round((by + bh) * u + T.f);
              _C.a.save();
              _C.a.setTransform(1, 0, 0, 1, 0, 0);
              _C.a.fillStyle = "rgba(8,10,16,0.92)";
              _C.a.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
              _C.a.restore();
            })(),
              (function () {
                const T = _C.a.getTransform(),
                  u = T.a,
                  g = _C.nx(tx, "S", _C.ii(1, "S"), "rgb(255,230,130)", _C.It.width / _C.S);
                let cv = g.c,
                  dd = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
                let L = 1e9,
                  Rr = -1,
                  Tp = 1e9,
                  B = -1;
                for (let yy = 0; yy < cv.height; yy++)
                  for (let xx = 0; xx < cv.width; xx++) {
                    const o = (yy * cv.width + xx) * 4;
                    if (dd[o + 3] > 40 && dd[o] > 170 && dd[o + 1] > 140 && dd[o + 2] < 200) {
                      if (xx < L) L = xx;
                      if (xx > Rr) Rr = xx;
                      if (yy < Tp) Tp = yy;
                      if (yy > B) B = yy;
                    }
                  }
                const gw = cv.width,
                  gh = cv.height,
                  nc = document.createElement("canvas");
                nc.width = gw;
                nc.height = gh;
                const ng = nc.getContext("2d"),
                  im = ng.createImageData(gw, gh),
                  od = im.data;
                const isY = (xx, yy) => {
                  if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) return false;
                  const o = (yy * gw + xx) * 4;
                  return dd[o + 3] > 40 && dd[o] > 170 && dd[o + 1] > 140 && dd[o + 2] < 200;
                };
                for (let yy = 0; yy < gh; yy++)
                  for (let xx = 0; xx < gw; xx++) {
                    const o = (yy * gw + xx) * 4;
                    if (isY(xx, yy)) {
                      od[o] = dd[o];
                      od[o + 1] = dd[o + 1];
                      od[o + 2] = dd[o + 2];
                      od[o + 3] = 255;
                    } else {
                      let near = false;
                      for (let j = -1; j <= 1 && !near; j++)
                        for (let i = -1; i <= 1; i++) {
                          if ((i || j) && isY(xx + i, yy + j)) {
                            near = true;
                            break;
                          }
                        }
                      if (near) {
                        od[o] = 0;
                        od[o + 1] = 0;
                        od[o + 2] = 0;
                        od[o + 3] = 255;
                      }
                    }
                  }
                ng.putImageData(im, 0, 0);
                cv = nc;
                const X0 = Math.round(bx * u + T.e),
                  Y0 = Math.round(by * u + T.f),
                  X1 = Math.round((bx + bw) * u + T.e),
                  Y1 = Math.round((by + bh) * u + T.f),
                  lw = Math.max(1, Math.round(u)),
                  dx = Math.round((X0 + X1) / 2 - (L + Rr + 1) / 2),
                  dy = Math.round((Y0 + Y1) / 2 - (Tp + B + 1) / 2);
                _C.a.save();
                _C.a.setTransform(1, 0, 0, 1, 0, 0);
                _C.a.drawImage(cv, dx, dy);
                _C.a.fillStyle = "rgb(245,204,96)";
                _C.a.fillRect(X0, Y0, X1 - X0, lw);
                _C.a.fillRect(X0, Y1 - lw, X1 - X0, lw);
                _C.a.fillRect(X0, Y0, lw, Y1 - Y0);
                _C.a.fillRect(X1 - lw, Y0, lw, Y1 - Y0);
                _C.a.restore();
              })());
          }
        })()),
        o.push({
          x: W,
          y: z,
          w: I,
          h: D,
          id: A && A.id,
          has: !!(A && A.has),
          src: A && A.src,
          holo: !!(A && A.holo),
          n: (A && A.n) || 0,
          rot: 0,
          sleeve: { x: v.x, y: v.y, w: v.w, h: v.h },
        }));
    }
    const c = l.id === "holo" ? (l.prog.n ? l.prog.n + " OWNED" : "NONE YET") : l.prog.n + " / " + l.prog.total,
      s = l.name.toUpperCase().replace(/&/g, "AND") + " " + c,
      f = AVr(AV.band);
    {
      const k = _C.wt(s, 1.5, "S") <= f.w - 18 ? 1.5 : 1,
        v = _C.ii(k, "S");
      _C.G(s, f.x + f.w / 2, f.y + f.h / 2 - 0.3125 * v, k, _C.tt, 1, "S", f.w - 12);
    }
    {
      const k = t + 1 + " / " + e.length,
        v = Math.min(_C.Tn(k, 90, 1.5, "T"), 8 / (0.625 * _C.ii(1, "T"))),
        A = Math.round(Math.max(44, _C.wt(k, v, "T") + 16)),
        T = 14,
        PT = 437.5,
        C = 1108 * AV.k;
      ((_C.a.fillStyle = "rgba(8,12,18,0.92)"),
        _C.a.fillRect(_C.S / 2 - A / 2, PT, A, T),
        (_C.a.strokeStyle = _C.tt),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(_C.S / 2 - A / 2 + 0.5, PT + 0.5, A - 1, T - 1));
      {
        AV.ink = AV.ink || {};
        const ky = k + "|" + v,
          dx = AV.ink[ky] || 0,
          ny = Math.round((C - 0.3125 * _C.ii(v, "T")) * 2) / 2 + 0.5 + AV.numDy;
        _C.G(k, _C.S / 2 + 0.5 + dx, ny, v, _C.tt, 1, "T");
        if (AV.ink[ky] == null)
          try {
            const u = _C.It.width / _C.S,
              x0 = Math.round((_C.S / 2 - A / 2 + 2) * u),
              y0 = Math.round((PT + 2) * u),
              ww = Math.round((A - 4) * u),
              hh2 = Math.round((T - 4) * u),
              dd = _C.It.getContext("2d").getImageData(x0, y0, ww, hh2).data;
            let L = 1e9,
              R = -1;
            for (let yy = 0; yy < hh2; yy++)
              for (let xx = 0; xx < ww; xx++) {
                const o = (yy * ww + xx) * 4;
                dd[o] + dd[o + 1] + dd[o + 2] > 300 && (xx < L && (L = xx), xx > R && (R = xx));
              }
            AV.ink[ky] = R >= 0 ? Math.round((ww - 1 - R - L) / 2) / u : 0;
          } catch (e) {
            AV.ink[ky] = 0;
          }
      }
    }
    return { sec: l, cards: o };
  }

function AVbtns() {
    const x = 70,
      y = 24,
      gH = (k, v, A) => {
        (_C.a.save(),
          _C.a.translate(k, v),
          (_C.a.fillStyle = "rgba(8,8,12,0.9)"),
          _C.a.fillRect(-x / 2, -y / 2, x, y),
          (_C.a.strokeStyle = _C.tt),
          (_C.a.lineWidth = 1),
          _C.a.strokeRect(-x / 2 + 0.5, -y / 2 + 0.5, x - 1, y - 1));
        const T = Math.min(_C.Tn(A, x - 14, 2, "T"), (y - 6) / (0.625 * _C.ii(1, "T")));
        return (_C.G(A, 0, -0.3125 * _C.ii(T, "T"), T, _C.tt, 1, "T"), _C.a.restore(), { x: k - x / 2, y: v - y / 2, w: x, h: y });
      },
      b = gH(_C.S - 8 - x / 2, 5 + y / 2, "BACK");
    _C.w.back = _C.w.playBack = { x: b.x - 2, y: b.y - 4, w: b.w + 4, h: b.h + 8, lab: "BACK", rot: 0 };
    const m = gH(8 + x / 2, _C.X - 5 - y / 2, "PACKS");
    _C.w.albumPacks = { x: m.x - 2, y: m.y - 4, w: m.w + 4, h: m.h + 8, lab: "PACKS", rot: 0 };
    const k = AV.k;
    ((_C.w.binder = {
      x: AV.page[0] * k,
      y: AV.page[1] * k,
      w: (AV.page[2] - AV.page[0]) * k,
      h: (AV.page[3] - AV.page[1]) * k,
    }),
      (_C.w.prev = { x: 0, y: 0, w: _C.S, h: 44, lab: "PREV", rot: 0 }),
      (_C.w.next = { x: 0, y: _C.X - 44, w: _C.S, h: 44, lab: "NEXT", rot: 0 }));
  }

function AVRP(front, hy) {
    return;
    const g0 = AVB.r;
    if (!g0.complete || !g0.naturalWidth) return;
    const ry = _C.X / 512;
    _C.a.save();
    _C.a.imageSmoothingEnabled = !0;
    _C.a.beginPath();
    if (front) _C.a.rect(0, hy, _C.S, _C.X - hy);
    else _C.a.rect(0, 0, _C.S, hy);
    _C.a.clip();
    _C.a.drawImage(g0, 0, 40 * ry, _C.S, 44 * ry);
    _C.a.restore();
  }

function AVholes(hy, rx, ry, al) {
    return;
    if (al <= 0) return;
    const cols = [47.5, 75, 102.5, 131, 159, 186, 214, 241];
    _C.a.save();
    _C.a.globalAlpha = Math.min(1, al);
    _C.a.beginPath();
    for (const c of cols) {
      _C.a.moveTo(c + rx, hy);
      _C.a.ellipse(c, hy, rx, ry, 0, 0, Math.PI * 2);
    }
    _C.a.clip();
    const g0 = AVB.r;
    if (g0.complete && g0.naturalWidth) {
      const ry2 = _C.X / 512;
      _C.a.imageSmoothingEnabled = !0;
      _C.a.drawImage(g0, 0, 40 * ry2, _C.S, 44 * ry2);
    }
    _C.a.fillStyle = "rgba(0,0,0,0.35)";
    _C.a.beginPath();
    for (const c of cols) {
      _C.a.moveTo(c + rx, hy);
      _C.a.ellipse(c, hy, rx, ry, 0, Math.PI, Math.PI * 2);
    }
    _C.a.fill();
    _C.a.restore();
    _C.a.save();
    _C.a.globalAlpha = Math.min(1, al);
    for (const c of cols) {
      _C.a.strokeStyle = "rgba(120,96,66,0.75)";
      _C.a.lineWidth = 0.8;
      _C.a.beginPath();
      _C.a.ellipse(c, hy, rx + 0.4, ry + 0.4, 0, 0, Math.PI * 2);
      _C.a.stroke();
      _C.a.strokeStyle = "rgba(40,28,18,0.55)";
      _C.a.lineWidth = 1.2;
      _C.a.beginPath();
      _C.a.ellipse(c, hy, rx - 0.3, ry - 0.3, 0, Math.PI * 1.05, Math.PI * 1.95);
      _C.a.stroke();
    }
    _C.a.restore();
  }

function AVblank(tp, bt, wf) {
    const hh = bt - tp;
    if (hh <= 0.05) return;
    const rows = Math.max(1, Math.ceil(hh * 2));
    for (let r = 0; r < rows; r++) {
      const Y = tp + r * 0.5;
      const o = wf(Y + 0.25);
      const t = hh <= 1 ? 1 : (Y - tp) / hh;
      const sh = 1.0 - 0.06 * t;
      _C.a.fillStyle = "rgb(" + Math.round(229 * sh) + "," + Math.round(211 * sh) + "," + Math.round(184 * sh) + ")";
      _C.a.fillRect(o[0], Y, o[1], Math.min(0.55, bt - Y + 0.05));
    }
    const o0 = wf(tp + 0.25),
      o1 = wf(bt - 0.25);
    _C.a.fillStyle = "rgba(120,96,66,0.55)";
    _C.a.fillRect(o0[0], tp, 1, hh);
    _C.a.fillRect(o0[0] + o0[1] - 1, tp, 1, hh);
    _C.a.fillStyle = "rgba(110,86,58,0.6)";
    _C.a.fillRect(o1[0], bt - 1, o1[1], 1);
  }

function AVringMask(src) {
    if (AV.rm && AV.rm.src === src) return AV.rm.cv;
    const cv = document.createElement("canvas");
    cv.width = src.width;
    cv.height = src.height;
    const c = cv.getContext("2d");
    const sx = src.width / _C.S,
      sy = src.height / _C.X,
      y0 = Math.round(44 * sy),
      y1 = Math.round(80 * sy);
    c.drawImage(src, 0, 0);
    const im = c.getImageData(0, 0, cv.width, cv.height),
      d = im.data,
      W = cv.width,
      keep = new Uint8Array(W * cv.height),
      cols = [47.5, 75, 102.5, 131, 159, 186, 214, 241],
      hw = Math.round((9 * sx) / 2);
    const lum = (o) => (d[o] + d[o + 1] + d[o + 2]) / 3;
    for (const q of cols) {
      const cx = Math.round(q * sx);
      for (let y = y0; y < y1; y++) {
        let a0 = -1,
          a1 = -1;
        for (let x = cx - hw; x <= cx + hw; x++)
          if (lum((y * W + x) * 4) < 46) {
            a0 = x;
            break;
          }
        for (let x = cx + hw; x >= cx - hw; x--)
          if (lum((y * W + x) * 4) < 46) {
            a1 = x;
            break;
          }
        let br = 0;
        for (let x = a0; x <= a1; x++) lum((y * W + x) * 4) > 90 && br++;
        if (a0 >= 0 && a1 > a0 + 2 && a0 < cx && a1 > cx && br >= Math.max(1, Math.round(sx)))
          for (let x = a0; x <= a1; x++) keep[y * W + x] = 1;
      }
    }
    for (let k = 0; k < keep.length; k++) d[k * 4 + 3] = keep[k] ? 255 : 0;
    c.putImageData(im, 0, 0);
    AV.rm = { src, cv };
    return cv;
  }

function AVslab(tp, bt, N, wf) {
    const hh = bt - tp;
    if (hh <= 0.05) return;
    const x0 = 42,
      x1 = 246;
    const rows = Math.max(1, Math.ceil(hh));
    for (let r = 0; r < rows; r++) {
      const Y = tp + r,
        t = hh <= 1 ? 1 : r / hh;
      const round = Math.min(14, hh * 0.45);
      let in0 = 0;
      if (r < round) {
        const q = (round - r) / round;
        in0 = round * (1 - Math.sqrt(Math.max(0, 1 - q * q)));
      }
      let L = x0 + in0,
        Wd = x1 - x0 - 2 * in0;
      if (wf) {
        const o = wf(Y + 0.5);
        ((L = o[0] + in0), (Wd = o[1] - 2 * in0));
      }
      let sh;
      if (t < 0.22) sh = 1.07;
      else if (t < 0.45) sh = 1.0;
      else sh = 0.97 - (0.2 * (t - 0.45)) / 0.55;
      const base = [226, 202, 172];
      _C.a.fillStyle =
        "rgb(" +
        Math.round(Math.min(255, base[0] * sh)) +
        "," +
        Math.round(Math.min(255, base[1] * sh)) +
        "," +
        Math.round(Math.min(255, base[2] * sh)) +
        ")";
      _C.a.fillRect(L, Y, Wd, Math.min(1.05, bt - Y + 0.05));
      _C.a.fillStyle = "rgba(88,64,40,0.8)";
      _C.a.fillRect(L, Y, 1.2, Math.min(1.05, bt - Y + 0.05));
      _C.a.fillRect(L + Wd - 1.2, Y, 1.2, Math.min(1.05, bt - Y + 0.05));
    }
    if (hh > 8) {
      _C.a.fillStyle = "rgba(84,60,36,0.85)";
      _C.a.fillRect(x0 + 14, tp, x1 - x0 - 28, 1.2);
    }
    const sheets = Math.max(1, Math.min(6, Math.round(Math.max(1, N))));
    for (let q = 1; q <= sheets; q++) {
      const Y = bt - q * Math.max(3, (hh - 12) / (sheets + 1));
      if (Y < tp + 6) continue;
      _C.a.fillStyle = "rgba(118,90,58,0.5)";
      _C.a.fillRect(x0 + 3, Y, x1 - x0 - 6, 1);
      _C.a.fillStyle = "rgba(255,246,228,0.35)";
      _C.a.fillRect(x0 + 3, Y + 1, x1 - x0 - 6, 0.8);
    }
    _C.a.fillStyle = "rgba(78,56,34,0.75)";
    _C.a.fillRect(x0, bt - 1.2, x1 - x0, 1.4);
  }

function AVhumpTop(N) {
    const P = Math.min(1, N),
      G = Math.min(1, Math.max(0, (N - 1) / 6));
    return AV.hb - (62 + 8 * G) * P;
  }

function AVrings() {
    return;
    const rm = AVringMask(_C.j.album_flip);
    rm && _C.a.drawImage(rm, 0, 0, _C.S, _C.X);
  }

function v122Es(x) {
    return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  }

function AVbImg(img, al, N) {
    const sh = AVB.s;
    if (!sh.complete || !sh.naturalWidth || al <= 0) return;
    N = N == null ? 1 : N;
    if (N <= 0.02) return;
    const h = AV.k,
      L = AV.page[0] * h,
      Wd = (AV.page[2] - AV.page[0]) * h,
      H = (Wd * sh.naturalHeight) / sh.naturalWidth,
      B0 = 55.8,
      dy = -0.75,
      n = Math.min(N, 18),
      full = Math.floor(n + 1e-6),
      fr = n - full;
    _C.a.save();
    _C.a.imageSmoothingEnabled = !0;
    const put = (i, al2) => {
      if (al2 <= 0) return;
      const prev = _C.a.globalAlpha;
      _C.a.globalAlpha = prev * Math.min(1, al2);
      const bt = B0 + dy * i;
      _C.a.drawImage(sh, L, bt - H, Wd, H);
      _C.a.globalAlpha = prev;
    };
    for (let i = 0; i < full; i++) put(i, al);
    if (fr > 1e-4) put(full, al * fr);
    _C.a.restore();
  }

function AVR() {
    return;
    const g = AVB.r;
    if (!g.complete || !g.naturalWidth) return;
    const ry = _C.X / 512;
    _C.a.save();
    _C.a.imageSmoothingEnabled = !0;
    _C.a.drawImage(g, 0, 40 * ry, _C.S, 44 * ry);
    _C.a.restore();
  }

function AVhump(N, src, noRing) {
    if (N > 0.02) {
      _C.a.save();
      _C.a.fillStyle = "rgba(0,0,0,0.28)";
      _C.a.fillRect(AV.page[0] * AV.k + 2, AV.hb, (AV.page[2] - AV.page[0]) * AV.k - 4, 2);
      _C.a.restore();
      AVbImg(AVB.p, Math.min(1, N), N);
    }
    noRing || AVR();
  }

function AVflip(t) {
    const e = _C.Ur,
      n = e.dir > 0,
      l = n ? e.from : e.to,
      o = n ? e.to : e.from;
    AVpage(l);
    const i = nm(1),
      c = AVpage(o);
    _C.Il = c.sec.id;
    const s = nm(0);
    _C.w.cards = [];
    const f = Math.PI * (n ? t : 1 - t),
      u = Math.cos(f),
      d = Math.sin(f),
      h = AV.k,
      y = AV.page[0] * h,
      x = (AV.page[2] - AV.page[0]) * h,
      g = AV.page[1] * h,
      b = AV.page[3] * h - g,
      m = _C.It.width / _C.S,
      k = _C.It.height / _C.X;
    const nb = n ? e.from : e.to;
    AVhump(nb, s, !0);
    if (u > 0) {
      const v = g + b * u,
        A = _C.a.createLinearGradient(0, v, 0, v + 26);
      (A.addColorStop(0, "rgba(0,0,0," + (0.42 * d).toFixed(3) + ")"),
        A.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.a.fillStyle = A),
        _C.a.fillRect(y - 2, v, x + 4, 26),
        (_C.a.fillStyle = "rgba(0,0,0," + (0.18 * d * u).toFixed(3) + ")"),
        _C.a.fillRect(y, g, x, v - g));
    }
    (_C.a.save(), (_C.a.imageSmoothingEnabled = !0));
    const T = 0.5;
    for (let v = 0; v < b; v += T) {
      const A = g + v * u,
        C = g + (v + T) * u,
        H = 1 + (0.2 * (v * d)) / b,
        I = x * H,
        D = y + x / 2 - I / 2,
        W = Math.min(A, C),
        z = Math.abs(C - A) + 0.45;
      if (u >= 0)
        (_C.a.drawImage(i, y * m, (g + v) * k, x * m, T * k, D, W, I, z),
          d > 0.02 &&
            ((_C.a.fillStyle = "rgba(10,6,0," + (0.3 * d * (0.4 + (0.6 * v) / b)).toFixed(3) + ")"),
            _C.a.fillRect(D, W, I, z)));
      else {
        AVB.s.naturalWidth &&
          (() => {
            const sy = Math.max(0, (1 - (v + T) / b) * AVB.s.naturalHeight),
              se = Math.min(AVB.s.naturalHeight, (1 - v / b) * AVB.s.naturalHeight);
            se > sy && _C.a.drawImage(AVB.s, 0, sy, AVB.s.naturalWidth, se - sy, D, W, I, z);
          })();
      }
    }
    (_C.a.restore(), AVbtns(), (_C.w.cards = []));
  }

function v122FlipDraw(t) {
    const e = _C.Ur,
      n = e.dir > 0,
      TS = n && !e.drag ? 0.68 : 0.93;
    if (n && t > TS) {
      const vN = e.to,
        vP = AVpage(vN);
      ((_C.Il = vP.sec.id), (_C.w.cards = vP.cards), AVhump(vN, _C.j.album_flip), AVbtns());
      return;
    }
    if (n ? t <= TS : t >= 1 - TS) {
      AVflip(t);
      return;
    }
    const sp0 = n ? (t - TS) / (1 - TS) : (1 - TS - t) / (1 - TS),
      sp = v122Es(Math.min(1, Math.max(0, sp0)));
    const l = n ? e.from : e.to,
      o = n ? e.to : e.from;
    AVpage(l);
    const i = nm(1),
      c = AVpage(o);
    _C.Il = c.sec.id;
    const s = nm(0);
    _C.w.cards = [];
    const f = Math.PI * (n ? t : 1 - t),
      u = Math.cos(f),
      d = Math.sin(f),
      h = AV.k,
      y = AV.page[0] * h,
      x = (AV.page[2] - AV.page[0]) * h,
      g = AV.page[1] * h,
      b = AV.page[3] * h - g;
    const nb = n ? e.from : e.to;
    AVhump(nb, s, !0);
    const sh = AVB.s,
      Wd = x,
      Hs = sh.naturalWidth ? (Wd * sh.naturalHeight) / sh.naturalWidth : 160,
      btT = 55.8 - 0.75 * nb,
      tpT = btT - Hs;
    const uB = u < 0 ? u : -Math.abs(u),
      topS = g + b * uB;
    (_C.a.save(), (_C.a.imageSmoothingEnabled = !0));
    const T = 0.5;
    for (let v = 0; v < b; v += T) {
      const A = g + v * uB,
        C = g + (v + T) * uB,
        H = 1 + (0.2 * (v * d)) / b,
        I = x * H,
        D = y + x / 2 - I / 2;
      const frA = (g - A) / Math.max(1e-3, g - topS),
        frC = (g - C) / Math.max(1e-3, g - topS);
      const TA = btT - (btT - tpT) * frA,
        TC = btT - (btT - tpT) * frC;
      const YA = A + (TA - A) * sp,
        YC = C + (TC - C) * sp;
      const IT = x,
        DT = y;
      const DD = D + (DT - D) * sp,
        II = I + (IT - I) * sp;
      const W = Math.min(YA, YC),
        z = Math.abs(YC - YA) + 0.45;
      AVB.s.naturalWidth &&
        (() => {
          const sy = Math.max(0, (1 - (v + T) / b) * AVB.s.naturalHeight),
            se = Math.min(AVB.s.naturalHeight, (1 - v / b) * AVB.s.naturalHeight);
          se > sy && _C.a.drawImage(AVB.s, 0, sy, AVB.s.naturalWidth, se - sy, DD, W, II, z);
        })();
    }
    _C.a.restore();
    if (sp > 0.55) AVbImg(AVB.p, (sp - 0.55) / 0.45, nb + 1);
    (AVbtns(), (_C.w.cards = []));
  }

function AVmove(t, e, n) {
    const l = performance.now();
    if (((n.avS = n.avS || []).push([l, t]), n.avS.length > 10 && n.avS.shift(), _C.Ur && !_C.Ur.drag)) return;
    if (Math.abs(t) < 12 || Math.abs(t) < Math.abs(e)) {
      _C.Ur && _C.Ur.drag && (_C.Ur = null);
      return;
    }
    const o = t < 0 ? 1 : -1;
    if (_C.avCoverShut || (o < 0 && (_C.Nn | 0) === 0)) {
      if (_C.avCoverShut && o < 0) {
        _C.Ur && _C.Ur.drag && (_C.Ur = null);
        return;
      }
      const cc = AVC9.h,
        cs = Math.min(0.92, (Math.abs(t) - 12) / (cc * 0.85));
      _C.Ur = { cover: !0, drag: !0, dir: _C.avCoverShut ? 1 : -1, from: 0, to: 0, p: Math.max(0, cs), t0: l };
      return;
    }
    const i = (_C.Nn | 0) + o;
    if (i < 0 || i >= _C.xp()) {
      _C.Ur && _C.Ur.drag && (_C.Ur = null);
      return;
    }
    const c = (AV.page[3] - AV.page[1]) * AV.k,
      s = Math.min(0.92, (Math.abs(t) - 12) / (c * 0.85));
    _C.Ur = { drag: !0, dir: o, from: _C.Nn | 0, to: i, p: Math.max(0, s), t0: l };
  }

function AVup(t, e, n) {
    const l = _C.Ur && _C.Ur.drag ? _C.Ur : null;
    if (!l) return _C.Ur && !_C.Ur.drag ? !0 : Math.abs(t) > 40 || Math.abs(e) > 40;
    const o = performance.now();
    let i = 0;
    for (const f of n.avS || [])
      if (o - f[0] <= 130) {
        i = (t - f[1]) / Math.max(16, o - f[0]);
        break;
      }
    const c = l.dir > 0 ? -i : i,
      s = (Math.abs(t) > 40 && c > 0.18) || l.p >= 0.3;
    return (
      (_C.Ur = { dir: l.dir, from: l.from, to: l.to, t0: o, p0: l.p, tg: s ? 1 : 0, cover: !!l.cover }),
      (_C.Ur.dur = s ? Math.max(160, AVD * (1 - l.p)) : Math.max(140, AVD * 0.8 * l.p)),
      s && typeof _C.hh == "function" && _C.hh(),
      (_C.R.albFlip = _C.R.albFlip || []).push(s ? "flip" + l.dir : "snap"),
      !0
    );
  }

const AVC9 = (() => {
    const f = 144 / Math.tan((36 * Math.PI) / 180),
      depth = 0.1925 - 0.026,
      w = ((2 * 0.11) / depth) * f,
      h = ((2 * 0.185) / depth) * f;
    return { x: 144 - w / 2, y: 255.75 - h / 2, w: w, h: h };
  })();

let avC9Art = null,
    avC9In = null;

function avC9ArtCanvas() {
    if (avC9Art) return avC9Art;
    let src = null;
    try {
      src =
        window.REAL_APT_SCENE && typeof REAL_APT_SCENE.propsAtlasCanvas == "function"
          ? REAL_APT_SCENE.propsAtlasCanvas()
          : null;
    } catch (_) {}
    if (!src || !src.width) return null;
    const k = src.width / 1024,
      cv = document.createElement("canvas");
    cv.width = Math.round(512 * k);
    cv.height = Math.round(512 * k);
    const g = cv.getContext("2d");
    g.imageSmoothingEnabled = !0;
    g.imageSmoothingQuality = "high";
    g.drawImage(
      src,
      0.506 * 1024 * k,
      0.006 * 1024 * k,
      (0.994 - 0.506) * 1024 * k,
      (0.494 - 0.006) * 1024 * k,
      0,
      0,
      cv.width,
      cv.height,
    );
    avC9Art = cv;
    /* inside of the cover: same leather, darkened, with the stitched border */
    const ic = document.createElement("canvas");
    ic.width = cv.width;
    ic.height = cv.height;
    const ig = ic.getContext("2d");
    ig.drawImage(cv, 0, 0);
    ig.fillStyle = "rgba(46,22,10,0.70)";
    ig.fillRect(0, 0, ic.width, ic.height);
    const lg = ig.createLinearGradient(0, 0, ic.width, 0);
    lg.addColorStop(0, "rgba(20,8,3,0.35)");
    lg.addColorStop(0.5, "rgba(20,8,3,0)");
    lg.addColorStop(1, "rgba(20,8,3,0.35)");
    ig.fillStyle = lg;
    ig.fillRect(0, 0, ic.width, ic.height);
    const q = ic.width / (0.488 * 1024);
    ig.strokeStyle = "rgba(218,170,122,0.55)";
    ig.lineWidth = 4 * q;
    ig.setLineDash([12 * q, 8 * q]);
    ig.strokeRect((20 - 6.144) * q, (74 - 6.144) * q, 472 * q, 418 * q);
    avC9In = ic;
    return avC9Art;
  }

function avC9Commit(u) {
    const commit = (u.tg == null ? 1 : u.tg) >= 1;
    if (u.dir > 0) _C.avCoverShut = !commit;
    else _C.avCoverShut = commit;
    _C.Nn = 0;
  }

function avC9Bg() {
    ((_C.a.fillStyle = "rgb(8,8,10)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8), (_C.a.imageSmoothingEnabled = !0));
    _C.a.imageSmoothingQuality = "high";
    _C.j.album_flip && _C.j.album_flip.width
      ? _C.a.drawImage(_C.j.album_flip, 0, 0, _C.S, _C.X)
      : _C.j.home_binder && _C.a.drawImage(_C.j.home_binder, _C.Zc.x, _C.Zc.y, _C.Zc.w, _C.Zc.h);
  }

function avC9CoverScreen() {
    avC9Bg();
    const art = avC9ArtCanvas(),
      R = AVC9;
    _C.a.save();
    _C.a.shadowColor = "rgba(0,0,0,0.55)";
    _C.a.shadowBlur = 10;
    _C.a.shadowOffsetX = 2;
    _C.a.shadowOffsetY = 5;
    _C.a.fillStyle = "#3b1b0d";
    _C.a.fillRect(R.x, R.y, R.w, R.h);
    _C.a.restore();
    if (art) _C.a.drawImage(art, R.x, R.y, R.w, R.h);
    _C.w.cards = [];
    AVbtns();
  }

function avC9FlipDraw(t) {
    const e = _C.Ur,
      fwd = e.dir > 0,
      open = fwd ? t : 1 - t;
    const pg = AVpage(0);
    _C.Il = pg.sec.id;
    _C.w.cards = [];
    const art = avC9ArtCanvas(),
      R = AVC9;
    const f = Math.PI * Math.max(0, Math.min(1, open)),
      u = Math.cos(f),
      d = Math.sin(f);
    const y = R.x,
      x = R.w,
      g = R.y,
      b = R.h;
    const k = art ? art.height / b : 1;
    if (u > 0) {
      const v = g + b * u,
        A = _C.a.createLinearGradient(0, v, 0, v + 26);
      (A.addColorStop(0, "rgba(0,0,0," + (0.42 * d).toFixed(3) + ")"),
        A.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.a.fillStyle = A),
        _C.a.fillRect(y - 2, v, x + 4, 26),
        (_C.a.fillStyle = "rgba(0,0,0," + (0.18 * d * u).toFixed(3) + ")"),
        _C.a.fillRect(y, g, x, Math.max(0, v - g)));
    } else {
      ((_C.a.fillStyle = "rgba(0,0,0," + (0.3 * d).toFixed(3) + ")"), _C.a.fillRect(y, g, x, b));
    }
    (_C.a.save(), (_C.a.imageSmoothingEnabled = !0));
    _C.a.imageSmoothingQuality = "high";
    const T = 0.5;
    for (let v = 0; v < b; v += T) {
      const A = g + v * u,
        C = g + (v + T) * u,
        H = 1 + (0.2 * (v * d)) / b,
        I = x * H,
        D = y + x / 2 - I / 2,
        W = Math.min(A, C),
        z = Math.abs(C - A) + 0.45;
      if (u >= 0) {
        if (art) _C.a.drawImage(art, 0, v * k, art.width, T * k, D, W, I, z);
        d > 0.02 &&
          ((_C.a.fillStyle = "rgba(10,6,0," + (0.3 * d * (0.4 + (0.6 * v) / b)).toFixed(3) + ")"), _C.a.fillRect(D, W, I, z));
      } else if (avC9In) {
        const sy = Math.max(0, (1 - (v + T) / b) * avC9In.height),
          se = Math.min(avC9In.height, (1 - v / b) * avC9In.height);
        se > sy && _C.a.drawImage(avC9In, 0, sy, avC9In.width, se - sy, D, W, I, z);
        ((_C.a.fillStyle = "rgba(255,220,170," + (0.1 * d).toFixed(3) + ")"), _C.a.fillRect(D, W, I, z));
      }
    }
    (_C.a.restore(), AVbtns(), (_C.w.cards = []));
  }

function T1() {
    {
      const q = performance.now();
      (AV.lt && q - AV.lt > 300 && (_C.Ur = null), (AV.lt = q));
    }
    if (_C.Ur) {
      let n;
      if (_C.Ur.drag) n = _C.Ur.p;
      else {
        const l = Math.max(0, Math.min(1, (performance.now() - _C.Ur.t0) / (_C.Ur.dur || AVD))),
          o = (_C.Ur.p0 || 0) > 0 ? 1 - Math.pow(1 - l, 2) : 0.5 - 0.5 * Math.cos(Math.PI * l);
        ((n = (_C.Ur.p0 || 0) + ((_C.Ur.tg == null ? 1 : _C.Ur.tg) - (_C.Ur.p0 || 0)) * o),
          l >= 1 &&
            (_C.Ur.cover ? avC9Commit(_C.Ur) : (_C.Nn = (_C.Ur.tg == null ? 1 : _C.Ur.tg) >= 1 ? _C.Ur.to : _C.Ur.from), (_C.Ur = null)));
      }
      if (_C.Ur) {
        _C.Ur.cover ? avC9FlipDraw(n) : v122FlipDraw(n);
        return;
      }
    }
    if (_C.avCoverShut) {
      avC9CoverScreen();
      return;
    }
    const t = _C.R2();
    ((_C.Nn == null || _C.Nn < 0) && (_C.Nn = 0), _C.Nn >= t.length && (_C.Nn = t.length - 1));
    const e = AVpage(_C.Nn);
    ((_C.Il = e.sec.id), (_C.w.cards = e.cards), AVhump(_C.Nn, _C.j.album_flip), AVbtns());
    if (window.__ydtbAlbumFadeInT0) {
      window.__ydtbAlbumFadeInT0 = 0;
    }
  }

const Dk = 4;

function Hk(t) {
    const e = _C.ye,
      n = _C.Ua(),
      l = 210;
    if (
      ((e && (e.phase === "clip" || e.phase === "wait")) ||
        _C.G(
          e && e.lab
            ? "TEST PACK"
            : e && (e.phase === "sealed" || e.phase === "crack")
              ? "TAP THE PACK"
              : "PACK OPENING",
          _C.S / 2,
          20,
          2,
          _C.We,
          1,
        ),
      !e)
    ) {
      _C.Ye(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0);
      return;
    }
    ((e.phase === "burst" || e.phase === "deal") &&
      e.burstAt != null &&
      n - e.burstAt > (e.burstMs || 900) &&
      e.phase !== "deal" &&
      e.phase !== "pick" &&
      e.phase !== "done" &&
      ((e.phase = "deal"), (e.dealAt = n), _C._0(), _C._g(), _C.U("coin")),
      e.phase === "deal" && e.dealAt != null && n - e.dealAt > 650 && (e.phase = "pick"));
    const o = Math.max(0, Math.min(4, (performance.now() - (e.fxT || performance.now())) / 16.667));
    e.fxT = performance.now();
    for (const i of e.fx || [])
      ((i.x += i.vx * o),
        (i.y += i.vy * o),
        (i.vy += 0.07 * o),
        (i.life -= o),
        (_C.a.fillStyle = i.c),
        (_C.a.globalAlpha = Math.max(0, i.life / i.max)),
        _C.a.fillRect(i.x - 1, i.y - 1, 3, 3),
        (_C.a.globalAlpha = 1));
    if ((e.fx && (e.fx = e.fx.filter((i) => i.life > 0)), e.phase === "wait")) {
      const i = _C.yo;
      if (i && _C.Ll !== "failed" && !i.error && i.readyState >= 2) {
        try {
          (i.paused || i.pause(), i.currentTime > 0.01 && (i.currentTime = 0));
        } catch {}
        _C.cp(1);
      } else if (((_C.a.fillStyle = "rgb(23,23,18)"), _C.a.fillRect(0, 0, _C.S, _C.X), _C.j.packArt && _C.j.packArt.width)) {
        const f = _C.X,
          u = (f * 576) / 864,
          d = (_C.S - u) / 2;
        _C.M2(_C.j.packArt, d + (67 / 576) * u, (29 / 864) * f, (442 / 576) * u, (787 / 864) * f);
      }
      const s = 0.55 + 0.45 * Math.sin(performance.now() / 260);
      (_C.G("TAP TO OPEN", _C.S / 2, 474, 2, _C.tt, s, "T"), (_C.w.packBox = { x: 0, y: 0, w: _C.S, h: _C.X }));
    } else if (e.phase === "clip") {
      const i = _C.yo,
        c = i ? i.currentTime : 0,
        s = performance.now() - e.clipWall;
      if (_C.Ll === "failed" || !i || i.error || (s > 1800 && c < 0.05)) _C.Ig();
      else if (
        (_C.cp(1),
        !e.snd3 && c >= 3 && ((e.snd3 = !0), (_C.dt += 1), _C.U("thunk", 0.5)),
        !e.snd35 && c >= 3.5 && ((e.snd35 = !0), (_C.dt += 1), _C.U("crack", 0.6)),
        c >= _C.sk || i.ended)
      )
        _C.Lg(!1);
      else {
        const f = 0.55 + 0.45 * Math.sin(performance.now() / 260);
        (_C.G("TAP TO SKIP", _C.S / 2, 474, 2, _C.tt, f, "T"), (_C.w.skipClip = { x: 0, y: 0, w: _C.S, h: _C.X }));
      }
    } else if (e.phase === "sealed" || e.phase === "crack") {
      const i = (n / 45) * (0.5 + e.taps * 0.55),
        c = 0.55 + 0.35 * Math.sin(n / 160) + e.taps * 0.22;
      (_C.$g(_C.S / 2, l, i, e.taps, c),
        (_C.w.packBox = { x: _C.S / 2 - _C.Y0.w / 2 - 6, y: l - _C.Y0.h / 2 - 6, w: _C.Y0.w + 12, h: _C.Y0.h + 12 }),
        _C.G(e.need - e.taps + " TAPS TO OPEN", _C.S / 2, l + _C.Y0.h / 2 + 16, 1.5, _C.tt, 1),
        _C.Ye(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0));
    } else if (e.phase === "burst" && e.clip && !e.skipped) {
      const i = performance.now() - 0,
        c = Math.min(1, (n - e.burstAt) / (e.burstMs || 600));
      _C.cp(c < 0.5 ? 1 : Math.max(0, 1 - (c - 0.5) * 2));
    } else if (e.phase === "burst") {
      const i = Math.min(1, (n - e.burstAt) / 700);
      (_C.a.save(),
        _C.a.translate(_C.S / 2, l),
        (_C.a.globalAlpha = 0.85 * (1 - i)),
        (_C.a.fillStyle = "rgb(255,245,210)"),
        _C.a.fillRect(-70, -90, 140, 180),
        _C.a.restore(),
        _C.a.save(),
        (_C.a.globalAlpha = 1 - i),
        _C.a.translate(_C.S / 2, l),
        _C.a.rotate((i - 0.5) * 0.4),
        _C.$g(0, 0, 0, e.need, 1 - i),
        _C.a.restore());
    } else {
      const i = _C.Jg();
      ((_C.w.slots = []),
        e.cards.forEach((c, s) => {
          let f = -1;
          if (
            (c.face &&
              ((f = (c.flipAt != null ? Math.min(1, (n - c.flipAt) / 280) : 1) * 2 - 1), f < 0 && (f = f || -0.06)),
            e.phase === "deal")
          ) {
            const d = Math.min(1, (n - e.dealAt) / 620),
              h = 1 - Math.pow(1 - d, 3),
              y = Math.sin(d * Math.PI) * -30;
            ((f = -1), _C.T2(_C.S / 2 + (i[s].x - _C.S / 2) * h, l + (i[s].y - l) * h + y, i[s].w, i[s].h, c, f, !1));
            return;
          }
          const u = s === 1 && c.face && (c.r >= 2 || c.holo);
          (_C.T2(i[s].x, i[s].y, i[s].w, i[s].h, c, f, u),
            _C.w.slots.push({ x: i[s].x - i[s].w / 2, y: i[s].y - i[s].h / 2, w: i[s].w, h: i[s].h, i: s }));
        }),
        e.phase === "done"
          ? _C.G("TAP A CARD TO ZOOM", _C.S / 2, 400, 1.5, _C.tt, 1)
          : e.phase === "pick" && _C.G("TAP A CARD TO FLIP IT", _C.S / 2, 400, 1.5, _C.tt, 1),
        e.msg && n - e.msg.f < 900 && _C.G(e.msg.txt, _C.S / 2, 418, 1.5, "rgb(230,130,110)", 1),
        (e.phase === "pick" || e.phase === "done") && _C.Ye(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0));
    }
  }

function Bk(t) {
    if (_C.ee || _C.Ae) return;
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (_C.L === "hvView") {
      _C.hvTap(t, e);
      return;
    }
    if (_C.L === "ciView") {
      _C.ciTap(t, e);
      return;
    }
    if (_C.L === "devPO") {
      _C.v122DPOTap(t, e);
      return;
    }
    if (_C.L === "devL20") {
      _C.v123L20Tap(t, e);
      return;
    }
    if (_C.L === "packLab") {
      if (_C.Ut)
        return e(_C.w.labPick, 0) ? (_C.Gg(_C.Ut.card), (_C.Ut = null), _C.U("tink", 0.45), !0) : ((_C.Ut = null), _C.U("tink", 0.4), !0);
      if (e(_C.w.back, 0)) return (_C.Ug(), (_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null), !0);
      if (e(_C.w.labOpen, 0)) return (_C.Kg(), !0);
      if (e(_C.w.labClear, 0)) return ((_C.Ie.picks = []), _C.U("tink", 0.4), !0);
      if (e(_C.w.labPrev, 0)) {
        const n = Math.max(1, Math.ceil(_C.qc().length / (_C.Ie.per || 15)));
        return ((_C.Ie.page = (_C.Ie.page + n - 1) % n), _C.U("tink", 0.35), !0);
      }
      if (e(_C.w.labNext, 0)) {
        const n = Math.max(1, Math.ceil(_C.qc().length / (_C.Ie.per || 15)));
        return ((_C.Ie.page = (_C.Ie.page + 1) % n), _C.U("tink", 0.35), !0);
      }
      for (const n of _C.w.labTray || []) if (e(n, 0)) return (_C.Ie.picks.splice(n.i, 1), _C.U("tink", 0.4), !0);
      for (const n of _C.w.cards || [])
        if (e(n, 0)) return (_C.S1({ ...(n.src || _C.Kr(n.id) || {}), id: n.id, holo: !!n.holo, face: 1, r: n.r }), !0);
      return !0;
    }
    if (_C.L === "pack") {
      if (e(_C.w.buy, 0)) return (_C.Ng(), !0);
      if (e(_C.w.open, 0)) return (_C.Hy("pack"), !0);
      if (e(_C.w.albums, 0))
        return (
          (_C.l0 = !1),
          (_C.L = "albums"),
          (_C.Il = null),
          (_C.Nn = 0),
          (_C.Ut = null),
          (_C.avCoverShut = !0),
          (_C.Ur = null),
          _C.U("clink", 0.6),
          !0
        );
      if (e(_C.w.back, 0)) {
        const n = _C.Le || "main";
        return (
          (_C.Le = null),
          (_C.ga = null),
          _C.gl(n),
          n === "cardshop" && _C.V2 && ((_C.Le = _C.V2), (_C.V2 = null)),
          _C.o6.has(n) ? _C.Xn() : ((_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null)),
          !0
        );
      }
      return !0;
    }
    if (_C.L === "albums" || _C.L === "albumView") {
      if (_C.Ut) return ((_C.Ut = null), _C.U("tink", 0.4), !0);
      if (e(_C.w.albumPacks, 0)) return (_C.Hy("albums"), !0);
      if (e(_C.w.back, 0)) {
        const c1aPc = _C.Le === "pc";
        return (
          (_C.Nn = 0),
          c1aPc
            ? ((_C.Le = null), (_C.l0 = !1), _C.gl("pc"))
            : _C.l0
              ? window.__ydtbAlbumFadeOut
                ? 0
                : (window.__ydtbAlbumFadeOut = {
                    t0: performance.now(),
                    done: () => {
                      ((_C.l0 = !1), (window.__ydtbAlbumRoomMatch = false), _C.gl("main"));
                    },
                  })
              : _C.gl("pack"),
          c1aPc ? _C.Xn() : ((_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null)),
          !0
        );
      }
      for (const n of _C.w.cards || [])
        if (e(n, 0) && n.has) return (_C.ciOpenCard(n.id, !!n.holo, { from: "albums", page: _C.Nn }), !0);
      if (_C.avCoverShut) return (_C.tf(1), !0);
      return e(_C.w.prev, 0) ? (_C.tf(-1), !0) : (e(_C.w.next, 0) && _C.tf(1), !0);
    }
    if (_C.L === "packOpen") {
      if (_C.Ut) return ((_C.Ut = null), _C.U("tink", 0.4), !0);
      const n = _C.ye;
      if (n && n.phase === "clip") return (_C.Lg(!0), !0);
      if (n && n.phase === "wait") return (_C.dk(), !0);
      if (n && (n.phase === "sealed" || n.phase === "crack") && e(_C.w.packBox, 6))
        return (
          n.taps++,
          (n.phase = "crack"),
          (_C.dt += 1),
          _C.U(n.taps >= n.need ? "crack" : "thunk", 0.4 + 0.15 * n.taps),
          n.taps >= n.need && _C.hp(),
          !0
        );
      if (n && (n.phase === "pick" || n.phase === "done")) {
        for (const l of _C.w.slots || [])
          if (e(l, 2)) {
            const o = n.cards[l.i];
            return (o.face ? _C.S1(o) : _C.Qg(l.i), !0);
          }
      }
      return (e(_C.w.back, 0) && (_C.Yg(), (_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null)), !0);
    }
    return !1;
  }

_C.Us = [5, 10, 25];
const gp = ["cup", "ball", "santa", "bag", "hand"];
const Nk = { cup: 7, ball: 5, santa: 4, bag: 3, hand: 1 };
_C.Xs = { cup: 3, ball: 10, santa: 20, bag: 50, hand: 500 };
_C.gi = [];

(function () {
    for (const t of gp) for (let e = 0; e < Nk[t]; e++) _C.gi.push(t);
  })();

_C.Wn = [
      0,
      28,
      9,
      26,
      30,
      11,
      7,
      20,
      32,
      17,
      5,
      22,
      34,
      15,
      3,
      24,
      36,
      13,
      1,
      "00",
      27,
      10,
      25,
      29,
      12,
      8,
      19,
      31,
      18,
      6,
      21,
      33,
      16,
      4,
      23,
      35,
      14,
      2,
    ];
_C.lm = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

let An = null;
_C.Bt = null;
_C.P = null;
_C.Xa = 0;
_C.Co = null;
let mp = Math.random;

function zs() {
    return mp();
  }

function Wk(t) {
    mp = _C.cl(t >>> 0 || 1);
  }

function XT() {
    mp = Math.random;
  }

function am() {
    return _C.L === "row" || _C.L === "slot" || _C.L === "plinko" || _C.L === "roulette" || _C.L === "gambleLab";
  }

const bp = 1e4;

_C.mn = !1;
_C.Dl = bp;
_C.Vt = { slot: [null, null, null], pocket: null, plinko: null };
_C.zo = null;

function Xr() {
    return _C.mn ? _C.Dl : _C.ht;
  }

function G0(t) {
    return "NEED " + _C.vn(t - Xr());
  }

function ba() {
    return _C.L === "slot" || _C.L === "plinko" || _C.L === "roulette";
  }

function E2() {
    return (_C.L === "slot" || _C.L === "plinko") && _C.P && _C.P.phase === "aim";
  }

function R1(t) {
    return Xr() >= t;
  }

function im(t) {
    return !_C.P || (_C.P.phase !== "aim" && _C.P.phase !== "bet")
      ? !1
      : R1(t)
        ? ((_C.P.bet = t), _C.U("tink", 0.5), !0)
        : (_C.Hl(G0(t)), _C.U("thunk", 0.5), !1);
  }

function Hl(t, e) {
    _C.Co = { txt: t, t: performance.now(), ms: e || 2e3 };
  }

function wp(t) {
    return t <= 0 ? !0 : Xr() < t ? !1 : _C.mn ? ((_C.Dl -= t), !0) : ((_C.ht -= t), _C.Ee(), !0);
  }

function vp(t) {
    return (t > 0 && (_C.mn ? (_C.Dl += t) : ((_C.ht += t), _C.Ee())), Xr());
  }

function mi() {
    if (An) {
      try {
        (_C.uc.off(An, "collisionStart"), _C.uc.off(An, "beforeUpdate"));
      } catch {}
      try {
        _C.jt.clear(An.world, !1, !0);
      } catch {}
      An = null;
    }
    _C.Bt = null;
  }

function P2() {
    (_C.P && _C.P.escrow > 0 && !_C.P.paid && (_C.mn ? (_C.Dl += _C.P.escrow) : ((_C.ht += _C.P.escrow), _C.Ee()), (_C.P.escrow = 0)),
      _C.L === "roulette" && typeof _C.sr == "function" && _C.sr(),
      (_C.Jt = null),
      (_C.ir = null),
      typeof _C.$s == "function" && _C.$s(),
      _C.mi(),
      (_C.P = null),
      (_C.L = _C.mn ? "gambleLab" : _C.D1 === "rowsite" ? "rowsite" : _C.D1 ? "casino" : "row"),
      (_C.D1 = !1),
      (_C.Co = null),
      (_C.R.menu = _C.R.menu || []).push(_C.mn ? "lab game>lab" : "row game>row"));
  }

function rm() {
    if ((_C.mi(), (_C.P = null), _C.mn || _C.L === "gambleLab")) {
      _C.Dp();
      return;
    }
    ((_C.L = _C.Le || "main"), (_C.Le = null), (_C.Co = null), (_C.R.menu = _C.R.menu || []).push("row>main"));
  }

function sm() {
    _C.mi();
    const t = _C.cu.create();
    return (
      (t.gravity.y = 0),
      (t.gravity.scale = 0.001),
      (t.positionIterations = 8),
      (t.velocityIterations = 6),
      _C.uc.on(t, "beforeUpdate", () => {
        const e = _C.jt.allBodies(t.world);
        for (const n of e) n.isStatic || (n.force.y += n.mass * _C.fo);
      }),
      _C.uc.on(t, "collisionStart", (e) => _k(e)),
      (An = t),
      t
    );
  }

function Bl(t, e, n, l, o, i) {
    const c = _C.on.rectangle(t, e, n, l, {
      isStatic: !0,
      angle: o || 0,
      friction: 0.08,
      frictionStatic: 0.2,
      restitution: 0.35,
      label: i || "wall",
    });
    return (_C.jt.add(An.world, c), c);
  }

function cm(t, e, n) {
    n = n || _C.Et;
    const l = _C.on.circle(t, e, n, {
      density: _C.Vi,
      friction: 0.15,
      frictionStatic: 0.2,
      restitution: 0.45,
      frictionAir: 0.002,
      label: "rowBall",
    });
    return (_C.jt.add(An.world, l), (_C.Bt = l), l);
  }

function _k(t) {
    if (!(!_C.P || !_C.Bt))
      for (const e of t.pairs) {
        const n = e.bodyA,
          l = e.bodyB,
          o = n.label + "," + l.label;
        if (_C.L === "slot" && _C.P.phase === "falling" && o.indexOf("lever") >= 0) {
          um();
          return;
        }
      }
  }

function E1() {
    if ((_C.Xa++, _C.et)) {
      ((_C.et.tx == null || !isFinite(_C.et.tx)) && (_C.et.tx = isFinite(_C.et.x) ? _C.et.x : _C.Ms), isFinite(_C.et.x) || (_C.et.x = _C.et.tx));
      const t = (_C.al.left ? -1 : 0) + (_C.al.right ? 1 : 0);
      if (t && _C.E2()) {
        const n = (_C.P && _C.P.xmin) || 14,
          l = (_C.P && _C.P.xmax) || _C.S - 14;
        _C.et.tx = _C.at(_C.et.tx + t * 2.4, n, l);
      }
      const e = _C.et.x + (_C.et.tx - _C.et.x) * 0.25;
      ((_C.et.vx = e - _C.et.x), (_C.et.x = e));
    }
    (An && _C.P && (_C.P.phase === "falling" || _C.P.phase === "lever") && _C.cu.update(An, 1e3 / 60),
      _C.L === "slot" ? Uk() : _C.L === "plinko" ? jk() : _C.L === "roulette" && qk());
  }

function kp() {
    return _C.gi[(zs() * _C.gi.length) | 0];
  }

function O2() {
    return _C.mn && _C.Vt && _C.Vt.slot && _C.Vt.slot.every((t) => t) ? _C.Vt.slot.slice() : [kp(), kp(), kp()];
  }

function C2(t, e) {
    e = e || 1;
    const [n, l, o] = t;
    return n === l && l === o && _C.Xs[n]
      ? { mult: _C.Xs[n], pay: _C.Xs[n] * e, kind: n, txt: Yk(n, _C.Xs[n] * e) }
      : (n === "cup" ? 1 : 0) + (l === "cup" ? 1 : 0) + (o === "cup" ? 1 : 0) === 2
        ? { mult: 1, pay: e, kind: "twocup", txt: "TWO CUPS $" + e }
        : { mult: 0, pay: 0, kind: "none", txt: "NO WIN" };
  }

function Yk(t, e) {
    return (
      ({ cup: "3 CUPS", ball: "3 BALLS", santa: "3 SANTAS", bag: "3 BAGS", hand: "JACKPOT" }[t] || "WIN") + " $" + e
    );
  }

function fm() {
    const t = { cup: 0.35, ball: 0.25, santa: 0.2, bag: 0.15, hand: 0.05 };
    let e = 0;
    for (const n in _C.Xs) e += t[n] * t[n] * t[n] * _C.Xs[n];
    return ((e += 3 * t.cup * t.cup * (1 - t.cup)), e);
  }

function Gk(t) {
    let e = 0,
      n = 0,
      l = {};
    t = t || 1e6;
    for (let o = 0; o < t; o++) {
      e += 1;
      const i = _C.C2(_C.O2(), 1);
      ((n += i.pay), (l[i.kind] = (l[i.kind] || 0) + 1));
    }
    return { n: t, spent: e, paid: n, rtp: n / e, hits: l, exact: _C.fm() };
  }

function Sp() {
    ((_C.L = "slot"),
      _C.le(),
      _C.mi(),
      (_C.P = {
        game: "slot",
        phase: "aim",
        bet: null,
        escrow: 0,
        paid: !0,
        reels: ["cup", "ball", "santa"],
        spin: null,
        leverA: 0,
        xmin: 96,
        xmax: 192,
        leverHit: !1,
        lab: !!_C.mn,
      }),
      (_C.et = { x: 144, tx: 144, vx: 0 }),
      (_C.Xa = 0),
      (_C.Co = null));
    const t = sm();
    (Bl(96, 248, 12, 200, 0, "chute"),
      Bl(192, 248, 12, 200, 0, "chute"),
      Bl(144, 362, 96, 12, -0.12, "lever"),
      Bl(144, 500, 280, 20, 0, "floor"),
      Bl(-10, 256, 20, 512, 0, "wall"),
      Bl(_C.S + 10, 256, 20, 512, 0, "wall"),
      (_C.R.menu = _C.R.menu || []).push("row>slot"));
  }

function P1() {
    return _C.L === "slot" ? Vk() : _C.L === "plinko" ? Ap() : !1;
  }

function Vk() {
    if (!_C.P || _C.P.game !== "slot" || _C.P.phase !== "aim") return !1;
    if (!_C.P.bet) return (_C.Hl("PICK A BET"), _C.U("thunk", 0.5), !1);
    if (!R1(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), _C.U("thunk", 0.5), !1);
    _C.Bt && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null));
    const t = _C.at(_C.et.x, _C.P.xmin, _C.P.xmax);
    return (
      cm(t, _C.Re + 2, _C.Et),
      _C.ot.setVelocity(_C.Bt, { x: 0, y: 0.2 }),
      (_C.P.phase = "falling"),
      (_C.P.leverHit = !1),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      _C.U("tink", 0.6),
      !0
    );
  }

function um() {
    if (!_C.P || _C.P.phase !== "falling" || _C.P.leverHit) return;
    if (
      ((_C.P.leverHit = !0), (_C.P.phase = "lever"), (_C.P.leverA = 0), _C.Bt && _C.ot.setVelocity(_C.Bt, { x: 0.4, y: 0.2 }), !wp(_C.P.bet))
    ) {
      ((_C.P.phase = "aim"), _C.Hl(G0(_C.P.bet)));
      return;
    }
    ((_C.P.escrow = _C.P.bet), (_C.P.paid = !1));
    const t = _C.O2();
    ((_C.P.pending = t),
      (_C.P.spin = { t: 0, from: [0, 1, 2].map(() => zs() * 20), to: t.map((e) => Kk(e)), done: !1 }),
      _C.U("clink", 0.8));
  }

function Kk(t) {
    const e = [];
    for (let n = 0; n < _C.gi.length; n++) _C.gi[n] === t && e.push(n);
    return e[(zs() * e.length) | 0];
  }

function Uk() {
    !_C.P ||
      _C.P.game !== "slot" ||
      (_C.P.phase === "falling" &&
        (_C.Bt &&
          _C.Bt.position.y > 340 &&
          _C.Bt.position.x > 90 &&
          _C.Bt.position.x < 200 &&
          _C.Bt.position.y < 400 &&
          !_C.P.leverHit &&
          um(),
        _C.P.phase === "falling" &&
          _C.Bt &&
          _C.Bt.position.y > 490 &&
          (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null), (_C.P.phase = "aim"), _C.Hl("MISS THE LEVER"))),
      _C.P.phase === "lever" && ((_C.P.leverA = Math.min(1, _C.P.leverA + 0.08)), _C.P.leverA >= 1 && (_C.P.phase = "spin")),
      _C.P.phase === "spin" && _C.P.spin && (_C.P.spin.t++, _C.P.spin.t >= 150 && _C.Mp()));
  }

function Mp() {
    if (!_C.P || _C.P.paid || !_C.P.pending) return;
    const t = _C.C2(_C.P.pending, _C.P.bet);
    ((_C.P.reels = _C.P.pending),
      (_C.P.spin.done = !0),
      t.pay > 0 ? (vp(t.pay), _C.U("coin")) : _C.U("thunk", 0.6),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      (_C.P.result = t),
      (_C.P.phase = "result"),
      (_C.P.resultF = _C.Xa),
      _C.Hl(t.txt, 2200),
      (_C.R.slot = _C.R.slot || []).push({ bet: _C.P.bet, sym: _C.P.pending.slice(), pay: t.pay, worth: _C.ht, bank: _C.Q }));
  }

function Xk(t) {
    if (!_C.P) return 0;
    const e = _C.gi.length;
    if (_C.P.spin && !_C.P.spin.done) {
      const n = _C.P.spin.t,
        l = t * 22,
        o = Math.max(0, n - l),
        i = o * 0.9 + _C.P.spin.from[t];
      if (n >= 120 + t * 10) {
        const c = Math.min(1, (n - (120 + t * 10)) / 30),
          s = c * c * (3 - 2 * c);
        return _C.P.spin.from[t] + (_C.P.spin.to[t] + e * 4 - _C.P.spin.from[t]) * s;
      }
      return i;
    }
    return _C.P.pending ? zk(_C.P.pending[t]) : t * 3;
  }

function zk(t) {
    for (let e = 0; e < _C.gi.length; e++) if (_C.gi[e] === t) return e;
    return 0;
  }

_C.St = {
    n: 9,
    pegR: 3.6,
    ballR: 6.6,
    gap: 24,
    rows: 14,
    topY: 128,
    slotY: 428,
    slotH: 30,
    muls: [1.1, 0.95, 0.6, 0.5, 0.35, 0.5, 0.6, 0.95, 1.1],
  };

function ef() {
    return (_C.S - (_C.St.n - 1) * _C.St.gap) / 2;
  }

function zT(t) {
    return ef() + t * _C.St.gap;
  }

function jT(t, e) {
    const n = _C.St.n - (t % 2 === 0 ? 0 : 1);
    return ef() + (t % 2 === 0 ? 0 : _C.St.gap / 2) + e * _C.St.gap;
  }

function $T(t) {
    return _C.St.n - (t % 2 === 0 ? 0 : 1);
  }

function nf() {
    ((_C.L = "plinko"), _C.le(), _C.mi());
    const t = ef(),
      e = t - _C.St.gap / 2,
      n = t + (_C.St.n - 1) * _C.St.gap + _C.St.gap / 2,
      l = _C.S / 2,
      o = 15,
      i = 168,
      c = 100;
    ((_C.P = {
      game: "plinko",
      phase: "aim",
      bet: null,
      escrow: 0,
      paid: !0,
      xmin: t + _C.St.gap,
      xmax: t + (_C.St.n - 2) * _C.St.gap,
      land: null,
      pegs: [],
      mid: l,
      mouth: o,
      capY: i,
      pipeH: c,
      lab: !!_C.mn,
    }),
      (_C.et = { x: _C.S / 2, tx: _C.S / 2, vx: 0 }),
      (_C.Xa = 0),
      (_C.Co = null));
    const s = sm();
    function f(h, y, x, g) {
      const b = (h + x) / 2,
        m = (y + g) / 2,
        k = Math.hypot(x - h, g - y),
        v = Math.atan2(g - y, x - h);
      Bl(b, m, k, 12, v, "pfunnel");
    }
    (f(e - 8, _C.Re + 18, l - o, i - 4),
      f(n + 8, _C.Re + 18, l + o, i - 4),
      Bl((e + l - o) / 2, i, l - o - e, 12, 0, "pcap"),
      Bl((n + l + o) / 2, i, n - (l + o), 12, 0, "pcap"),
      Bl(l - o - 4, i + c / 2, 8, c, 0, "pshaft"),
      Bl(l + o + 4, i + c / 2, 8, c, 0, "pshaft"),
      Bl(e - 6, (i + c + _C.St.slotY) / 2, 12, _C.St.slotY - (i + c) + 80, 0, "pwall"),
      Bl(n + 6, (i + c + _C.St.slotY) / 2, 12, _C.St.slotY - (i + c) + 80, 0, "pwall"),
      Bl(_C.S / 2, _C.St.slotY + _C.St.slotH + 8, n - e + 40, 16, 0, "pfloor"));
    const u = { isStatic: !0, restitution: 0.34, friction: 0.08, frictionStatic: 0.1, label: "peg" },
      d = i + c + 8;
    for (let h = 0; h < 8; h++) {
      const y = d + h * 18,
        x = h % 2 === 0 ? _C.St.n : _C.St.n - 1,
        g = t + (h % 2 === 0 ? 0 : _C.St.gap / 2);
      for (let b = 0; b < x; b++) {
        const m = g + b * _C.St.gap;
        if (y >= _C.St.slotY - 12) continue;
        const k = _C.on.circle(m, y, _C.St.pegR, u);
        (_C.jt.add(s.world, k), _C.P.pegs.push({ x: m, y }));
      }
    }
    for (let h = 0; h <= _C.St.n; h++) Bl(e + h * _C.St.gap, _C.St.slotY + _C.St.slotH / 2, 4, _C.St.slotH, 0, "pdiv");
    (_C.R.menu = _C.R.menu || []).push("row>plinko");
  }

function Ap() {
    if (!_C.P || _C.P.game !== "plinko" || _C.P.phase !== "aim") return !1;
    if (!_C.P.bet) return (_C.Hl("PICK A BET"), _C.U("thunk", 0.5), !1);
    if (!R1(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), _C.U("thunk", 0.5), !1);
    if (!wp(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), !1);
    ((_C.P.escrow = _C.P.bet), (_C.P.paid = !1), _C.Bt && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)));
    const t = _C.at(_C.et.x, _C.P.xmin, _C.P.xmax);
    return (
      cm(t, _C.Re + 4, _C.St.ballR),
      (_C.Bt.restitution = 0.45),
      (_C.Bt.friction = 0.1),
      (_C.Bt.frictionAir = 0.02),
      _C.ot.setVelocity(_C.Bt, { x: 0, y: 0.3 }),
      (_C.P.phase = "falling"),
      (_C.P.land = null),
      (_C.P.dropX = +t.toFixed(2)),
      _C.U("tink", 0.6),
      !0
    );
  }

function O1(t) {
    const e = ef() - _C.St.gap / 2;
    let n = Math.floor((t - e) / _C.St.gap);
    return (n < 0 && (n = 0), n > _C.St.n - 1 && (n = _C.St.n - 1), n);
  }

function jk() {
    if (!(!_C.P || _C.P.game !== "plinko")) {
      if (_C.P.phase === "falling" && _C.Bt) {
        const t = _C.Bt,
          e = t.position.y,
          n = t.position.x;
        _C.P.capY != null &&
          e > _C.P.capY - 2 &&
          e < _C.P.capY + _C.P.pipeH &&
          Math.abs(n - _C.P.mid) < _C.P.mouth + 10 &&
          _C.ot.setVelocity(t, { x: t.velocity.x * 0.55, y: Math.min(t.velocity.y, 3) });
        const l = t.velocity.x,
          o = t.velocity.y,
          i = Math.abs(l) > 1.5 ? 1.5 / Math.abs(l) : 1,
          c = o > 3.4 ? 3.4 / o : 1;
        ((i !== 1 || c !== 1) && _C.ot.setVelocity(t, { x: l * i, y: o * c }),
          e >= _C.St.slotY - 2 &&
            ((Math.abs(t.velocity.y) < 0.35 && Math.abs(t.velocity.x) < 0.35) || e >= _C.St.slotY + _C.St.slotH - 2) &&
            Tp(O1(n)),
          e > 500 && Tp(O1(n)));
      }
      _C.P.phase === "result" &&
        _C.Xa - (_C.P.resultF || 0) > 90 &&
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)), (_C.P.phase = "aim"));
    }
  }

function Tp(t) {
    if (!_C.P || _C.P.paid) return;
    (_C.mn && _C.Vt && _C.Vt.plinko != null && (t = _C.Vt.plinko), (t = Math.max(0, Math.min(_C.St.n - 1, t | 0))));
    const e = _C.St.muls[t],
      l = Math.round(_C.P.bet * e * 100) / 100;
    (l > 0 && vp(l), (_C.P.paid = !0), (_C.P.escrow = 0), (_C.P.land = t), (_C.P.phase = "result"), (_C.P.resultF = _C.Xa));
    const o = (e >= 1, e + "X " + _C.De + of(l));
    (_C.Hl((e >= 1, "SLOT " + (t + 1) + " " + e + "X " + _C.De + of(l)), 2200),
      l > _C.P.bet ? _C.U("coin") : l > 0 ? _C.U("clink", 0.7) : _C.U("thunk", 0.6),
      (_C.R.plinko = _C.R.plinko || []).push({ bet: _C.P.bet, x: _C.P.dropX, slot: t, mul: e, pay: l, worth: _C.ht, bank: _C.Q }));
  }

function of(t) {
    return Number.isInteger(t) ? String(t) : t.toFixed(2).replace(/\.00$/, "");
  }

function dm(t, e) {
    const n = Array(_C.St.n).fill(0);
    e = e || 200;
    const l = _C.L,
      o = _C.P,
      i = _C.et && { x: _C.et.x, tx: _C.et.tx };
    (_C.L !== "plinko" || !An) && _C.nf();
    const c = _C.P.bet;
    _C.P.bet = 5;
    const s = _C.ht;
    ((_C.ht = 1e6), _C.Ee());
    for (let d = 0; d < e; d++) {
      if (
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0),
        (_C.ht = 1e6),
        (_C.et.x = _C.et.tx = t),
        !Ap())
      )
        continue;
      let h = 0;
      for (; _C.P.phase === "falling" && h++ < 700;) _C.E1();
      (_C.P.land != null ? n[_C.P.land]++ : n[O1(_C.Bt ? _C.Bt.position.x : t)]++,
        _C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0));
    }
    ((_C.ht = s), _C.Ee(), (_C.P.bet = c));
    const f = n.reduce((d, h) => d + h, 0) || 1,
      u = n.reduce((d, h, y) => d + h * _C.St.muls[y], 0) / f;
    return { x: t, n: f, counts: n, p: n.map((d) => d / f), ev: u };
  }

function $k(t) {
    (_C.L !== "plinko" || !An) && _C.nf();
    const e = _C.P.xmin,
      n = _C.P.xmax,
      l = [];
    for (let i = 0; i < 9; i++) l.push(e + (i * (n - e)) / 8);
    const o = l.map((i) => _C.dm(i, t || 80));
    return {
      muls: _C.St.muls.slice(),
      runs: o,
      min: Math.min(...o.map((i) => i.ev)),
      max: Math.max(...o.map((i) => i.ev)),
      avg: o.reduce((i, c) => i + c.ev, 0) / o.length,
    };
  }

function js(t) {
    return t === 0 || t === "00" || t === "0" ? "green" : _C.lm.has(+t) ? "red" : "black";
  }

function JT(t) {
    return t === "00" || t === "0" || t === 0 ? (t === "00" ? "00" : 0) : +t;
  }

function lf() {
    ((_C.L = "roulette"),
      _C.le(),
      _C.mi(),
      (_C.P = {
        game: "roulette",
        phase: "bet",
        bet: 0,
        escrow: 0,
        paid: !0,
        chips: {},
        spin: null,
        result: null,
        ang: 0,
        lab: !!_C.mn,
      }),
      (_C.Xa = 0),
      (_C.Co = null),
      (Bm = !0),
      typeof Wm == "function" && Wm(),
      typeof _C.U0 == "function" && _C.U0(),
      (_C.R.menu = _C.R.menu || []).push("row>roulette"));
  }

function QT(t) {
    return t;
  }

function F2() {
    let t = 0;
    for (const e in (_C.P && _C.P.chips) || {}) t += _C.P.chips[e];
    return t;
  }

function zr(t) {
    if (!t) return null;
    t = typeof _C.Yp == "function" ? _C.Yp(t) : t;
    const e = typeof _C.Kp == "function" ? _C.Kp(t.x, t.y) : t.x,
      n = t.y;
    let l = null,
      o = 1e15;
    for (const i of _C.w.spots || []) {
      let c;
      if (
        (i.poly && i.poly.length
          ? (c = _C.Up(e, n, i.poly))
          : (c = e >= i.x && e <= i.x + i.w && n >= i.y && n <= i.y + i.h),
        c)
      ) {
        const s = i.w * i.h;
        s < o && ((o = s), (l = i));
      }
    }
    return l;
  }

function Rp(t, e) {
    const n = _C.Dt.z || 1,
      l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0;
    return { x: l + n * (t - l + (_C.Dt.x || 0)), y: o + n * (e - o + (_C.Dt.y || 0)) };
  }

function Ep(t) {
    const e = t.cy != null ? t.cy : t.y + t.h / 2,
      n = t.cx != null ? t.cx : t.x + t.w / 2;
    return { x: typeof _C.fr == "function" ? _C.fr(n, e) : n, y: e + (t.inside ? 0 : 3) };
  }

function hm(t) {
    if (!_C.P || !_C.P.chips || !t) return null;
    let e = null,
      n = _C.Hm;
    for (const l of _C.w.spots || []) {
      if (!_C.P.chips[l.key]) continue;
      const i = _C.Ep(l),
        c = _C.Rp(i.x, i.y),
        s = Math.hypot(t.x - c.x, t.y - c.y);
      s < n && ((n = s), (e = l));
    }
    return e;
  }

function jr() {
    (_C.wo && _C.wo.timer && clearTimeout(_C.wo.timer), (_C.wo = null));
  }

function Pp(t, e, n, l) {
    if (_C.Jt || !_C.P || !_C.P.chips || !_C.P.chips[t]) return !1;
    const o = _C.P.chips[t];
    return (
      delete _C.P.chips[t],
      (_C.Jt = { key: t, amt: o, x: e, y: n, id: l || null, hover: null, origin: t }),
      _C.nt && (_C.nt.skipTap = !0),
      _C.U("tink", 0.4),
      !0
    );
  }

function pm(t, e) {
    if (!_C.P || _C.P.game !== "roulette" || _C.P.phase !== "bet" || _C.Jt) return null;
    _C.jr();
    const n = _C.hm(t);
    if (!n) return null;
    const l = { id: e || null, key: n.key, x0: t.x, y0: t.y, x: t.x, y: t.y, t: performance.now() };
    return (
      (l.timer = setTimeout(() => {
        _C.wo === l && !_C.Jt && _C.Pp(l.key, l.x, l.y, l.id);
      }, _C.Wp)),
      (_C.wo = l),
      { chipKey: n.key, id: l.id }
    );
  }

function I2() {
    if (!_C.nt || !_C.nt.rou || _C.Jt || !_C.P || _C.P.phase !== "bet" || !_C.nt.chipKey) return;
    if (Math.max(_C.nt.movedWorld || 0, 0) > _C._p) {
      _C.jr();
      return;
    }
    if (performance.now() - _C.nt.t < _C.Wp) return;
    const e = _C.nt.gLast || _C.nt.g;
    _C.Pp(_C.nt.chipKey, e.x, e.y, _C.nt.id);
  }

function ym(t, e) {
    if (
      (_C.wo &&
        (e == null || _C.wo.id == null || _C.wo.id === e) &&
        (Math.hypot(t.x - _C.wo.x0, t.y - _C.wo.y0) > _C._p ? _C.jr() : ((_C.wo.x = t.x), (_C.wo.y = t.y))),
      _C.Jt && (e == null || _C.Jt.id == null || _C.Jt.id === e))
    ) {
      ((_C.Jt.x = t.x), (_C.Jt.y = t.y));
      const n = _C.zr(t);
      _C.Jt.hover = n ? n.key : null;
    }
  }

function Op(t) {
    if ((_C.jr(), !_C.Jt)) return !1;
    const e = _C.zr(t);
    return (e ? ((_C.P.chips[e.key] = (_C.P.chips[e.key] || 0) + _C.Jt.amt), _C.U("tink", 0.45)) : _C.U("tink", 0.3), (_C.Jt = null), !0);
  }

function af() {
    if ((_C.jr(), !_C.Jt)) return;
    const t = _C.Jt.origin || _C.Jt.key;
    ((_C.P.chips[t] = (_C.P.chips[t] || 0) + _C.Jt.amt), (_C.Jt = null));
  }

function xm(t) {
    return !_C.P || _C.P.game !== "roulette" || _C.P.phase !== "bet"
      ? !1
      : R1(F2() + 5)
        ? ((_C.P.chips[t] = (_C.P.chips[t] || 0) + 5), _C.U("tink", 0.45), !0)
        : (_C.Hl(G0(F2() + 5)), _C.U("thunk", 0.5), !1);
  }

function gm() {
    !_C.P ||
      _C.P.phase !== "bet" ||
      (_C.Jt && ((_C.P.chips[_C.Jt.key] = (_C.P.chips[_C.Jt.key] || 0) + _C.Jt.amt), (_C.Jt = null)), (_C.P.chips = {}), _C.U("tink", 0.4));
  }

function mm() {
    if (!_C.P || _C.P.phase !== "bet") return !1;
    const t = F2();
    if (t <= 0) return (_C.Hl("PLACE A BET"), _C.U("thunk", 0.5), !1);
    if (!wp(t)) return (_C.Hl(G0(t)), !1);
    ((_C.P.escrow = t), (_C.P.paid = !1), (_C.P.phase = "spin"));
    const e = _C.Fp();
    return ((_C.P.spin = _C.Ip(e)), _C.U("clink", 0.8), !0);
  }

function V0(t) {
    return ((t = Math.max(0, Math.min(1, t))), 1 - Math.pow(1 - t, 4));
  }

function Cp(t, e) {
    const n = _C.Wn.length,
      l = 6.283185307179586 / n;
    return -Math.PI / 2 + (t + 0.5) * l + (e || 0) - Math.PI / 2;
  }

function Fp() {
    if (_C.mn && _C.Vt && _C.Vt.pocket != null) {
      const t = _C.Vt.pocket,
        e = _C.Wn.findIndex((n) => n === t || String(n) === String(t));
      if (e >= 0) return e;
    }
    return (zs() * _C.Wn.length) | 0;
  }

function Ip(t) {
    const e = _C.Wn.length,
      n = 6.283185307179586,
      l = n / e;
    t = ((t % e) + e) % e;
    const o = _C.Wn[t],
      i = Math.PI / 2;
    let s = i - (-Math.PI / 2 + (t + 0.5) * l);
    const f = _C.P && isFinite(_C.P.ang) ? _C.P.ang : 0;
    for (; s > f - n * 6;) s -= n;
    const u = 0.82,
      d = (m) => f + (s - f) * _C.V0(m),
      y = ((m) => -Math.PI / 2 + (t + 0.5) * l + d(m))(u),
      x = -Math.PI / 2 + 0.5;
    let g = y - x;
    const b = n * 3.4;
    for (; g < b;) g += n;
    return {
      t: 0,
      idx: t,
      land: o,
      from: f,
      to: s,
      dropT: u,
      ballFrom: x,
      extra: g,
      pocket0: -Math.PI / 2 + (t + 0.5) * l,
      mark: i,
    };
  }

function bm(t, e) {
    e = e || 100;
    const n = !_C.P;
    n && (_C.P = { game: "roulette", phase: "spin", ang: 0, chips: {}, paid: !0 });
    const l = { spin: _C.P.spin, ang: _C.P.ang, phase: _C.P.phase };
    ((_C.P.spin = _C.Ip(t)), (_C.P.phase = "spin"), (_C.P.ang = _C.P.spin.from));
    const o = [];
    for (let pt = 0; pt <= _C.K0; pt++) {
      _C.P.spin.t = pt;
      const st = pt / _C.K0;
      _C.P.ang = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * _C.V0(st);
      const Mt = Ym(0, 0, e);
      o.push({ x: Mt.x, y: Mt.y, ang: Mt.ang, rad: Mt.rad, t: st });
    }
    const i = [];
    for (let pt = 1; pt < o.length; pt++) i.push(Math.hypot(o[pt].x - o[pt - 1].x, o[pt].y - o[pt - 1].y));
    const c = i.reduce((pt, st) => pt + st, 0),
      s = c / i.length,
      f = Math.max.apply(null, i),
      u = i.indexOf(f) + 1,
      d = Math.round((_C.P.spin.dropT || 0.82) * _C.K0),
      h = i.slice(0, Math.max(1, d)),
      y = i.slice(d),
      x = Math.max.apply(null, h),
      g = y.length ? Math.max.apply(null, y) : 0,
      b = o[o.length - 1],
      m = 6.283185307179586 / _C.Wn.length,
      k = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * _C.V0(1);
    let v = 0,
      A = 1e9;
    for (let pt = 0; pt < _C.Wn.length; pt++) {
      let st = b.ang - (-Math.PI / 2 + (pt + 0.5) * m + k);
      for (; st > Math.PI;) st -= 6.283185307179586;
      for (; st < -Math.PI;) st += 6.283185307179586;
      Math.abs(st) < A && ((A = Math.abs(st)), (v = pt));
    }
    const T = _C.P.spin.land,
      C = T === "00" ? "n:00" : "n:" + T,
      H = _C.ar(T, { [C]: 1 });
    let I = 0;
    for (let pt = 1; pt < y.length; pt++) y[pt] > s * 5 && y[pt] > x * 0.8 && I++;
    let D = Math.atan2(b.y, b.x) - Math.PI / 2;
    for (; D > Math.PI;) D -= 6.283185307179586;
    for (; D < -Math.PI;) D += 6.283185307179586;
    const W = b.y > 0 && Math.abs(D) < m * 0.6;
    let q = _C.Cp(v, k);
    for (; q > Math.PI;) q -= 6.283185307179586;
    for (; q < -Math.PI;) q += 6.283185307179586;
    const it = Math.abs(q) < 0.25,
      rt = {
        idx: _C.P.spin.idx,
        land: T,
        seated: _C.Wn[v],
        seatedIdx: v,
        angErr: +A.toFixed(5),
        match: _C.Wn[v] === T || String(_C.Wn[v]) === String(T),
        pay: H.pay,
        avg: +s.toFixed(4),
        max: +f.toFixed(4),
        maxI: u,
        ratio: +(s ? f / s : 0).toFixed(3),
        earlyMax: +x.toFixed(4),
        lateMax: +g.toFixed(4),
        lateJump: I,
        dropF: d,
        endRad: +b.rad.toFixed(3),
        atBottom: W,
        bottomErr: +D.toFixed(4),
        numRot: +q.toFixed(4),
        upright: it,
        smooth: g <= x * 1.15 && I === 0 && (s ? f / s : 0) < 8 && W && it,
      };
    return ((_C.P.spin = l.spin), (_C.P.ang = l.ang), (_C.P.phase = l.phase), n && (_C.P = null), rt);
  }

function Jk(t) {
    t = t || 200;
    const e = [0, 19, 37, 9, 28],
      n = [];
    for (const u of e) u >= 0 && u < 38 && n.push(u);
    for (; n.length < t;) n.push((zs() * 38) | 0);
    const l = n.map((u) => _C.bm(u, 100)),
      o = l.filter((u) => !u.smooth || !u.match || u.pay !== 36 || !u.atBottom || !u.upright),
      i = Math.max.apply(
        null,
        l.map((u) => u.max),
      ),
      c = l.reduce((u, d) => u + d.avg, 0) / l.length,
      s = Math.max.apply(
        null,
        l.map((u) => u.ratio),
      ),
      f = e.map((u) => {
        const d = l.find((h) => h.idx === u);
        return (
          d && {
            idx: u,
            land: d.land,
            seated: d.seated,
            match: d.match,
            smooth: d.smooth,
            atBottom: d.atBottom,
            upright: d.upright,
          }
        );
      });
    return {
      n: l.length,
      fail: o.length,
      max: +i.toFixed(4),
      avg: +c.toFixed(4),
      ratio: +s.toFixed(3),
      ok: o.length === 0,
      forced: f,
      sample: o.slice(0, 5),
    };
  }

function Qk(t) {
    t = t || 1e5;
    const e = _C.Vt && _C.Vt.pocket,
      n = _C.mn;
    ((_C.mn = !1), _C.Vt && (_C.Vt.pocket = null));
    const l = Array(_C.Wn.length).fill(0);
    let o = 0,
      i = 0,
      c = 0,
      s = 0,
      f = 0,
      u = 0;
    for (let I = 0; I < t; I++) {
      const D = _C.Fp();
      l[D]++;
      const W = _C.Wn[D];
      ((o += 1),
        (i += _C.ar(W, { red: 1 }).pay),
        (c += _C.ar(W, { black: 1 }).pay),
        (s += _C.ar(W, { even: 1 }).pay),
        (f += _C.ar(W, { d1: 1 }).pay),
        (u += _C.ar(W, { "n:17": 1 }).pay));
    }
    ((_C.mn = n), _C.Vt && (_C.Vt.pocket = e));
    const d = t / _C.Wn.length;
    let h = 0,
      y = 0,
      x = t,
      g = 0;
    for (const I of l) {
      const D = I - d;
      ((h += (D * D) / d), (y = Math.max(y, Math.abs(D))), (x = Math.min(x, I)), (g = Math.max(g, I)));
    }
    const b = (I) => 1 - I / o,
      m = 2 / 38,
      k = b(i),
      v = b(c),
      A = b(s),
      T = b(f),
      C = b(u),
      H = (I, D) => Math.abs(I - m) < (D || 0.01);
    return {
      n: t,
      expected: d,
      chi2: +h.toFixed(2),
      df: 37,
      maxDev: +y.toFixed(1),
      relDev: +(y / d).toFixed(4),
      minC: x,
      maxC: g,
      edgeRed: +k.toFixed(5),
      edgeBlack: +v.toFixed(5),
      edgeEven: +A.toFixed(5),
      edgeD1: +T.toFixed(5),
      edge17: +C.toFixed(5),
      expectEdge: +m.toFixed(5),
      uniform: h < 70 && y / d < 0.08,
      edgeOk: H(k) && H(v) && H(A) && H(T, 0.015),
    };
  }

function qk() {
    if ((typeof I2 == "function" && I2(), !_C.P || _C.P.game !== "roulette" || _C.P.phase !== "spin" || !_C.P.spin)) return;
    _C.P.spin.t++;
    const t = Math.min(1, _C.P.spin.t / _C.K0),
      e = _C.V0(t);
    ((_C.P.ang = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * e), t >= 1 && _C.Lp());
  }

function wm(t) {
    if (!t) return null;
    if (t === "bsk") return [0, "00", 1, 2, 3];
    const e = t.indexOf(":");
    if (e < 0) return null;
    const n = t.slice(0, e),
      l = t.slice(e + 1);
    return n === "n" || n === "s" || n === "st" || n === "c" || n === "sx"
      ? l.split("-").map((o) => (o === "00" ? "00" : +o))
      : null;
  }

function Zk(t, e) {
    const n = t === "00" ? "00" : +t == 0 ? 0 : +t;
    if (e === "n:" + n || e === "n:" + t) return { odds: 35 };
    const l = _C.wm(e);
    if (l && (e.startsWith("s:") || e.startsWith("st:") || e.startsWith("c:") || e.startsWith("sx:") || e === "bsk")) {
      if (!l.some((c) => (c === "00" ? n === "00" : c === n))) return null;
      if (e.startsWith("s:")) return { odds: 17 };
      if (e.startsWith("st:")) return { odds: 11 };
      if (e.startsWith("c:")) return { odds: 8 };
      if (e.startsWith("sx:")) return { odds: 5 };
      if (e === "bsk") return { odds: 6 };
    }
    if (n === 0 || n === "00") return null;
    const o = +n;
    return e === "red" && _C.js(o) === "red"
      ? { odds: 1 }
      : e === "black" && _C.js(o) === "black"
        ? { odds: 1 }
        : e === "odd" && o % 2 === 1
          ? { odds: 1 }
          : e === "even" && o % 2 === 0
            ? { odds: 1 }
            : e === "lo" && o >= 1 && o <= 18
              ? { odds: 1 }
              : e === "hi" && o >= 19 && o <= 36
                ? { odds: 1 }
                : e === "d1" && o >= 1 && o <= 12
                  ? { odds: 2 }
                  : e === "d2" && o >= 13 && o <= 24
                    ? { odds: 2 }
                    : e === "d3" && o >= 25 && o <= 36
                      ? { odds: 2 }
                      : e === "c1" && o % 3 === 1
                        ? { odds: 2 }
                        : e === "c2" && o % 3 === 2
                          ? { odds: 2 }
                          : e === "c3" && o % 3 === 0
                            ? { odds: 2 }
                            : null;
  }

function ar(t, e) {
    let n = 0,
      l = 0;
    const o = [];
    for (const i in e) {
      const c = e[i];
      l += c;
      const s = Zk(t, i);
      s && ((n += c * (s.odds + 1)), o.push(i));
    }
    return { pay: n, stake: l, won: o, land: t };
  }

function Lp() {
    if (!_C.P || _C.P.paid || !_C.P.spin) return;
    const t = _C.ar(_C.P.spin.land, _C.P.chips);
    (t.pay > 0 ? (vp(t.pay), _C.U("coin")) : _C.U("thunk", 0.6),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      (_C.P.result = t),
      (_C.P.phase = "result"),
      (_C.P.resultF = _C.Xa));
    const e = t.pay > 0 ? "WIN " + _C.De + of(t.pay) : "NO WIN",
      n = _C.P.spin.land === "00" ? "00" : String(_C.P.spin.land);
    (_C.Hl(n + " " + _C.js(_C.P.spin.land).toUpperCase() + " " + e, 2400),
      (_C.R.roulette = _C.R.roulette || []).push({
        land: _C.P.spin.land,
        stake: t.stake,
        pay: t.pay,
        worth: _C.ht,
        bank: _C.Q,
        chips: { ..._C.P.chips },
      }));
  }

function vm(t) {
    !_C.P ||
      _C.P.game !== "roulette" ||
      (_C.P.phase === "result" &&
        (t || _C.Xa - (_C.P.resultF || 0) > 150) &&
        ((_C.P.phase = "bet"), (_C.P.chips = {}), (_C.P.spin = null), (_C.P.result = null)));
  }

function tS(t) {
    t = t || 1e5;
    const e = [
        "n:17",
        "red",
        "black",
        "odd",
        "even",
        "lo",
        "hi",
        "d1",
        "d2",
        "d3",
        "c1",
        "c2",
        "c3",
        "n:0",
        "n:00",
        "s:17-18",
        "s:17-20",
        "st:16-17-18",
        "c:16-17-19-20",
        "sx:13-14-15-16-17-18",
        "s:0-00",
        "s:0-1",
        "s:00-3",
        "bsk",
      ],
      n = {};
    for (const l of e) {
      let o = 0,
        i = 0;
      for (let c = 0; c < t; c++) {
        const s = _C.Wn[(zs() * _C.Wn.length) | 0];
        o += 1;
        const f = _C.ar(s, { [l]: 1 });
        i += f.pay;
      }
      n[l] = { n: t, spent: o, paid: i, rtp: i / o, edge: 1 - i / o };
    }
    return n;
  }

function C1(t) {
    for (const n in _C.w) {
      const l = _C.w[n];
      if (!(!l || l.x == null) && t.x >= l.x - 1 && t.x <= l.x + l.w + 1 && t.y >= l.y - 1 && t.y <= l.y + l.h + 1)
        return l;
    }
    return null;
  }

function eS(t) {
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (_C.L === "gambleLab") {
      if (e(_C.w.back, 0)) {
        (_C.Dp(), (_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null));
        return;
      }
      if (e(_C.w.labReset, 0)) {
        (_C.Am(), _C.U("tink", 0.5));
        return;
      }
      if (e(_C.w.slot, 0)) {
        (_C.Sp(), _C.U("clink", 0.8));
        return;
      }
      if (e(_C.w.plinko, 0)) {
        (_C.nf(), _C.U("clink", 0.8));
        return;
      }
      if (e(_C.w.roulette, 0)) {
        (_C.lf(), _C.U("clink", 0.8));
        return;
      }
      for (let n = 0; n < 3; n++)
        if (e(_C.w["labSlot" + n], 0)) {
          (_C.Tm(n), _C.U("tink", 0.35));
          return;
        }
      if (e(_C.w.labPkL, 0)) {
        (_C.Hp(-1), _C.U("tink", 0.35));
        return;
      }
      if (e(_C.w.labPkR, 0) || e(_C.w.labPkC, 0)) {
        (_C.Hp(1), _C.U("tink", 0.35));
        return;
      }
      if (e(_C.w.labPnL, 0)) {
        (_C.Bp(-1), _C.U("tink", 0.35));
        return;
      }
      if (e(_C.w.labPnR, 0) || e(_C.w.labPnC, 0)) {
        (_C.Bp(1), _C.U("tink", 0.35));
        return;
      }
      if (e(_C.w.labForceClear, 0)) {
        (_C.Rm(), _C.U("tink", 0.4));
        return;
      }
      if (e(_C.w.labAutoS, 0)) {
        (_C.Em(100), _C.U("clink", 0.6));
        return;
      }
      if (e(_C.w.labAutoP, 0)) {
        (_C.Om(100), _C.U("clink", 0.6));
        return;
      }
      if (e(_C.w.labAutoR, 0)) {
        (_C.Pm(100), _C.U("clink", 0.6));
        return;
      }
      return;
    }
    if (e(_C.w.zoomReset, 0)) {
      (_C.$s(), _C.U("tink", 0.4));
      return;
    }
    if (_C.L === "row") {
      if (e(_C.w.back, 0)) {
        (_C.rm(), (_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null));
        return;
      }
      if (e(_C.w.slot, 0) || e(_C.w.plinko, 0)) {
        _C.pk();
        return;
      }
      if (e(_C.w.roulette, 0)) {
        (_C.lf(), _C.U("clink", 0.8));
        return;
      }
      return;
    }
    if (e(_C.w.back, 0)) {
      (_C.P &&
        (_C.P.phase === "spin" || _C.P.phase === "falling" || _C.P.phase === "lever") &&
        _C.P.escrow > 0 &&
        !_C.P.paid &&
        (_C.L === "slot" && _C.P.pending
          ? _C.Mp()
          : _C.L === "plinko" && _C.Bt
            ? Tp(O1(_C.Bt.position.x))
            : _C.L === "roulette" && _C.P.spin && _C.Lp()),
        _C.P2(),
        _C.U("tink", 0.5));
      return;
    }
    if (_C.L === "roulette" && _C.P) {
      if (_C.P.phase === "result") {
        vm(_C.Xa - (_C.P.resultF || 0) > 150);
        return;
      }
      if (_C.P.phase === "bet") {
        if (e(_C.w.spin, 0)) {
          _C.mm();
          return;
        }
        if (e(_C.w.clear, 0)) {
          _C.gm();
          return;
        }
        const n = typeof _C.zr == "function" ? _C.zr(t) : null;
        if (n) {
          _C.xm(n.key);
          return;
        }
      }
      return;
    }
    if ((_C.L === "slot" || _C.L === "plinko") && _C.P) {
      _C.P.phase === "result" &&
        _C.Xa - (_C.P.resultF || 0) > 40 &&
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)), (_C.P.phase = "aim"));
      for (const n of _C.Us) {
        const l = _C.w["b" + n];
        if (e(l, 0)) {
          _C.im(n);
          return;
        }
      }
      if (_C.E2() && !_C.C1(t)) {
        _C.P1();
        return;
      }
    }
  }

function km(t, e, n, l, o, i) {
    for (let c = 0; c < o.length; c++) {
      const s = o[c];
      if (s === "." || s === " ") continue;
      const f = t[s];
      f && ((_C.a.fillStyle = f), _C.a.fillRect(e + (c % i) * l, n + ((c / i) | 0) * l, l, l));
    }
  }

function nS(t, e, n, l) {
    (_C.a.save(),
      _C.a.translate(Math.round(e * 2) / 2, Math.round(n * 2) / 2),
      t === "cup"
        ? ((_C.a.fillStyle = "rgb(196,120,48)"),
          _C.a.fillRect(-5 * l, -3 * l, 10 * l, 9 * l),
          (_C.a.fillStyle = "rgb(232,170,80)"),
          _C.a.fillRect(-4 * l, -2 * l, 8 * l, 7 * l),
          (_C.a.fillStyle = "rgb(40,24,10)"),
          _C.a.fillRect(-3 * l, -1 * l, 6 * l, 3 * l),
          (_C.a.fillStyle = "rgb(196,120,48)"),
          _C.a.fillRect(5 * l, -1 * l, 3 * l, 5 * l),
          _C.a.fillRect(6 * l, 0, 2 * l, 3 * l))
        : t === "ball"
          ? _C.j.ball
            ? ((_C.a.imageSmoothingEnabled = !1), _C.a.drawImage(_C.j.ball, -6 * l, -6 * l, 12 * l, 12 * l))
            : ((_C.a.fillStyle = "rgb(180,190,200)"), _C.a.beginPath(), _C.a.arc(0, 0, 6 * l, 0, 6.28), _C.a.fill())
          : t === "santa"
            ? km(
                {
                  R: "rgb(200,32,36)",
                  W: "rgb(245,245,245)",
                  P: "rgb(232,180,140)",
                  Y: "rgb(246,214,120)",
                  K: "rgb(40,24,20)",
                  B: "rgb(20,20,24)",
                },
                -7 * l,
                -8 * l,
                l,
                "....WWW.........WWWWW........RRRRWW......RRRRRRW......RRRRRRW......WPPPPPW......WWPPPWW.....WWWWWWWWW....W.WWWWW.W.......KKK.........RBBBR........RRRRR.....",
                13,
              )
            : t === "bag"
              ? ((_C.a.fillStyle = "rgb(196,150,48)"),
                _C.a.fillRect(-5 * l, -2 * l, 10 * l, 9 * l),
                (_C.a.fillStyle = "rgb(246,214,120)"),
                _C.a.fillRect(-3 * l, -5 * l, 6 * l, 4 * l),
                _C.a.fillRect(-2 * l, -6 * l, 4 * l, 2 * l),
                (_C.a.fillStyle = "rgb(80,48,12)"),
                _C.G("$", 0, -1, Math.max(1.5, l * 1.2), "rgb(80,48,12)", 1))
              : t === "hand" &&
                km(
                  { W: "rgb(230,230,224)", G: "rgb(160,160,150)", K: "rgb(40,40,36)" },
                  -6 * l,
                  -8 * l,
                  l,
                  "..W.W.W.W....W.W.W.W...WWWWWWWWW..WGGGGGGGW..WGGGGGGGW..WGGGGGGGW...WWWWWWW....WWWWWWW.....WWWWW......WWWWW.......WWW....",
                  11,
                ),
      _C.a.restore());
  }

function L2(t) {
    const e = _C.mn ? "TEST BANK" : "YOUR WORTH",
      n = " " + _C.vn(Xr()),
      l = _C.wt(e, 1.5, "S") + _C.wt(n, 2, "T"),
      o = _C.S / 2 - l / 2;
    (_C.an(e, o, t + 3, 1.5, _C.tt, 1, "S"), _C.an(n, o + _C.wt(e, 1.5, "S"), t, 2, _C.Bn, 1, "T"));
  }

function rf() {
    if (!_C.Co) return;
    const t = performance.now() - _C.Co.t;
    if (t > _C.Co.ms + 400) {
      _C.Co = null;
      return;
    }
    const e = t < _C.Co.ms ? 1 : Math.max(0, 1 - (t - _C.Co.ms) / 400);
    _C.G(_C.Co.txt, _C.S / 2, _C.X - 36, 2, _C.jn, e);
  }

function Sm(t) {
    if (!_C.et) return;
    const e = Math.round((_C.et.x - _C.Ms) * 2) / 2,
      n = t ? _C.j.hand_open : _C.j.hand_held;
    n && _C.a.drawImage(n, 168 / 2 + e, 0, n.width / 2, n.height / 2);
  }

function Mm(t) {
    const i = _C.S / 2 - 113;
    _C.Us.forEach((c, s) => {
      const f = i + s * 78,
        u = R1(c) && _C.P && (_C.P.phase === "aim" || _C.P.phase === "bet" || _C.P.phase === "result"),
        d = _C.P && _C.P.bet === c;
      ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
        _C.a.fillRect(f + 2, t + 3, 70, 26),
        (_C.a.fillStyle = u ? (d ? "rgba(60,42,10,0.96)" : "rgba(28,22,10,0.95)") : "rgba(16,18,24,0.92)"),
        _C.a.fillRect(f, t, 70, 26),
        (_C.a.fillStyle = u ? "rgb(236,190,90)" : "rgba(160,170,180,0.45)"),
        _C.a.fillRect(f, t, 70, 1),
        _C.a.fillRect(f, t + 26 - 1, 70, 1),
        _C.a.fillRect(f, t, 1, 26),
        _C.a.fillRect(f + 70 - 1, t, 1, 26),
        _C.G(
          _C.vn(c),
          f + 70 / 2,
          t + 26 / 2 - 6,
          2,
          u ? (d ? "rgb(255,230,140)" : "rgb(246,214,120)") : "rgb(140,148,156)",
          1,
        ),
        (_C.w["b" + c] = { x: f, y: t, w: 70, h: 26 }));
    });
  }

function D2() {
    ((_C.K = null),
      typeof _C.sr == "function" && _C.sr(),
      _C.mi(),
      (_C.P = null),
      (_C.Co = null),
      (_C.mn = !0),
      isFinite(_C.Dl) || (_C.Dl = bp),
      (_C.L = "gambleLab"),
      (_C.zo = _C.zo || null),
      (_C.R.menu = _C.R.menu || []).push("dev gamble lab"));
  }

function Dp() {
    if (_C.L === "slot" || _C.L === "plinko" || _C.L === "roulette") {
      const t = _C.mn;
      ((_C.mn = !0), _C.P2(), (_C.mn = t));
    }
    (_C.mi(), (_C.P = null), (_C.Co = null), (_C.mn = !1), typeof _C.sr == "function" && _C.sr(), (_C.L = "main"));
  }

function Am() {
    return ((_C.Dl = bp), _C.Dl);
  }

function oS(t, e, n) {
    return ((_C.Vt.slot = [t || null, e || null, n || null]), _C.Vt.slot.slice());
  }

function Tm(t) {
    const e = [null].concat(gp),
      n = _C.Vt.slot[t],
      l = Math.max(0, e.indexOf(n));
    return ((_C.Vt.slot[t] = e[(l + 1) % e.length]), _C.Vt.slot.slice());
  }

function lS(t) {
    return ((_C.Vt.pocket = t ?? null), _C.Vt.pocket);
  }

function Hp(t) {
    const e = _C.Wn;
    if (_C.Vt.pocket == null) return ((_C.Vt.pocket = e[t > 0 ? 0 : e.length - 1]), _C.Vt.pocket);
    const n = e.findIndex((l) => l === _C.Vt.pocket || String(l) === String(_C.Vt.pocket));
    return ((_C.Vt.pocket = e[(n + (t || 1) + e.length * 8) % e.length]), _C.Vt.pocket);
  }

function aS(t) {
    return ((_C.Vt.plinko = t == null || t < 0 ? null : Math.max(0, Math.min(_C.St.n - 1, t | 0))), _C.Vt.plinko);
  }

function Bp(t) {
    if (_C.Vt.plinko == null) return ((_C.Vt.plinko = t > 0 ? 0 : _C.St.n - 1), _C.Vt.plinko);
    const e = _C.Vt.plinko + (t || 1);
    return ((_C.Vt.plinko = e < 0 || e >= _C.St.n ? null : e), _C.Vt.plinko);
  }

function Rm() {
    return ((_C.Vt = { slot: [null, null, null], pocket: null, plinko: null }), _C.Vt);
  }

function Em(t) {
    t = t || 100;
    let e = 0,
      n = 0,
      l = {};
    const o = 5;
    for (let i = 0; i < t; i++) {
      e += o;
      const c = _C.C2(_C.O2(), o);
      ((n += c.pay), (l[c.kind] = (l[c.kind] || 0) + 1));
    }
    return ((_C.zo = { game: "slot", n: t, spent: e, paid: n, rtp: n / e, hits: l }), _C.zo);
  }

function Pm(t) {
    t = t || 100;
    let e = 0,
      n = 0;
    const l = _C.Vt.pocket != null ? "n:" + (_C.Vt.pocket === "00" ? "00" : _C.Vt.pocket) : "red";
    for (let o = 0; o < t; o++) {
      let i;
      _C.mn && _C.Vt.pocket != null
        ? ((i = _C.Wn.findIndex((f) => f === _C.Vt.pocket || String(f) === String(_C.Vt.pocket))),
          i < 0 && (i = (zs() * _C.Wn.length) | 0))
        : (i = (zs() * _C.Wn.length) | 0);
      const c = _C.Wn[i];
      e += 5;
      const s = _C.ar(c, { [l]: 5 });
      n += s.pay;
    }
    return ((_C.zo = { game: "roulette", n: t, spent: e, paid: n, rtp: n / e, key: l }), _C.zo);
  }

function Om(t) {
    if (((t = t || 100), _C.Vt.plinko != null)) {
      const u = _C.St.muls[_C.Vt.plinko],
        d = 5 * t,
        h = Math.round(5 * u * t * 100) / 100;
      return ((_C.zo = { game: "plinko", n: t, spent: d, paid: h, rtp: h / d, forced: !0, slot: _C.Vt.plinko }), _C.zo);
    }
    const e = _C.L === "plinko",
      n = _C.Dl,
      l = _C.mn,
      o = _C.L;
    ((_C.mn = !0), (_C.Dl = 1e9), e || _C.nf(), (_C.P.bet = 5));
    let i = 0,
      c = 0,
      s = Array(_C.St.n).fill(0);
    const f = (_C.et && _C.et.x) || _C.S / 2;
    for (let u = 0; u < t; u++) {
      if (
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0),
        (_C.Dl = 1e9),
        (_C.et.x = _C.et.tx = f),
        !Ap())
      )
        continue;
      let d = 0;
      for (; _C.P.phase === "falling" && d++ < 700;) _C.E1();
      const h = _C.P.land != null ? _C.P.land : O1(_C.Bt ? _C.Bt.position.x : f);
      ((s[h] = (s[h] || 0) + 1),
        (i += 5),
        (c += Math.round(5 * _C.St.muls[h] * 100) / 100),
        _C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0));
    }
    return (
      (_C.Dl = n),
      (_C.mn = l),
      e || (_C.mi(), (_C.P = null), (_C.L = o || "gambleLab")),
      (_C.zo = { game: "plinko", n: t, spent: i, paid: c, rtp: i ? c / i : 0, counts: s }),
      _C.zo
    );
  }

function iS() {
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
    return { worth: _C.ht, labBank: _C.Dl, ls: t };
  }

function Cm() {
    (_C.G("GAMBLE LAB", _C.S / 2, 8, 2.5, _C.We, 1), _C.G("TEST ONLY - DOES NOT SAVE", _C.S / 2, 26, 1.5, _C.jn, 1));
    const t = "TEST BANK " + _C.vn(_C.Dl);
    (_C.G(t, _C.S / 2 - 36, 46, 1.5, _C.Bn, 1),
      _C.Ye(198, 42, 74, 20, "RESET", "labReset", !0),
      _C.Ye(_C.S / 2 - 100, 70, 200, 30, "SLOT MACHINE", "slot", !0),
      _C.Ye(_C.S / 2 - 100, 104, 200, 30, "PLINKO", "plinko", !0),
      _C.Ye(_C.S / 2 - 100, 138, 200, 30, "ROULETTE", "roulette", !0),
      _C.G("FORCE SLOTS", _C.S / 2, 176, 1.5, _C.he, 1));
    const e = ["ANY"].concat(gp.map((i) => i.toUpperCase())),
      n = 84;
    for (let i = 0; i < 3; i++) {
      const c = 18 + i * (n + 8),
        s = _C.Vt.slot[i],
        f = s ? s.toUpperCase() : "ANY";
      _C.Ye(c, 190, n, 24, f, "labSlot" + i, !0);
    }
    const l = _C.Vt.pocket == null ? "ANY" : String(_C.Vt.pocket) + " " + (_C.js(_C.Vt.pocket) || "").toUpperCase();
    (_C.G("FORCE WHEEL", 74, 228, 1.5, _C.he, 1),
      _C.G(l, _C.S / 2, 228, 1.5, _C.jn, 1),
      _C.Ye(16, 242, 50, 22, "<", "labPkL", !0),
      _C.Ye(222, 242, 50, 22, ">", "labPkR", !0),
      _C.Ye(80, 242, 128, 22, l, "labPkC", !0));
    const o = _C.Vt.plinko == null ? "ANY" : "SLOT " + (_C.Vt.plinko + 1) + " " + _C.St.muls[_C.Vt.plinko] + "X";
    if (
      (_C.G("FORCE PLINKO", _C.S / 2, 272, 1.5, _C.he, 1),
      _C.Ye(16, 286, 50, 22, "<", "labPnL", !0),
      _C.Ye(222, 286, 50, 22, ">", "labPnR", !0),
      _C.Ye(80, 286, 128, 22, o, "labPnC", !0),
      _C.Ye(16, 318, 80, 22, "CLEAR", "labForceClear", !0),
      _C.Ye(104, 318, 168, 22, "AUTO SLOTS x100", "labAutoS", !0),
      _C.Ye(16, 346, 124, 22, "AUTO PLINKO x100", "labAutoP", !0),
      _C.Ye(148, 346, 124, 22, "AUTO WHEEL x100", "labAutoR", !0),
      _C.zo)
    ) {
      const i = _C.zo,
        c = Math.round((i.rtp || 0) * 1e3) / 10;
      _C.G(
        (i.game || "").toUpperCase() + " x" + i.n + "  RTP " + c + "%" + (i.forced ? "  FORCED" : ""),
        _C.S / 2,
        376,
        1.5,
        _C.jn,
        1,
      );
    }
    _C.Ye(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0);
  }

function Np() {
    (_C.G("GAMBLERS ROW", _C.S / 2, 36, 3, _C.We, 1),
      L2(70),
      _C.G("BETS USE YOUR WORTH ONLY", _C.S / 2, 94, 1.5, _C.he, 1),
      _C.zg(_C.S / 2 - 100, 140, 200, 44, "SLOT MACHINE", "slot"),
      _C.zg(_C.S / 2 - 100, 200, 200, 44, "PLINKO", "plinko"),
      _C.Ye(_C.S / 2 - 100, 260, 200, 44, "ROULETTE", "roulette", !0),
      _C.Ye(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0),
      rf());
  }

function rS() {
    (_C.G("SLOT MACHINE", _C.S / 2, 22, 2.5, _C.We, 1), L2(42), Mm(62));
    const t = 70,
      e = 198,
      n = 148,
      l = 230;
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(t + 3, e + 4, n, l),
      (_C.a.fillStyle = "rgb(36,22,16)"),
      _C.a.fillRect(t, e, n, l),
      (_C.a.fillStyle = "rgb(196,140,48)"),
      _C.a.fillRect(t, e, n, 3),
      _C.a.fillRect(t, e + l - 3, n, 3),
      _C.a.fillRect(t, e, 3, l),
      _C.a.fillRect(t + n - 3, e, 3, l),
      (_C.a.fillStyle = "rgb(28,30,34)"),
      _C.a.fillRect(100, 148, 88, 52),
      (_C.a.fillStyle = "rgb(80,86,92)"),
      _C.a.fillRect(100, 148, 88, 3),
      _C.a.fillRect(100, 148, 3, 52),
      _C.a.fillRect(185, 148, 3, 52),
      _C.G("CHUTE", _C.S / 2, 154, 1.5, _C.he, 1));
    const o = 36,
      i = 52,
      c = 86,
      s = 220,
      f = 8;
    for (let d = 0; d < 3; d++) {
      const h = c + d * (o + f);
      ((_C.a.fillStyle = "rgb(10,10,12)"),
        _C.a.fillRect(h, s, o, i),
        _C.a.save(),
        _C.a.beginPath(),
        _C.a.rect(h + 2, s + 2, o - 4, i - 4),
        _C.a.clip());
      const y = Xk(d),
        x = _C.gi.length,
        g = ((y % x) + x) % x;
      for (let b = -1; b <= 2; b++) {
        const m = (((Math.floor(g) + b) % x) + x) % x,
          k = s + i / 2 + (b - (g - Math.floor(g))) * 28;
        nS(_C.gi[m], h + o / 2, k, 1.1);
      }
      (_C.a.restore(),
        (_C.a.fillStyle = "rgb(236,190,90)"),
        _C.a.fillRect(h, s, o, 1),
        _C.a.fillRect(h, s + i - 1, o, 1),
        _C.a.fillRect(h, s, 1, i),
        _C.a.fillRect(h + o - 1, s, 1, i));
    }
    const u = (_C.P && _C.P.leverA) || 0;
    if (
      (_C.a.save(),
      _C.a.translate(200, 362),
      _C.a.rotate(-0.12 + u * 0.7),
      (_C.a.fillStyle = "rgb(160,50,50)"),
      _C.a.fillRect(0, -5, 42, 10),
      (_C.a.fillStyle = "rgb(200,60,60)"),
      _C.a.beginPath(),
      _C.a.arc(44, 0, 8, 0, 6.28),
      _C.a.fill(),
      _C.a.restore(),
      _C.Bt)
    ) {
      const d = _C.Bt.position;
      _C.j.ball
        ? ((_C.a.imageSmoothingEnabled = !1), _C.a.drawImage(_C.j.ball, d.x - _C.Et, d.y - _C.Et, _C.Et * 2, _C.Et * 2))
        : ((_C.a.fillStyle = "rgb(180,190,200)"), _C.a.beginPath(), _C.a.arc(d.x, d.y, _C.Et, 0, 6.28), _C.a.fill());
    }
    (Sm(_C.P && _C.P.phase !== "aim"),
      _C.P && _C.P.phase === "aim" && _C.G(_C.P.bet ? "AIM AND DROP INTO THE CHUTE" : "PICK A BET FIRST", _C.S / 2, 448, 1.5, _C.he, 1),
      _C.Ye(_C.S / 2 - 70, 470, 140, 28, "BACK", "back", !0),
      rf());
  }

function sS() {
    (_C.G("PLINKO", _C.S / 2, 22, 2.5, _C.We, 1), L2(42), Mm(62));
    const t = ef() - _C.St.gap / 2,
      e = ef() + (_C.St.n - 1) * _C.St.gap + _C.St.gap / 2;
    if (
      ((_C.a.fillStyle = "rgb(24,20,18)"),
      _C.a.fillRect(t - 12, _C.St.topY - 16, e - t + 24, _C.St.slotY + _C.St.slotH - (_C.St.topY - 16) + 12),
      (_C.a.fillStyle = "rgb(196,140,48)"),
      _C.a.fillRect(t - 12, _C.St.topY - 16, e - t + 24, 2),
      (_C.a.fillStyle = "rgb(220,200,140)"),
      _C.P && _C.P.pegs)
    )
      for (const n of _C.P.pegs) (_C.a.beginPath(), _C.a.arc(n.x, n.y, _C.St.pegR, 0, 6.28), _C.a.fill());
    for (let n = 0; n < _C.St.n; n++) {
      const l = t + n * _C.St.gap,
        o = _C.P && _C.P.land === n;
      ((_C.a.fillStyle = o ? "rgb(70,50,16)" : "rgb(16,14,12)"),
        _C.a.fillRect(l + 1, _C.St.slotY, _C.St.gap - 2, _C.St.slotH),
        (_C.a.fillStyle = "rgb(236,190,90)"),
        _C.a.fillRect(l, _C.St.slotY, 1, _C.St.slotH));
      const i = _C.St.muls[n],
        c = (i >= 1, i + "X");
      _C.G(c, l + _C.St.gap / 2, _C.St.slotY + (n % 2 ? 17 : 5), 1.5, o ? "#C9F6FF" : _C.tt, 1, "S", 2 * _C.St.gap - 6);
    }
    ((_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(e, _C.St.slotY, 1, _C.St.slotH),
      _C.Bt &&
        ((_C.a.fillStyle = "rgb(200,208,216)"),
        _C.a.beginPath(),
        _C.a.arc(_C.Bt.position.x, _C.Bt.position.y, _C.St.ballR, 0, 6.28),
        _C.a.fill(),
        (_C.a.fillStyle = "rgb(255,255,255)"),
        _C.a.beginPath(),
        _C.a.arc(_C.Bt.position.x - 2, _C.Bt.position.y - 2, 2, 0, 6.28),
        _C.a.fill()),
      Sm(_C.P && _C.P.phase !== "aim"),
      _C.P &&
        _C.P.phase === "aim" &&
        _C.G(_C.P.bet ? "AIM AND DROP" : "PICK A BET FIRST", _C.S / 2, _C.St.slotY + _C.St.slotH + 14, 1.5, _C.he, 1),
      _C.Ye(_C.S / 2 - 70, 470, 140, 28, "BACK", "back", !0),
      rf());
  }

const cS = 576;
const fS = 320;
const uS = {
      gx0: 320 / 2752,
      gx1: 2492 / 2752,
      gy0: 156 / 1536,
      gy1: 816 / 1536,
      z00: [140 / 2752, 156 / 1536, 312 / 2752, 486 / 1536],
      z0: [140 / 2752, 486 / 1536, 312 / 2752, 816 / 1536],
      cx0: 2504 / 2752,
      cx1: 2708 / 2752,
      dy0: 828 / 1536,
      dy1: 1012 / 1536,
      ey0: 1020 / 1536,
      ey1: 1204 / 1536,
      wcx: 0.5,
      wcy: 0.3936,
      rx0: 0.4032,
      ry0: 0.3164,
      rx1: 0.2419,
      ry1: 0.1921,
      cu0: 20 / 496,
      cv0: 20 / 531,
      cu1: 476 / 496,
      cv1: 448 / 531,
    };
const Fm = "rgb(176,26,28)";
const Im = "rgb(10,10,12)";
const sf = "rgb(28,122,36)";
const Lm = "rgb(248,208,48)";
const Dm = 0.08;
_C.K0 = 300;
_C.Wp = 300;
_C._p = 10;
_C.Hm = 28;
_C.cf = 1;
_C.H2 = 2.5;

let Bm = !1;
_C.Jt = null;
_C.wo = null;
_C.ir = null;
_C.Dt = { z: 1, x: 0, y: 0, cx: 0, cy: 0 };
_C.tl = new Map();
_C.za = null;

function $s() {
    ((_C.Dt.z = 1), (_C.Dt.x = 0), (_C.Dt.y = 0), (_C.za = null));
  }

function qT() {
    return _C.L === "roulette" && _C.P && _C.P.phase === "bet" && !_C.rr() && typeof _C.ja == "function" && _C.ja();
  }

function B2(t, e) {
    const n = _C.Dt.z || 1,
      l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0;
    return { x: l + (t - l) / n - (_C.Dt.x || 0), y: o + (e - o) / n - (_C.Dt.y || 0) };
  }

function Yp(t) {
    if (!t) return t;
    if ((_C.Dt.z || 1) === 1 && !_C.Dt.x && !_C.Dt.y) return { x: t.x, y: t.y };
    const e = _C.B2(t.x, t.y);
    return { x: e.x, y: e.y };
  }

function Gp() {
    ((_C.Dt.z = Math.max(1, Math.min(_C.H2, _C.Dt.z || 1))), _C.Dt.z <= 1.001 && ((_C.Dt.z = 1), (_C.Dt.x = 0), (_C.Dt.y = 0)));
  }

function Nm() {
    const t = [..._C.tl.values()];
    if (t.length < 2) return;
    const e = { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 };
    ((_C.za = { d: Math.max(8, Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y)), z: _C.Dt.z || 1, mid: e, world: _C.B2(e.x, e.y) }),
      _C.Jt && _C.af());
  }

function dS() {
    const t = [..._C.tl.values()];
    if (t.length < 2 || !_C.za) return;
    const e = { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 },
      n = Math.max(8, Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y)),
      l = Math.max(1, Math.min(_C.H2, _C.za.z * (n / _C.za.d))),
      o = _C.za.world,
      i = _C.Dt.cx || 0,
      c = _C.Dt.cy || 0;
    ((_C.Dt.z = l), (_C.Dt.x = (e.x - i) / l - (o.x - i)), (_C.Dt.y = (e.y - c) / l - (o.y - c)), _C.Gp());
  }

function hS(t, e, n) {
    const l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0,
      i = _C.B2(e, n);
    return (
      (_C.Dt.z = Math.max(1, Math.min(_C.H2, (_C.Dt.z || 1) * t))),
      (_C.Dt.x = (e - l) / _C.Dt.z - (i.x - l)),
      (_C.Dt.y = (n - o) / _C.Dt.z - (i.y - o)),
      _C.Gp(),
      { z: _C.Dt.z, x: _C.Dt.x, y: _C.Dt.y }
    );
  }

function pS(t, e) {
    const n = _C.Dt.z || 1;
    return n <= 1 ? _C.Dt : ((_C.Dt.x += t / n), (_C.Dt.y += e / n), { z: _C.Dt.z, x: _C.Dt.x, y: _C.Dt.y });
  }

function yS() {
    _C.a.imageSmoothingEnabled = !1;
  }

function xS() {
    if (!_C.v0) return;
    const t = Math.min(innerWidth / _C.S, innerHeight / _C.X);
    ((_C.v0.style.width = _C.S * t + "px"), (_C.v0.style.height = _C.X * t + "px"));
  }

function Vp(t, e) {
    const _lk = window.__aptBackLock;
    let _bw = _lk ? _lk.w : t * 2,
      _bh = _lk ? _lk.h : e * 2;
    if (!_lk && typeof _C.L !== "undefined" && (_C.L === "albums" || _C.L === "albumView") && t === _C.fu && e === _C.uu) {
      const _cv = document.getElementById("c");
      let _cssH = 0;
      try {
        const _r = _cv.getBoundingClientRect();
        _cssH = _r.height;
      } catch (_) {}
      if (!(_cssH > 0)) _cssH = Math.min(innerHeight || e, innerWidth || t);
      const _dpr = Math.min(window.devicePixelRatio || 1, 3);
      let _h = Math.round(_cssH * _dpr);
      _h = Math.max(e * 2, _h);
      _h = Math.min(e * 4, _h);
      _bh = _h;
      _bw = Math.round((_h * t) / e);
    }
    const n = !(_C.S === t && _C.X === e && _C.It.width === _bw && _C.It.height === _bh);
    return (n && ((_C.S = t), (_C.X = e), (_C.It.width = _bw), (_C.It.height = _bh), yS()), xS(), n);
  }

function ja() {
    return _C.L === "roulette" && innerWidth > innerHeight;
  }

function rr() {
    return _C.L === "roulette" && _C.P && (_C.P.phase === "spin" || _C.P.phase === "result");
  }

function U0() {
    _C.L === "roulette" && (_C.ja() || (_C.rr() && innerWidth > innerHeight)) ? Vp(cS, fS) : Vp(_C.fu, _C.uu);
  }

function Wm() {
    try {
      const t = document.documentElement,
        e = t.requestFullscreen || t.webkitRequestFullscreen || t.mozRequestFullScreen || t.msRequestFullscreen;
      if (e) {
        const n = e.call(t);
        n && n.catch && n.catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        const n = screen.orientation.lock("landscape");
        n && n.catch && n.catch(() => {});
      }
    } catch {}
  }

function sr() {
    ((Bm = !1),
      typeof _C.$s == "function" && _C.$s(),
      (_C.tl = new Map()),
      (_C.za = null),
      typeof _C.jr == "function" && _C.jr(),
      _C.Jt && typeof _C.af == "function" && _C.af());
    try {
      const t = document,
        e = t.fullscreenElement || t.webkitFullscreenElement || t.mozFullScreenElement || t.msFullscreenElement,
        n = t.exitFullscreen || t.webkitExitFullscreen || t.mozCancelFullScreen || t.msExitFullscreen;
      if (e && n) {
        const l = n.call(t);
        l && l.catch && l.catch(() => {});
      }
      screen.orientation && screen.orientation.unlock && screen.orientation.unlock();
    } catch {}
    Vp(_C.fu, _C.uu);
  }

function cr(t, e, n) {
    return t + (e - t) * n;
  }

function gS(t, e, n, l, o, i, c, s) {
    return { x: t + o * n, y: e + i * l, w: (c - o) * n, h: (s - i) * l };
  }

function N2(t) {
    const e = _C.ir;
    if (!e || !e.bh) return 1;
    const n = Math.max(0, Math.min(1, (t - e.by) / e.bh));
    return _C.cf + (1 - _C.cf) * n;
  }

function fr(t, e) {
    const n = _C.ir;
    if (!n) return t;
    const l = n.bx + n.bw / 2;
    return l + (t - l) * N2(e);
  }

function Kp(t, e) {
    const n = _C.ir;
    if (!n) return t;
    const l = N2(e);
    if (!l) return t;
    const o = n.bx + n.bw / 2;
    return o + (t - o) / l;
  }

function bi(t, e) {
    const n = e.map((l) => (l === "00" ? "00" : String(l)));
    return (
      n.sort((l, o) => {
        const i = l === "00" ? 0.5 : +l,
          c = o === "00" ? 0.5 : +o;
        return i - c;
      }),
      t + n.join("-")
    );
  }

function mS(t, e, n, l, o) {
    if (((_C.a.imageSmoothingEnabled = !1), (_C.cf || 1) >= 0.999)) {
      _C.a.drawImage(t, e, n, l, o);
      return;
    }
    const i = Math.max(28, Math.min(72, o | 0)),
      c = t.height / i,
      s = o / i;
    for (let f = 0; f < i; f++) {
      const u = n + f * s,
        d = N2(u + s * 0.5),
        h = l * d,
        y = e + (l - h) / 2;
      _C.a.drawImage(t, 0, f * c, t.width, c + 0.7, y, u, h, s + 0.6);
    }
  }

function W2(t, e, n, l, o) {
    o = o || 0;
    const i = 0.27;
    return [
      { x: t + n - o, y: e + o },
      { x: t + n - o, y: e + l - o },
      { x: t + n * i + o, y: e + l - o },
      { x: t + n * -0.07 + o, y: e + l / 2 },
      { x: t + n * i + o, y: e + o },
    ];
  }

function Up(t, e, n) {
    let l = !1;
    for (let o = 0, i = n.length - 1; o < n.length; i = o++) {
      const c = n[o],
        s = n[i];
      c.y > e != s.y > e && t < ((s.x - c.x) * (e - c.y)) / (s.y - c.y || 1e-9) + c.x && (l = !l);
    }
    return l;
  }

function bS(t, e) {
    if (!(!t || !t.length)) {
      ((_C.a.fillStyle = e), _C.a.beginPath(), _C.a.moveTo(_C.fr(t[0].x, t[0].y), t[0].y));
      for (let n = 1; n < t.length; n++) _C.a.lineTo(_C.fr(t[n].x, t[n].y), t[n].y);
      (_C.a.closePath(), _C.a.fill());
    }
  }

function _m(t, e, n, l, o, i) {
    i = i || {};
    const c = Math.max(0.8, n * Dm * 0.35),
      s = Math.max(0.8, l * Dm * 0.35);
    if (i.cut) {
      bS(_C.W2(t, e, n, l, Math.max(c, s)), o);
      return;
    }
    const f = t + c,
      u = e + s,
      d = t + n - c,
      h = e + l - s;
    ((_C.a.fillStyle = o),
      _C.a.beginPath(),
      _C.a.moveTo(_C.fr(f, u), u),
      _C.a.lineTo(_C.fr(d, u), u),
      _C.a.lineTo(_C.fr(d, h), h),
      _C.a.lineTo(_C.fr(f, h), h),
      _C.a.closePath(),
      _C.a.fill());
  }

function X0(t, e, n, l, o, i, c, s) {
    ((s = s || {}), c && _m(e, n, l, o, c, s));
    const f = s.cut ? e + (l * (0.27 + 1)) / 2 : e + l / 2,
      u = n + o / 2,
      d = _C.fr(f, u),
      h = u + (s.inside ? 0 : 3);
    if (s.diamond) {
      const g = Math.min(l, o) * 0.32,
        b = g * 0.72,
        m = s.diamond,
        k = N2(u);
      ((_C.a.fillStyle = m === "red" ? "rgb(180,24,26)" : "rgb(8,8,10)"),
        _C.a.beginPath(),
        _C.a.moveTo(d, u - b),
        _C.a.lineTo(d + g * k, u),
        _C.a.lineTo(d, u + b),
        _C.a.lineTo(d - g * k, u),
        _C.a.closePath(),
        _C.a.fill(),
        (_C.a.strokeStyle = m === "red" ? "rgb(255,90,80)" : "rgb(70,70,76)"),
        (_C.a.lineWidth = 0.8),
        _C.a.stroke());
    }
    if (i) {
      const g = s.sc || 1.5;
      _C.G(i, d, n + o / 2 - (s.diamond ? o * 0.28 : (5 * g) / 2), g, s.labCol || Lm, 1);
    }
    s.inside &&
      !(_C.P && _C.P.chips && _C.P.chips[t]) &&
      ((_C.a.fillStyle = "rgba(236,190,90,0.85)"), _C.a.fillRect(d - 1, u - 1, 2, 2));
    const y = _C.P && _C.P.chips && _C.P.chips[t];
    if (_C.Jt && _C.Jt.hover === t) {
      if ((_C.a.save(), (_C.a.strokeStyle = "rgb(255,230,120)"), (_C.a.lineWidth = 2), s.cut)) {
        const g = _C.W2(e, n, l, o, 0);
        (_C.a.beginPath(), g.forEach((b, m) => (m ? _C.a.lineTo(b.x, b.y) : _C.a.moveTo(b.x, b.y))), _C.a.closePath(), _C.a.stroke());
      } else _C.a.strokeRect(e + 1, n + 1, l - 2, o - 2);
      _C.a.restore();
    }
    if (y && !(_C.Jt && (_C.Jt.key === t || _C.Jt.origin === t))) {
      const g = s.inside ? 5 : Math.min(6, l * 0.22);
      ((_C.a.fillStyle = "rgb(200,40,40)"),
        _C.a.beginPath(),
        _C.a.arc(d, h, g, 0, 6.28),
        _C.a.fill(),
        _C.G(_C.vn(y), d, h - 4, 1.5, _C.We, 1));
    }
    const x = { key: t, x: e, y: n, w: l, h: o, lab: i, inside: !!s.inside, cx: f, cy: u };
    (s.cut && (x.poly = _C.W2(e, n, l, o, 0)), (_C.w.spots = _C.w.spots || []).push(x));
  }

function wS(t, e, n) {
    const l = t[0][0].w,
      o = t[0][0].h,
      i = Math.max(5.5, l * 0.22),
      c = Math.max(5.5, o * 0.22),
      s = (d, h, y, x, g) => X0(d, h - x / 2, y - g / 2, x, g, null, null, { inside: !0 });
    for (let d = 0; d < 12; d++)
      for (let h = 0; h < 3; h++) {
        const y = t[d][h];
        if (d < 11) {
          const x = t[d + 1][h];
          s(_C.bi("s:", [y.num, x.num]), (y.x + y.w + x.x) / 2, y.y + y.h / 2, i, c);
        }
        if (h < 2) {
          const x = t[d][h + 1];
          s(_C.bi("s:", [y.num, x.num]), y.x + y.w / 2, (y.y + y.h + x.y) / 2, i, c);
        }
        if (d < 11 && h < 2) {
          const x = t[d][h + 1],
            g = t[d + 1][h],
            b = t[d + 1][h + 1];
          s(_C.bi("c:", [y.num, x.num, g.num, b.num]), (y.x + y.w + g.x) / 2, (y.y + y.h + x.y) / 2, i, c);
        }
      }
    const f = t[0][2];
    for (let d = 0; d < 12; d++) {
      const h = t[d][2],
        y = [t[d][2].num, t[d][1].num, t[d][0].num];
      if ((s(_C.bi("st:", y), h.x + h.w / 2, h.y + h.h, i * 1.15, c), d < 11)) {
        const x = t[d + 1][2],
          g = y.concat([t[d + 1][2].num, t[d + 1][1].num, t[d + 1][0].num]);
        s(_C.bi("sx:", g), (h.x + h.w + x.x) / 2, h.y + h.h, i, c);
      }
    }
    const u = (e.y + e.h + n.y) / 2;
    (s(_C.bi("s:", [0, "00"]), e.x + e.w * 0.4, u, i * 1.2, c),
      s("bsk", (e.x + e.w + t[0][1].x) / 2, u, i * 1.2, c),
      s(_C.bi("s:", ["00", 3]), (e.x + e.w + t[0][0].x) / 2, t[0][0].y + t[0][0].h * 0.5, i, c),
      s(_C.bi("s:", ["00", 2]), (e.x + e.w + t[0][1].x) / 2, e.y + e.h - c * 0.6, i, c),
      s(_C.bi("s:", [0, 2]), (n.x + n.w + t[0][1].x) / 2, n.y + c * 0.6, i, c),
      s(_C.bi("s:", [0, 1]), (n.x + n.w + t[0][2].x) / 2, t[0][2].y + t[0][2].h * 0.5, i, c));
  }

function vS(t, e, n, l) {
    _C.ir = { bx: t, by: e, bw: n, bh: l };
    const o = _C.j.rou_table;
    (o ? mS(o, t, e, n, l) : ((_C.a.fillStyle = "rgb(16,90,40)"), _m(t, e, n, l, "rgb(16,90,40)")), (_C.w.spots = []));
    const i = uS,
      c = (g, b, m, k) => gS(t, e, n, l, g, b, m, k);
    let s = c(i.z00[0], i.z00[1], i.z00[2], i.z00[3]);
    X0("n:00", s.x, s.y, s.w, s.h, "00", sf, { cut: !0 });
    let f = c(i.z0[0], i.z0[1], i.z0[2], i.z0[3]);
    X0("n:0", f.x, f.y, f.w, f.h, "0", sf, { cut: !0 });
    const u = [];
    for (let g = 0; g < 12; g++) {
      const b = cr(i.gx0, i.gx1, g / 12),
        m = cr(i.gx0, i.gx1, (g + 1) / 12);
      u[g] = [];
      for (let k = 0; k < 3; k++) {
        const v = g * 3 + (3 - k),
          A = cr(i.gy0, i.gy1, k / 3),
          T = cr(i.gy0, i.gy1, (k + 1) / 3),
          C = _C.js(v),
          H = c(b, A, m, T);
        (X0("n:" + v, H.x, H.y, H.w, H.h, String(v), C === "red" ? Fm : Im),
          (u[g][k] = { num: v, x: H.x, y: H.y, w: H.w, h: H.h }));
      }
    }
    wS(u, s, f);
    for (let g = 0; g < 3; g++) {
      const b = cr(i.gy0, i.gy1, g / 3),
        m = cr(i.gy0, i.gy1, (g + 1) / 3),
        k = c(i.cx0, b, i.cx1, m);
      X0(g === 0 ? "c3" : g === 1 ? "c2" : "c1", k.x, k.y, k.w, k.h, "2:1", sf);
    }
    const d = ["d1", "d2", "d3"],
      h = ["1ST 12", "2ND 12", "3RD 12"];
    for (let g = 0; g < 3; g++) {
      const b = cr(i.gx0, i.gx1, g / 3),
        m = cr(i.gx0, i.gx1, (g + 1) / 3),
        k = c(b, i.dy0, m, i.dy1);
      X0(d[g], k.x, k.y, k.w, k.h, h[g], sf);
    }
    const y = ["lo", "even", "red", "black", "odd", "hi"],
      x = ["1-18", "EVEN", null, null, "ODD", "19-36"];
    for (let g = 0; g < 6; g++) {
      const b = cr(i.gx0, i.gx1, g / 6),
        m = cr(i.gx0, i.gx1, (g + 1) / 6),
        k = c(b, i.ey0, m, i.ey1),
        v = y[g] === "red" ? "red" : y[g] === "black" ? "black" : null;
      X0(y[g], k.x, k.y, k.w, k.h, x[g], sf, { diamond: v });
    }
  }

function ZT(t, e, n, l, o) {
    return { x: t + n * Math.cos(o), y: e + l * Math.sin(o) };
  }

function Ym(t, e, n) {
    if (!_C.P || !_C.P.spin) return null;
    const l = _C.P.spin,
      o = Math.min(1, l.t / _C.K0),
      i = l.dropT == null ? 0.82 : l.dropT,
      c = l.from + (l.to - l.from) * _C.V0(o),
      s = (l.pocket0 != null ? l.pocket0 : -Math.PI / 2 + ((l.idx + 0.5) * 6.283185307179586) / _C.Wn.length) + c,
      f = n * 0.9,
      u = n * 0.66;
    let d, h;
    if (o <= i) {
      const y = i ? o / i : 1,
        x = _C.V0(y);
      ((d = (l.ballFrom || 0) + (l.extra || 0) * x), (h = f));
    } else {
      const y = (o - i) / Math.max(1e-6, 1 - i),
        x = y * y * (3 - 2 * y);
      d = s;
      const g = Math.sin(2 * Math.PI * y) * (1 - y) * 0.1 * (f - u);
      h = f + (u - f) * x + g;
    }
    return { x: t + Math.cos(d) * h, y: e + Math.sin(d) * h, ang: d, rad: h, t: o, pocket: s };
  }

function kS(t, e, n, l) {
    const o = t + n / 2,
      i = e + l / 2,
      c = Math.min(n, l) / 2 - 2,
      s = (_C.P && _C.P.ang) || 0,
      f = _C.Wn.length,
      u = 6.283185307179586 / f;
    (_C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, 22, _C.S, _C.X - 22),
      _C.a.clip(),
      (_C.a.imageSmoothingEnabled = !1),
      (_C.a.fillStyle = "rgb(96,54,22)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, c, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(148,88,36)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, c * 0.975, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(72,40,16)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, c * 0.93, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(28,22,16)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, c * 0.915, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(18,14,12)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, c * 0.835, 0, 7),
      _C.a.fill());
    const d = c * 0.82,
      h = c * 0.52;
    for (let g = 0; g < f; g++) {
      const b = -Math.PI / 2 + g * u + s,
        m = b + u,
        k = _C.Wn[g],
        v = _C.js(k),
        A = _C.P && _C.P.phase === "result" && _C.P.spin && ((k === "00" && _C.P.spin.land === "00") || k === _C.P.spin.land);
      ((_C.a.fillStyle =
        v === "green"
          ? A
            ? "rgb(48,186,56)"
            : sf
          : v === "red"
            ? A
              ? "rgb(224,40,42)"
              : Fm
            : A
              ? "rgb(48,48,56)"
              : Im),
        _C.a.beginPath());
      const T = 5;
      for (let C = 0; C <= T; C++) {
        const H = b + ((m - b) * C) / T;
        (C ? _C.a.lineTo : _C.a.moveTo).call(_C.a, o + Math.cos(H) * d, i + Math.sin(H) * d);
      }
      for (let C = T; C >= 0; C--) {
        const H = b + ((m - b) * C) / T;
        _C.a.lineTo(o + Math.cos(H) * h, i + Math.sin(H) * h);
      }
      (_C.a.closePath(),
        _C.a.fill(),
        (_C.a.strokeStyle = A ? "rgb(255,230,120)" : "rgb(196,150,60)"),
        (_C.a.lineWidth = A ? 1.5 : 0.6),
        _C.a.stroke());
    }
    for (let g = 0; g < f; g++) {
      const b = -Math.PI / 2 + (g + 0.5) * u + s,
        m = _C.Wn[g],
        k = m === "00" ? "00" : String(m),
        v = d * 0.72 + h * 0.28,
        A = o + Math.cos(b) * v,
        T = i + Math.sin(b) * v,
        C = b - Math.PI / 2,
        H = _C.P && _C.P.phase === "result" && _C.P.spin && ((m === "00" && _C.P.spin.land === "00") || m === _C.P.spin.land);
      _C.bh(k, A, T, H ? 2 : 1.5, Lm, C, 1);
    }
    ((_C.a.fillStyle = "rgb(72,44,16)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.98, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(196,146,52)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.86, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(120,78,24)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.62, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(232,190,80)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.46, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(80,48,16)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.16, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(246,214,120)"),
      _C.a.beginPath(),
      _C.a.arc(o, i, h * 0.08, 0, 7),
      _C.a.fill());
    const y = i + c + 1;
    ((_C.a.fillStyle = "rgb(246,214,120)"),
      _C.a.beginPath(),
      _C.a.moveTo(o, i + c * 0.9),
      _C.a.lineTo(o - 7, y + 2),
      _C.a.lineTo(o + 7, y + 2),
      _C.a.closePath(),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(80,48,16)"),
      _C.a.fillRect(o - 3, y, 6, 7));
    const x = _C.P && (_C.P.phase === "spin" || _C.P.phase === "result") && _C.P.spin ? Ym(o, i, c) : null;
    (x &&
      ((_C.a.fillStyle = "rgb(16,16,18)"),
      _C.a.beginPath(),
      _C.a.arc(x.x + 0.6, x.y + 0.8, 5.2, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(230,230,236)"),
      _C.a.beginPath(),
      _C.a.arc(x.x, x.y, 5, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = "rgb(255,255,255)"),
      _C.a.beginPath(),
      _C.a.arc(x.x - 1.5, x.y - 1.8, 1.6, 0, 7),
      _C.a.fill()),
      (_C.w.rouWheel = {
        x: t,
        y: e,
        w: n,
        h: l,
        cx: o,
        cy: i,
        r: c,
        rx0: d,
        ry0: d,
        rx1: h,
        ry1: h,
        ang: s,
        flat: !0,
        ball: x && { x: +x.x.toFixed(2), y: +x.y.toFixed(2), t: +x.t.toFixed(3) },
      }),
      _C.a.restore());
  }

function SS() {
    const n = _C.X - 24 - 34,
      l = 8,
      o = 2752 / 1536;
    let i = _C.S - l * 2,
      c = i / o;
    return (c > n && ((c = n), (i = c * o)), { tx: (_C.S - i) / 2, ty: 24 + (n - c) / 2, tw: i, th: c, top: 24, bot: 34 });
  }

function MS() {
    const e = _C.P && _C.P.phase === "result" ? 78 : 40,
      n = Math.min(_C.S - 10, _C.X - 22 - e);
    return { wx: (_C.S - n) / 2, wy: 22 + Math.max(0, (_C.X - 22 - e - n) / 2), ww: n, wh: n, top: 22, bot: e };
  }

function Gm(t) {
    ((_C.a.fillStyle = "rgba(0,0,0,0.35)"), _C.a.fillRect(0, 0, _C.S, 22), _C.G("ROULETTE", t, 4, 2, _C.We, 1));
    const e = _C.mn ? "TEST BANK" : "YOUR WORTH",
      n = " " + _C.vn(Xr()),
      l = _C.wt(e, 1.5, "S") + _C.wt(n, 2, "T"),
      o = _C.S / 2 - l / 2;
    (_C.an(e, o, 9, 1.5, _C.tt, 1, "S"), _C.an(n, o + _C.wt(e, 1.5, "S"), 6, 2, _C.Bn, 1, "T"));
  }

function AS() {
    ((_C.a.fillStyle = "rgb(10,56,28)"), _C.a.fillRect(0, 0, _C.S, _C.X), Gm(70));
    const t = F2();
    _C.G("BET $" + t, _C.S - 70, 6, 1.5, _C.jn, 1);
    const e = SS();
    _C.w.rou = Object.assign({ view: "table", zoom: _C.Dt.z, panX: _C.Dt.x, panY: _C.Dt.y }, e);
    const n = e.tx + e.tw / 2,
      l = e.ty + e.th / 2;
    ((_C.Dt.cx = n),
      (_C.Dt.cy = l),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, 22, _C.S, _C.X - 56),
      _C.a.clip(),
      _C.a.translate(n, l),
      _C.a.scale(_C.Dt.z || 1, _C.Dt.z || 1),
      _C.a.translate(-n + (_C.Dt.x || 0), -l + (_C.Dt.y || 0)),
      vS(e.tx, e.ty, e.tw, e.th),
      _C.a.restore());
    const o = _C.P && _C.P.phase === "bet" && t > 0 && Xr() >= t;
    (_C.Ye(16, _C.X - 30, 130, 26, "SPIN", "spin", !!o),
      _C.Ye(154, _C.X - 30, 130, 26, "CLEAR", "clear", _C.P && _C.P.phase === "bet" && t > 0),
      _C.Ye(_C.S - 146, _C.X - 30, 130, 26, "BACK", "back", !0),
      (_C.Dt.z || 1) > 1.01 && _C.Ye(200, 2, 54, 18, "1X", "zoomReset", !0),
      rf());
  }

function TS() {
    ((_C.a.fillStyle = "rgb(10,56,28)"), _C.a.fillRect(0, 0, _C.S, _C.X), Gm(70));
    const t = MS();
    if (
      ((_C.w.rou = Object.assign({ view: "wheel" }, t)), kS(t.wx, t.wy, t.ww, t.wh), _C.P && _C.P.phase === "result" && _C.P.result)
    ) {
      const e = _C.P.result,
        n = _C.P.spin && (_C.P.spin.land === "00" ? "00" : String(_C.P.spin.land)),
        l = (_C.js(_C.P.spin && _C.P.spin.land) || "").toUpperCase(),
        o = e.pay > 0 ? "WIN " + _C.De + of(e.pay) : "NO WIN",
        i = [
          [n + " " + l, 2, _C.We],
          [o, 2, e.pay > 0 ? _C.i0 : _C.wl],
          [(_C.mn ? "TEST BANK " : "YOUR WORTH ") + _C.vn(Xr()), 1.5, _C.Bn],
        ],
        c = Math.min(_C.S - 16, 260),
        s = 64,
        f = (_C.S - c) / 2,
        u = _C.X - s - 6;
      ((_C.a.fillStyle = "rgba(0,0,0,0.6)"),
        _C.a.fillRect(f + 2, u + 3, c, s),
        (_C.a.fillStyle = "rgba(16,18,24,0.95)"),
        _C.a.fillRect(f, u, c, s),
        (_C.a.fillStyle = "rgb(236,190,90)"),
        _C.a.fillRect(f, u, c, 2),
        _C.a.fillRect(f, u + s - 2, c, 2),
        _C.a.fillRect(f, u, 2, s),
        _C.a.fillRect(f + c - 2, u, 2, s),
        i.forEach((d, h) => _C.G(d[0], _C.S / 2, u + 6 + h * 18, d[1], d[2], 1)),
        (_C.w.rouResult = { x: f, y: u, w: c, h: s, pocket: n, col: l, pay: e.pay, worth: Xr() }));
    } else rf();
    _C.Ye(8, _C.X - 30, 90, 24, "BACK", "back", !0);
  }

function RS() {
    (_C.G("ROULETTE", _C.S / 2, 36, 2.5, _C.We, 1), L2(64));
    const t = _C.S / 2 - 110,
      e = 150,
      n = 220,
      l = 180;
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(t + 3, e + 4, n, l),
      (_C.a.fillStyle = "rgba(16,18,24,0.95)"),
      _C.a.fillRect(t, e, n, l),
      (_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(t, e, n, 2),
      _C.a.fillRect(t, e + l - 2, n, 2),
      _C.a.fillRect(t, e, 2, l),
      _C.a.fillRect(t + n - 2, e, 2, l));
    const o = performance.now() / 400,
      i = _C.S / 2,
      c = e + 58;
    (_C.a.save(),
      _C.a.translate(i, c),
      _C.a.rotate(0.35 + Math.sin(o) * 0.12),
      (_C.a.fillStyle = "rgb(200,208,216)"),
      _C.a.fillRect(-16, -28, 32, 56),
      (_C.a.fillStyle = "rgb(20,24,32)"),
      _C.a.fillRect(-13, -24, 26, 44),
      (_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(-4, 23, 8, 3),
      _C.a.restore(),
      _C.G("ROTATE YOUR PHONE", _C.S / 2, e + 100, 2, _C.jn, 1),
      _C.G("FOR THE TABLE", _C.S / 2, e + 124, 1.5, _C.he, 1),
      _C.Ye(_C.S / 2 - 70, 420, 140, 32, "BACK", "back", !0),
      (_C.w.rouPrompt = { x: t, y: e, w: n, h: l }),
      (_C.w.rou = { view: "prompt" }),
      rf());
  }

function F1() {
    if (
      (typeof I2 == "function" && I2(), _C.P && _C.P.phase === "result" && vm(), _C.U0(), _C.rr() ? TS() : _C.ja() ? AS() : RS(), _C.Jt)
    ) {
      const t = _C.Jt.x,
        e = _C.Jt.y - 6;
      ((_C.a.fillStyle = "rgba(0,0,0,0.45)"),
        _C.a.beginPath(),
        _C.a.arc(t + 1.2, e + 2, 11, 0, 6.28),
        _C.a.fill(),
        (_C.a.fillStyle = "rgb(200,40,40)"),
        _C.a.beginPath(),
        _C.a.arc(t, e, 10, 0, 6.28),
        _C.a.fill(),
        (_C.a.strokeStyle = "rgb(255,230,140)"),
        (_C.a.lineWidth = 1.6),
        _C.a.stroke(),
        _C.G(_C.vn(_C.Jt.amt), t, e - 6, 2, _C.We, 1));
    }
  }

function ES(t, e) {
    let n = 0;
    for (const l of t) n = Math.max(n, _C.wt(l, e, "S"));
    return n;
  }

function I1(t, e, n, l, o) {
    l = Math.min(l || 2, 1.5);
    const i = 4,
      c = 3,
      s = 8 * l,
      f = ES(n, l) + i * 2,
      u = n.length * s - l + c * 2;
    ((t = Math.max(2, Math.min(t, _C.S - 2 - f))),
      (_C.a.fillStyle = "rgba(0,0,0,0.82)"),
      _C.a.fillRect(t + 1, e + 2, f, u),
      (_C.a.fillStyle = "rgba(8,10,16,0.94)"),
      _C.a.fillRect(t, e, f, u),
      (_C.a.fillStyle = "rgba(236,190,90,0.7)"),
      _C.a.fillRect(t, e, f, 1),
      _C.a.fillRect(t, e + u - 1, f, 1),
      _C.a.fillRect(t, e, 1, u),
      _C.a.fillRect(t + f - 1, e, 1, u),
      n.forEach((h, y) => _C.an(h, t + i, e + c + y * s, l, o || _C.tt, 1, "S")));
    const d = { x: t, y: e, w: f, h: u, lines: n, cx: t + f / 2, cy: e + u / 2 };
    return ((_C.w.howLabs = _C.w.howLabs || []).push(d), d);
  }

function _2(t, e, n, l, o) {
    o = o || _C.tt;
    const i = n,
      c =
        Math.abs(l - e) < 2
          ? [
              [t, e],
              [n, l],
            ]
          : [
              [t, e],
              [i, e],
              [n, l],
            ];
    ((_C.a.strokeStyle = o), (_C.a.lineWidth = 1.5), (_C.a.lineJoin = "miter"), _C.a.beginPath(), _C.a.moveTo(c[0][0], c[0][1]));
    for (let u = 1; u < c.length; u++) _C.a.lineTo(c[u][0], c[u][1]);
    _C.a.stroke();
    const s = Math.atan2(l - c[c.length - 2][1], n - c[c.length - 2][0]),
      f = 6;
    (_C.a.beginPath(),
      _C.a.moveTo(n, l),
      _C.a.lineTo(n - Math.cos(s - 0.5) * f, l - Math.sin(s - 0.5) * f),
      _C.a.lineTo(n - Math.cos(s + 0.5) * f, l - Math.sin(s + 0.5) * f),
      _C.a.closePath(),
      (_C.a.fillStyle = o),
      _C.a.fill());
  }

function Y2(t, e, n, l, o) {
    let i = t.x + t.w / 2,
      c = t.y + t.h / 2;
    (e === "r"
      ? ((i = t.x + t.w), (c = t.cy))
      : e === "l"
        ? ((i = t.x), (c = t.cy))
        : e === "t"
          ? ((i = t.cx), (c = t.y))
          : e === "b" && ((i = t.cx), (c = t.y + t.h)),
      _2(i, c, n, l, o));
  }

function PS() {
    _C.G("HOW TO PLAY", _C.S / 2, 10, 2.5, _C.We, 1);
    const t = _C.Rt(0),
      e = "/" + _C.Rt(50) + " DEBT",
      n = 2,
      l = _C.wt(t, n),
      o = _C.wt(e, n),
      i = l + o,
      c = Math.max(48, Math.min(_C.S / 2 - i / 2, _C.S - 48 - i));
    ((_C.a.fillStyle = "rgba(5,6,10,0.78)"),
      _C.a.fillRect(c - 6, 30, i + 12, 15),
      (_C.a.fillStyle = "rgba(236,190,90,0.6)"),
      _C.a.fillRect(c - 6, 30, i + 12, 1),
      _C.a.fillRect(c - 6, 44.5, i + 12, 1),
      _C.G(t, c + l / 2, 32, n, "rgb(90,220,130)", 1),
      _C.G(e, c + l + o / 2, 32, n, _C.Pc, 1),
      (_C.w.howDebt = { x: c - 6, y: 30, w: i + 12, h: 16, cx: c + i / 2, cy: 38, lab: _C.Rt(0) + "/" + _C.Rt(50) + " DEBT" }));
    const s = 146,
      f = 76,
      u = 118,
      d = 384;
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(s + 3, f + 4, u, d),
      (_C.a.fillStyle = "rgb(16,20,26)"),
      _C.a.fillRect(s, f, u, d),
      (_C.a.fillStyle = "rgb(196,140,48)"),
      _C.a.fillRect(s, f, u, 2),
      _C.a.fillRect(s, f + d - 2, u, 2),
      _C.a.fillRect(s, f, 2, d),
      _C.a.fillRect(s + u - 2, f, 2, d),
      _C.po &&
        _C.po.width &&
        (_C.a.save(),
        _C.a.beginPath(),
        _C.a.rect(s + 2, f + 2, u - 4, d - 4),
        _C.a.clip(),
        _C.a.drawImage(_C.po, s * 2, f * 2, u * 2, d * 2, s, f, u, d),
        _C.a.restore()));
    const h = 0.68,
      y = s + u * 0.58,
      x = f + 86,
      g = _C.j.hand_held,
      b = 70.25 * h,
      m = 105.25 * h;
    g &&
      ((_C.a.imageSmoothingEnabled = !1),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(s + 2, f + 2, u - 4, d - 4),
      _C.a.clip(),
      _C.a.drawImage(g, y - b, x - m, (g.width / 2) * h, (g.height / 2) * h),
      _C.a.restore());
    const k = y - 16,
      v = x - 8;
    ((_C.w.howHand = {
      x: k,
      y: v,
      cx: k,
      cy: v,
      sprX: y - b,
      sprY: x - m,
      sprW: g ? (g.width / 2) * h : 0,
      sprH: g ? (g.height / 2) * h : 0,
    }),
      (_C.w.howBall = { x: y, y: x, cx: y, cy: x }));
    const A = f + 210,
      T = s + 10,
      C = u - 20,
      H = 12;
    (_C.j.pane0
      ? ((_C.a.imageSmoothingEnabled = !1), _C.a.drawImage(_C.j.pane0, 0, 0, _C.j.pane0.width, _C.j.pane0.height, T, A, C, H))
      : ((_C.a.fillStyle = "rgba(180,220,230,0.55)"),
        _C.a.fillRect(T, A, C, H),
        (_C.a.fillStyle = "rgba(255,255,255,0.5)"),
        _C.a.fillRect(T, A, C, 2)),
      (_C.a.fillStyle = "rgba(5,6,10,0.72)"),
      _C.a.fillRect(T + C - 18, A + 1, 16, 9),
      _C.G("1", T + C - 10, A + 2, 1.5, _C.We, 1),
      (_C.w.howPane = { x: T, y: A, w: C, h: H, cx: T + 20, cy: A + H / 2 }));
    const I = s + u * 0.55,
      D = f + d - 70,
      W = 62.5 * 0.9,
      z = 53.5 * 0.9;
    (_C.j.mug_back && _C.a.drawImage(_C.j.mug_back, I - W / 2, D, W, z),
      _C.j.mug_front && _C.a.drawImage(_C.j.mug_front, I - W / 2, D, W, z),
      (_C.w.howCup = { x: I, y: D + z * 0.4, cx: I, cy: D + z * 0.35 }),
      (_C.w.howLabs = []));
    const q = I1(6, 84, ["MOVE THIS"], 2);
    ((_C.w.howMoveTip = { x: k + 6, y: v - 14 }), Y2(q, "r", k + 6, v - 14));
    const it = I1(6, 154, ["TAP TO DROP THIS", "OR DOUBLE TAP", "ANYWHERE"], 2);
    Y2(it, "r", y - 8, x);
    const rt = I1(6, 268, ["BREAK THIS", "WITH THE BALL"], 2);
    Y2(rt, "r", _C.w.howPane.cx, _C.w.howPane.cy);
    const pt = I1(6, 400, ["DROP INTO THIS"], 2);
    Y2(pt, "r", _C.w.howCup.cx - 20, _C.w.howCup.cy);
    const st = I1(186, 50, ["AND PAY THIS"], 2),
      Mt = I + W / 2 + 2,
      _t = Math.min(_C.S - 8, Math.max(st.cx, s + u + 8));
    (_2(Mt, _C.w.howCup.cy, _t, _C.w.howCup.cy),
      _2(_t, _C.w.howCup.cy, _t, _C.w.howDebt.cy),
      _2(_t, _C.w.howDebt.cy, _C.w.howDebt.x + _C.w.howDebt.w, _C.w.howDebt.cy),
      _C.Ye(_C.S / 2 - 70, 472, 140, 28, "BACK", "back", !0));
  }

_C.ff = "main";

function L1(t) {
    ((_C.ff = t || "main"),
      _C.Wl("iris", "howto", { focus: _C.ff === "title" ? { x: _C.S / 2 - 75, y: 470, w: 150, h: 28 } : _C.xr("howto") }),
      (_C.dt += 2),
      _C.U("clink", 0.8),
      (_C.R.menu = _C.R.menu || []).push(_C.ff + ">howto"));
  }

function Vm() {
    const t = _C.ff || "main";
    (_C.gl(t), (_C.dt += 2), _C.U("tink", 0.5), (_C.R.menu = _C.R.menu || []).push("howto>" + t));
  }

function tR(t, e) {
    _C.G(t, _C.S / 2, 16, 2.5, _C.We, 1);
    const n = { x: 18, y: 46, w: _C.S - 36, h: _C.X - 110 };
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(n.x + 2, n.y + 3, n.w, n.h),
      (_C.a.fillStyle = "rgba(16,18,24,0.92)"),
      _C.a.fillRect(n.x, n.y, n.w, n.h),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(n.x + 2, n.y + 2, n.w - 4, 28),
      _C.a.clip());
    const l = 7;
    for (let i = -28; i < n.w + 28; i += l * 2)
      ((_C.a.fillStyle = "rgba(232,196,40,0.55)"),
        _C.a.beginPath(),
        _C.a.moveTo(n.x + i, n.y),
        _C.a.lineTo(n.x + i + l, n.y),
        _C.a.lineTo(n.x + i + l - 28, n.y + 28),
        _C.a.lineTo(n.x + i - 28, n.y + 28),
        _C.a.closePath(),
        _C.a.fill());
    (_C.a.restore(), _C.G("UNDER CONSTRUCTION", _C.S / 2, n.y + 8, 1.5, "rgb(255,220,100)", 1));
    let o = n.y + 42;
    for (const i of e) (_C.G(i, _C.S / 2, o, 1.5, "rgb(210,216,220)", 1), (o += 18));
    ((_C.w.placeLines = e.slice()), _C.n2());
  }

function eR() {}

function Js(t, e, n, l, o) {
    const i = _C.nl(t, e, n, l, l);
    ((_C.a.fillStyle = "rgba(0,0,0,0.6)"),
      _C.a.fillRect(e + 1, n + 2, l, l),
      (_C.a.fillStyle = i ? "rgba(52,40,18,0.97)" : "rgba(12,10,8,0.93)"),
      _C.a.fillRect(e, n, l, l),
      (_C.a.fillStyle = i ? "rgb(255,226,140)" : "rgb(236,190,90)"),
      _C.a.fillRect(e, n, l, 1),
      _C.a.fillRect(e, n + l - 1, l, 1),
      _C.a.fillRect(e, n, 1, l),
      _C.a.fillRect(e + l - 1, n, 1, l));
    const c = Math.round(l * 0.3),
      s = l - 2 * c;
    _C.a.fillStyle = i ? "#C9F6FF" : _C.tt;
    for (let u = 0; u < s; u++)
      (_C.a.fillRect(e + c + u, n + c + u, 1.5, 1.5), _C.a.fillRect(e + c + s - 1 - u, n + c + u, 1.5, 1.5));
    const f = { x: e, y: n, w: l, h: l, lab: "X" };
    return ((_C.w[t] = f), o && ((_C.w.back = f), (_C.w.playBack = f)), f);
  }

_C.Qs = null;

function nR(t) {
    _C.Qs = { txt: t, t: performance.now() };
  }

function OS(t, e) {
    _C.j[t] ? _C.a.drawImage(_C.j[t], 0, 0, _C.S, _C.X) : ((_C.a.fillStyle = "rgb(20,14,10)"), _C.a.fillRect(0, 0, _C.S, _C.X));
    const n = { x: 66, y: 444, w: 156, h: 54 },
      l = _C.nl("shopSign", n.x, n.y, n.w, n.h);
    _C.w.sign = { x: n.x, y: n.y, w: n.w, h: n.h, lab: "SIGN" };
    const o = 0.5 + 0.5 * Math.sin(performance.now() * 0.004);
    if (
      (_C.a.save(),
      (_C.a.globalCompositeOperation = "lighter"),
      (_C.a.fillStyle = `rgba(255,224,150,${l ? 0.2 : (0.04 + 0.06 * o).toFixed(3)})`),
      _C.a.fillRect(n.x, n.y, n.w, n.h),
      _C.a.restore(),
      _C.Qs && performance.now() - _C.Qs.t < 2400)
    ) {
      const i = Math.min(1, (2400 - (performance.now() - _C.Qs.t)) / 300);
      _C.J0("toast", Math.round((_C.S - 150) / 2), e || 410, 150, 24, [[_C.Qs.txt, "rgb(255,226,140)", [2, 1.5], "T"]], !0);
    }
    _C.Js("xClose", _C.S - 30, 6, 24, !0);
  }

_C.uf = null;

function Km() {
    if (!_C.uf) return;
    const t = performance.now() - _C.uf;
    if (t > 2600) {
      _C.uf = null;
      return;
    }
    const e = t > 2200 ? 1 - (t - 2200) / 400 : 1,
      n = 170,
      l = 36,
      o = _C.S / 2 - n / 2,
      i = _C.X / 2 - l / 2;
    ((_C.a.fillStyle = `rgba(10,14,22,${(0.92 * e).toFixed(3)})`),
      _C.a.fillRect(o, i, n, l),
      (_C.a.strokeStyle = `rgba(127,227,255,${e.toFixed(3)})`),
      (_C.a.lineWidth = 1.5),
      _C.a.strokeRect(o + 0.5, i + 0.5, n - 1, l - 1),
      _C.G("COMING SOON", _C.S / 2, i + 12, 2.5, _C.tt, e),
      (_C.w.shopSoon = { x: o, y: i, w: n, h: l }));
  }

function G2() {
    {
      const t = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" };
      _C.w.back = _C.w.playBack = t;
      const e = _C.nl("back", t.x, t.y, t.w, t.h);
      ((_C.a.fillStyle = "rgba(6,10,22,0.82)"),
        _C.a.fillRect(10, 8, 44, 24),
        (_C.a.strokeStyle = e ? "rgba(127,227,255,0.95)" : "rgba(127,227,255,0.55)"),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(10.5, 8.5, 43, 23),
        _C.G("BACK", 32, 16, 1.5, _C.tt, 1, "T"));
    }
    ((_C.w.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }), _C.Js("pcClose", _C.S - 24, 8, 22, !1));
  }

function CS() {
    ((_C.a.fillStyle = "rgb(20,14,10)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_pet && _C.a.drawImage(_C.j.home_pet, 0, 0, _C.S, _C.X),
      (_C.w.sign = { x: 40, y: 438, w: 210, h: 58, lab: "GOT EGGS!" }),
      G2(),
      Km());
  }

function oR() {
    ((_C.a.fillStyle = "rgb(20,14,10)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_furn && _C.a.drawImage(_C.j.home_furn, 0, 0, _C.S, _C.X),
      (_C.w.sign = { x: 40, y: 438, w: 208, h: 58, lab: "CHECK DEALS!" }),
      G2(),
      Km());
  }

function lR() {
    ((_C.a.fillStyle = "rgb(20,14,10)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_cardshop && _C.a.drawImage(_C.j.home_cardshop, 0, 0, _C.S, _C.X),
      (_C.w.sign = { x: 30, y: 440, w: 222, h: 64, lab: "GOT CARDS!" }),
      G2());
  }

_C.D1 = !1;
_C.V2 = null;

const Um = { x: 31, y: 248 },
    Xp = {
      rou: [17, 548, 700, 696],
      slot: [17, 706, 700, 848],
      plk: [17, 859, 700, 1e3],
      bj: [18, 1011, 341, 1194],
      sc: [352, 1011, 700, 1194],
      bal: [566, 30, 681, 64],
      jp: [
        [30, 434, 226, 524],
        [263, 434, 455, 524],
        [492, 434, 687, 524],
      ],
    };

function zp(t) {
    return ((t = Math.round(t)), t >= 1e3 ? (t % 1e3 ? (t / 1e3).toFixed(1) : String(t / 1e3)) + "K" : String(t));
  }

function FS() {
    const t = _C.j.rowSite;
    ((_C.w.webBtns = []),
      (_C.w.rowSite = []),
      (_C._n.row = _C.at(_C._n.row || 0, 0, _C.$a())),
      (_C.a.fillStyle = "#2a0d10"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.a.clip());
    const e = _C.Te - _C._n.row;
    if (t && (t.naturalWidth || t.width)) {
      const i = _C.a.imageSmoothingEnabled;
      ((_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(t, 0, e, _C.S, _C.ns), (_C.a.imageSmoothingEnabled = i));
    }
    const n = (i) => ({ x: i[0] * _C.ve, y: e + i[1] * _C.ve, w: (i[2] - i[0]) * _C.ve, h: (i[3] - i[1]) * _C.ve });
    {
      const i = n(Xp.bal),
        c = _C.vn(_C.ht),
        s = _C.Tn(c, i.w - 6, 1.3, "S");
      (_C.G(c, i.x + i.w / 2, i.y + (i.h - 5 * s) / 2, s, _C.Bn, 1, "S"), (_C.w.rowBal = { txt: c, ...i, s }));
    }
    const l = [
      ["SLOTS JACKPOT", _C.De + zp(_C.Xs.hand * _C.Us[_C.Us.length - 1])],
      ["MIN BET", _C.De + zp(_C.Us[0])],
      ["MAX BET", _C.De + zp(_C.Us[_C.Us.length - 1])],
    ];
    ((_C.w.rowJp = []),
      Xp.jp.forEach((i, c) => {
        const s = n(i),
          f = l[c][0],
          u = l[c][1],
          d = _C.Tn(f, s.w - 8, 1, "S"),
          h = _C.Tn(u, s.w - 8, 1.8, "S"),
          y = 5 * d + 5 + 5 * h,
          x = s.y + (s.h - y) / 2;
        (_C.G(f, s.x + s.w / 2, x, d, "#6b3a1c", 1, "S"),
          _C.G(u, s.x + s.w / 2, x + 5 * d + 5, h, "#7a1e14", 1, "S"),
          _C.w.rowJp.push({ c: f, v: u, s1: d, s2: h, ...s }));
      }));
    for (const [i, c, s] of [
      ["rou", "roulette", "ROULETTE"],
      ["slot", "slot", "SLOTS"],
      ["plk", "plinko", "PLINKO"],
      ["bj", "soonbj", "BLACKJACK"],
      ["sc", "soonsc", "SCRATCH CARDS"],
    ]) {
      const f = n(Xp[i]);
      _C.w.rowSite.push({ ...f, act: c, lab: s });
    }
    const o = _C.$a();
    if (o > 0) {
      const i = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        c = _C.Te + ((_C.X - _C.Te - i) * _C._n.row) / o;
      ((_C.a.fillStyle = "rgba(255,255,255,0.35)"), _C.a.fillRect(_C.S - 3, c, 2, i));
    }
    (_C.a.restore(),
      (_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge("packs", "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    {
      const i = _C.Tn("GAMBLERS ROW", 168, 1.2, "S");
      _C.G("GAMBLERS ROW", 144, 10, i, _C.tt, 1, "S");
    }
    (_C.Ge("packs", "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 276, 14),
      (_C.a.strokeStyle = "#e8b04a"),
      _C.a.strokeRect(6.5, 27.5, 275, 13),
      _C.an("www.gamblersrow.bet", 11, 30, 1, _C.tt, 0.8, "S"),
      _C.wf());
  }

function IS(t) {
    const e = (o) => o && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h,
      n = (_C.w.webBtns || []).find(e);
    if (n && (n.act === "back" || n.act === "close")) {
      _C.Yl = null;
      const o = _C.Le || "pcstores";
      ((_C.Le = null), _C.gl(o), _C.Xn(), (_C.R.menu = _C.R.menu || []).push("rowsite>" + o));
      return;
    }
    if (t.y < _C.Te) return;
    const l = (_C.w.rowSite || []).find(e);
    if (l) {
      if (((_C.R.menu = _C.R.menu || []).push("rowsite:" + l.act), l.act === "soonbj" || l.act === "soonsc")) {
        ((_C.Yl = { txt: l.lab + " - COMING SOON", t: performance.now() }), _C.Xn());
        return;
      }
      ((_C.D1 = "rowsite"), (_C.Yl = null), l.act === "roulette" ? _C.lf() : l.act === "slot" ? _C.Sp() : _C.nf(), _C.Xn());
    }
  }

function LS() {
    return {
      st: () => ({
        smp: _C.Ac,
        ac: _C.ut && _C.ut.state,
        mus: {
          lv: _C.Ht.lv,
          buf: !!_C.Ht.buf,
          src: !!_C.Ht.src,
          err: _C.Ht.err,
          ms: _C.Ht.renderMs,
          dur: _C.Ht.buf && _C.Ht.buf.duration,
          gain: _C.Ht.gain && _C.Ht.gain.gain.value,
          off: _C.Ht.off,
          pending: _C.Ht.pending,
        },
        set: { music: _C.Ot.music, mute: _C.Ot.musicMute },
        menu: _C.L,
        modal: _C.K && _C.K.kind,
        modalUI: (_C.pl || []).map((t) => ({ act: t.act, lab: t.label || t.lab, x: t.x, y: t.y, w: t.w, h: t.h })),
        mbox: _C.vo,
        VH: _C.X,
        W: _C.S,
        fx: !!_C.ee,
        sky: { ph: _C.Ji, want: _C.Fl(), tr: _C.kt ? { q: !!_C.kt.quiet, fp: _C.kt.fp, tp: _C.kt.tp } : null },
        webMsg: _C.Yl && _C.Yl.txt,
        rowScroll: _C._n.row,
        rowMax: _C.$a(),
        rowSite: _C.w.rowSite,
        rowJp: _C.w.rowJp,
        rowBal: _C.w.rowBal,
        webBtns: _C.w.webBtns,
        storeRows: _C.w.storeRows,
        pc: _C.w.pc,
        power: _C.so,
        snd: (_C.R.v120snd || []).slice(-5),
        meows: (_C.R.v119j || []).slice(-3),
        saved: localStorage.getItem(_C.th),
      }),
      initAudio: () => _C.le(),
      skipSky: () => _C.P0(!0),
      askRestart: () => _C.nr(),
      setMusic: (t) => {
        ((_C.Ot.music = t), _C.Gi());
      },
      go: (t) => {
        ((_C.K = null), (_C.ee = null), t === "pcstores" && (_C.Le = "pc"), (_C.L = t), _C.ft());
      },
      home: () => {
        ((_C.K = null), (_C.ee = null), _C.gl("main"));
      },
      pay: () => (
        (_C.Q = Math.max(_C.Q, _C.co() + 5)),
        { ok: _C.er(), lv: _C.lt + 1, name: _C.B && _C.B.name, boss: !!(_C.B && _C.B.boss), vault: !!(_C.B && _C.B.vault), check: _C.Ke + 1 }
      ),
      rel: () => {
        const t = _C.Wt[_C.Wt.length - 1];
        return t ? { x: t.position.x, y: t.position.y, vx: t.velocity.x, a: t.angle } : null;
      },
      main: () => {
        ((_C.K = null), (_C.ee = null), (_C.L = "main"), _C.ft());
      },
      leaveRow: () => _C.P2(),
      camTop: () => {
        _C.vt = 0;
      },
      meows: () => {
        _C.Sf = 0;
        const t = _C.nc("tap");
        _C.Sf = 0;
        const e = _C.nc("throw", 0.9);
        _C.Sf = 0;
        const n = _C.nc("idle", 0, 0.1);
        return [t, e, n, (_C.R.v119j || []).slice(-3)];
      },
    };
  }

function DS() {
    ((_C.a.fillStyle = "rgb(20,14,10)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_casino && _C.a.drawImage(_C.j.home_casino, 0, 0, _C.S, _C.X));
    const t = Um.x,
      e = Um.y,
      n = 0.5 + 0.5 * Math.sin(performance.now() * _C.tx + t * 0.13),
      l = 3.4,
      o = 0.4 + 0.58 * n,
      i = 0.14 + 0.26 * n;
    (_C.a.save(), (_C.a.globalCompositeOperation = "lighter"));
    const c = _C.a.createRadialGradient(t, e, 0.5, t, e, l * 1.3);
    (c.addColorStop(0, `rgba(255,226,140,${o.toFixed(3)})`),
      c.addColorStop(0.35, `rgba(255,190,90,${i.toFixed(3)})`),
      c.addColorStop(1, "rgba(255,170,60,0)"),
      (_C.a.fillStyle = c),
      _C.a.beginPath(),
      _C.a.arc(t, e, l * 1.3, 0, 6.2832),
      _C.a.fill(),
      _C.a.restore(),
      (_C.a.fillStyle = "rgba(255,246,206,0.95)"),
      _C.a.beginPath(),
      _C.a.arc(t, e, l * 0.55, 0, 6.2832),
      _C.a.fill(),
      (_C.w.casinoRou = { x: t - 22, y: e - 22, w: 44, h: 44, lab: "ROULETTE" }),
      G2());
  }

_C.Xm = [
    { id: "couch", name: "COUCH", price: 25 },
    { id: "shelf", name: "SHELF", price: 40 },
    { id: "lamp", name: "LAMP", price: 15 },
    { id: "rug", name: "RUG", price: 20 },
  ];

function HS() {
    return (
      (_C.K = { kind: "furnshop", f: _C.O, warn: null, opened: performance.now() }),
      _C.le(),
      (_C.dt += 1),
      _C.U("tink", 0.6),
      (_C.R.menu = _C.R.menu || []).push("furn:shop"),
      typeof _C.ft == "function" && _C.L ? _C.ft() : typeof _C.qa == "function" && _C.qa(),
      _C.K
    );
  }

function BS() {
    if (((_C.K = null), (_C.io = null), typeof _C.sc == "function"))
      try {
        _C.$ && _C.$.open && _C.sc();
      } catch {}
    return (
      (_C.L = "furn"),
      typeof _C.ft == "function" ? _C.ft() : typeof _C.zt == "function" && _C.zt(),
      { menu: _C.L, sign: _C.w.sign, back: _C.w.back }
    );
  }

function NS() {
    return (
      (_C.K = null),
      (_C.io = null),
      (_C.L = "pet"),
      typeof _C.ft == "function" ? _C.ft() : typeof _C.zt == "function" && _C.zt(),
      { menu: _C.L, sign: _C.w.sign, back: _C.w.back }
    );
  }

_C.z0 = 100;
const WS = 25;
_C._S = "2026-12-06";
const YS = 4;
_C.H1 = 10;
_C.GS = "2026-12-02";

function jp(t) {
    return ((t = t | 0), t - Math.floor(t * 0.1));
  }

const zm = _C.Oe + "v95.rent";

_C.$r = null;
let ao = { rentPaid: [], elecPaid: [] };

try {
    const t = JSON.parse(localStorage.getItem(zm) || "null");
    t &&
      typeof t == "object" &&
      ((ao.rentPaid = Array.isArray(t.rentPaid) ? t.rentPaid : []),
      (ao.elecPaid = Array.isArray(t.elecPaid) ? t.elecPaid : []));
  } catch {}

function K2() {
    try {
      localStorage.setItem(zm, JSON.stringify(ao));
    } catch {}
  }

const $p = _C.Oe + "v99.moveIn",
    Jp = _C.Oe + "v99.shade",
    Qp = _C.Oe + "v99.pay",
    VS = 80,
    KS = 16,
    US = 6,
    XS = 20;

let ur = null;
let df = !1;
_C.Pe = { week: null, days: [], wins: 0, quests: 0, paid: {} };

try {
    const t = localStorage.getItem($p);
    t && (ur = t);
  } catch {}

try {
    df = localStorage.getItem(Jp) === "1";
  } catch {}

try {
    const t = JSON.parse(localStorage.getItem(Qp) || "null");
    t &&
      typeof t == "object" &&
      ((_C.Pe.week = t.week || null),
      (_C.Pe.days = Array.isArray(t.days) ? t.days.slice() : []),
      (_C.Pe.wins = t.wins | 0),
      (_C.Pe.quests = t.quests | 0),
      (_C.Pe.paid = t.paid && typeof t.paid == "object" ? t.paid : {}));
  } catch {}

function jm() {
    try {
      ur && localStorage.setItem($p, ur);
    } catch {}
  }

function zS() {
    try {
      localStorage.setItem(Jp, df ? "1" : "0");
    } catch {}
  }

function B1() {
    try {
      localStorage.setItem(Qp, JSON.stringify(_C.Pe));
    } catch {}
  }

function qs() {
    return (ur || ((ur = _C.we(_C.xo())), jm()), ur);
  }

function jS(t) {
    return ((ur = _C.we(t ? (typeof t == "string" ? _C.e0(t) : t) : _C.xo())), jm(), ur);
  }

function wi() {
    return _C.e0(_C.qs());
  }

function Zs() {
    return !!df;
  }

function $m(t) {
    return ((df = !!t), zS(), df);
  }

function Jm(t) {
    t = t instanceof Date ? t : _C.e0(t);
    const e = U2(t, 0),
      n = _C.dr(t, 1);
    return n > e ? 0 : Math.round((e - n) / 864e5) + 1;
  }

function Qm(t) {
    return Math.ceil((_C.z0 * _C.Jm(t)) / 7);
  }

function hf() {
    return U2(_C.wi(), 0);
  }

function pf(t) {
    return t === _C.we(hf()) ? _C.Qm(_C.wi()) : _C.z0;
  }

function qm() {
    const t = _C.wi(),
      e = [];
    let n = t;
    for (let l = 0; l < 60 && e.length < 2; l++, n = _C.dr(n, 1)) ki(n) && e.push(_C.we(n));
    return e;
  }

function yf(t) {
    return _C.qm().indexOf(t) >= 0;
  }

function $S() {
    _C.qs();
    const t = _C.xo(),
      e = ao.rentPaid || [],
      n = ao.elecPaid || [];
    for (let l = hf(); l < t; l = _C.dr(l, 7)) {
      const o = _C.we(l);
      _C.pf(o) > 0 && e.indexOf(o) < 0 && e.push(o);
    }
    for (let l = _C.wi(); l < t; l = _C.dr(l, 1)) {
      const o = _C.we(l);
      ki(l) && !_C.yf(o) && n.indexOf(o) < 0 && n.push(o);
    }
    return (
      (ao.rentPaid = e),
      (ao.elecPaid = n),
      K2(),
      typeof _C.Fo == "function" && _C.Fo(),
      { rentPaid: e.slice(), elecPaid: n.slice(), power: _C.so }
    );
  }

function Zm(t) {
    return U2(t instanceof Date ? t : _C.e0(t), 0);
  }

function tb(t) {
    const e = (t.days || []).length,
      n = t.wins | 0,
      l = t.quests | 0,
      o = e > 0 ? VS : 0,
      i = KS * e,
      c = US * n,
      s = XS * l;
    return { days: e, wins: n, quests: l, base: o, day: i, win: c, quest: s, total: o + i + c + s };
  }

function t0() {
    _C.qs();
    const t = _C.xo(),
      e = _C.we(Zm(t));
    if (!_C.Pe.week) return ((_C.Pe.week = e), _C.B1(), _C.vi());
    if (_C.Pe.week !== e) {
      const n = _C.Pe.week;
      if (!(_C.Pe.paid && _C.Pe.paid[n] != null)) {
        const l = tb(_C.Pe).total;
        ((_C.ht += l), typeof _C.Ee == "function" && _C.Ee(), (_C.Pe.paid = _C.Pe.paid || {}), (_C.Pe.paid[n] = l));
      }
      ((_C.Pe.week = e), (_C.Pe.days = []), (_C.Pe.wins = 0), (_C.Pe.quests = 0), _C.B1());
    }
    return _C.vi();
  }

function vi() {
    _C.qs();
    const t = _C.xo(),
      e = Zm(t),
      n = _C.we(e),
      l = _C.dr(e, -6);
    _C.Pe.week || (_C.Pe.week = n);
    const o = tb(_C.Pe),
      i = _C.Pe.paid && _C.Pe.paid[n] != null ? _C.Pe.paid[n] : null,
      c = t.getDay() === 0,
      s = c ? 0 : Math.round((e - t) / 864e5);
    return {
      week: n,
      mon: _C.we(l),
      sun: n,
      moveIn: ur,
      days: _C.Pe.days.slice(),
      wins: _C.Pe.wins | 0,
      quests: _C.Pe.quests | 0,
      base: o.base,
      dayPay: o.day,
      winPay: o.win,
      questPay: o.quest,
      total: o.total,
      paid: i != null,
      paidAmt: i,
      sunday: c,
      daysLeft: s,
      canCollect: c && i == null,
    };
  }

function eb() {
    _C.t0();
    const t = _C.vi();
    if (!t.canCollect) return { ok: !1, why: t.paid ? "paid" : "not-sunday", amt: t.paidAmt, stub: t };
    const e = t.total;
    return (
      (_C.ht += e),
      typeof _C.Ee == "function" && _C.Ee(),
      (_C.Pe.paid = _C.Pe.paid || {}),
      (_C.Pe.paid[t.week] = e),
      _C.B1(),
      { ok: !0, amt: e, stub: _C.vi() }
    );
  }

function Jr(t) {
    if ((typeof _C.tg == "function" && _C.tg()) || (typeof _C.$ < "u" && _C.$ && _C.$.open)) return _C.vi();
    _C.t0();
    const e = _C.we(_C.xo());
    return ((_C.Pe.days || []).indexOf(e) < 0 && _C.Pe.days.push(e), t && (_C.Pe.wins = (_C.Pe.wins || 0) + 1), _C.B1(), _C.vi());
  }

function xo() {
    const t = _C.$r ? new Date(_C.$r.getTime()) : typeof _C.gf == "function" ? _C.gf() : new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }

function JS(t) {
    if (!t) return ((_C.$r = null), typeof _C.Fo == "function" && _C.Fo(), _C.xo());
    const e = typeof t == "string" ? t.split("-") : null;
    return (
      (_C.$r = e
        ? new Date(+e[0], +e[1] - 1, +e[2])
        : t instanceof Date
          ? new Date(t.getFullYear(), t.getMonth(), t.getDate())
          : null),
      typeof _C.Fo == "function" && _C.Fo(),
      _C.xo()
    );
  }

function we(t) {
    const e = t.getFullYear(),
      n = t.getMonth() + 1,
      l = t.getDate();
    return e + "-" + (n < 10 ? "0" : "") + n + "-" + (l < 10 ? "0" : "") + l;
  }

function e0(t) {
    const e = String(t).split("-");
    return new Date(+e[0], +e[1] - 1, +e[2]);
  }

function dr(t, e) {
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + e);
  }

function U2(t, e) {
    let n = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    for (; n.getDay() !== e;) n = _C.dr(n, 1);
    return n;
  }

function N1() {
    const t = _C.xo(),
      e = hf(),
      n = new Set(ao.rentPaid || []),
      l = [];
    for (let y = e; y < t; y = _C.dr(y, 7)) {
      const x = _C.we(y);
      _C.pf(x) > 0 && !n.has(x) && l.push(y);
    }
    let o = U2(t, 0);
    o < e && (o = e);
    const i = n.has(_C.we(o)),
      c = t < o,
      s = _C.we(t) === _C.we(o);
    let f = 0,
      u = 0;
    l.length === 1 ? (f = 2 * _C.z0) : l.length >= 2 && ((f = Math.min(l.length, YS) * _C.z0), (u = WS));
    let d = 0,
      h = null;
    if (!i && o >= e) {
      const y = _C.pf(_C.we(o));
      y <= 0 || (c ? ((d = _C.jp(y)), (h = "early")) : s && ((d = y), (h = "due")));
    }
    return {
      missed: l,
      upcoming: o,
      upPaid: i,
      early: c,
      dueToday: s,
      arrears: f,
      lateFee: u,
      current: d,
      currentKind: h,
      total: f + u + d,
      paid: n,
    };
  }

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
      n = new Set(ao.elecPaid || []),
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

function Fo() {
    const t = _C.xf();
    return ((_C.so = _C.j0 == null ? !t.overdue : !!_C.j0), t);
  }

function X2(t) {
    t || (t = _C.we(_C.xo()));
    const e = _C.e0(t),
      n = _C.xo(),
      l = new Set(ao.rentPaid || []),
      o = new Set(ao.elecPaid || []),
      i = [];
    if (e.getDay() === 0 && e >= hf()) {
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
    return (_C.Fo(), (_C.K = { kind: "bills", f: _C.O, warn: null, iso: t || _C.we(_C.xo()) }), _C.le(), (_C.dt += 1), _C.U("tink", 0.6), _C.K);
  }

function nb() {
    return _C.qp(_C.we(_C.xo()));
  }

function z2(t, e) {
    const n = _C.X2(e),
      l = (n.items || []).find((c) => c.kind === t);
    if (!l || l.paid) return !1;
    if (_C.ht < l.price) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= l.price), _C.Ee());
    const o = t === "rent" ? "rentPaid" : "elecPaid",
      i = new Set(ao[o] || []);
    return (
      i.add(n.iso),
      (ao[o] = [...i]),
      K2(),
      t === "elec" && _C.Fo(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.le(),
      (_C.dt += 2),
      _C.L === "pcbills" ? _C.U("coin", 0.15) : _C.U("coin"),
      !0
    );
  }

function Zp(t) {
    if (t || (_C.K && _C.K.kind === "bills" && _C.K.iso)) return _C.z2("rent", t || _C.K.iso);
    const e = _C.N1();
    if (!e.total) return !1;
    if (_C.ht < e.total) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= e.total), _C.Ee());
    const n = new Set(ao.rentPaid || []);
    for (const l of e.missed) n.add(_C.we(l));
    return (
      e.current && n.add(_C.we(e.upcoming)),
      (ao.rentPaid = [...n]),
      K2(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.le(),
      (_C.dt += 2),
      _C.U("coin"),
      !0
    );
  }

function ty(t) {
    if (t || (_C.K && _C.K.kind === "bills" && _C.K.iso)) return _C.z2("elec", t || _C.K.iso);
    const e = _C.xf();
    if (!e.owe) return !1;
    if (_C.ht < e.owe) return (_C.K && _C.K.kind === "bills" && (_C.K.warn = "NOT ENOUGH WORTH"), !1);
    ((_C.ht -= e.owe), _C.Ee());
    const n = new Set(ao.elecPaid || []);
    for (const l of e.missed) n.add(_C.we(l));
    return (
      e.dueToday && n.add(_C.we(e.upcoming)),
      (ao.elecPaid = [...n]),
      K2(),
      _C.Fo(),
      _C.K && _C.K.kind === "bills" && (_C.K.warn = "PAID"),
      _C.le(),
      (_C.dt += 2),
      _C.U("coin"),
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
      (_C.lt = 0),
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
      typeof _C.Ee == "function" && _C.Ee(),
      (_C.Ke = 0),
      (_C.Vn = 0),
      (_C.Pn = _C.Pl),
      typeof _C.vc == "function" && _C.vc());
    try {
      localStorage.removeItem(_C.m0);
    } catch {}
    ((ao = { rentPaid: [], elecPaid: [] }),
      (_C.so = !0),
      (_C.$r = null),
      (Qr = null),
      (_C.j0 = null),
      (ur = null),
      (df = !1),
      (_C.Pe = { week: null, days: [], wins: 0, quests: 0, paid: {} }));
    try {
      (localStorage.removeItem($p), localStorage.removeItem(Jp), localStorage.removeItem(Qp));
    } catch {}
    (Object.assign(_C.Ot, { sound: !0, vol: 0.8, shake: !0, vib: !0 }),
      typeof _C.Gi == "function" && _C.Gi(),
      (_C.Q = _C.Mu),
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
        _C.Fo(),
        { reloaded: !1, packBank: _C.ht, checkLevel: _C.Ke, redoLeft: _C.Pn, power: _C.so, lsNs: _C.Oe, level: _C.lt + 1 })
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
    (_C.a.save(), _C.a.translate(t, e), _C.a.rotate(o), (_C.a.fillStyle = _C._1));
    function c(f, u, d, h) {
      for (let x = 0; x <= 8; x++) {
        const g = x / 8,
          b = f + (d - f) * g,
          m = u + (h - u) * g;
        _C.a.fillRect(b - 0.7, m - 0.7, 1.5, 1.5);
      }
    }
    const s = () => (Y1((l * 1e3) | 0, 1, 1, Math.random() ? 0 : 1) - 0.5) * 1.2;
    (c(-i + (Y1(1, 1, 1, l * 9) - 0.5), -i * 0.9, i, -i * 0.1 + (Y1(2, 2, 2, l * 3) - 0.5) * 1.4),
      c(i * 0.95, -i, -i, i * 0.9 + (Y1(3, 3, 3, l * 5) - 0.5) * 1.2),
      _C.a.restore());
  }

function sb(t, e, n, l, o) {
    ((e = e || _C.e0(t)), (n = n || _C.xo()), (l = l || new Set(ao.rentPaid || [])), (o = o || new Set(ao.elecPaid || [])));
    const i = e < n,
      c = "rgb(80,110,70)";
    return e.getDay() === 0 && typeof hf == "function" && e >= hf() && _C.pf(t) > 0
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
    _C.Fo();
    const d = new Set(ao.rentPaid || []),
      h = new Set(ao.elecPaid || []);
    _C.G(lb[n] + " " + e, _C.S / 2, 216, 1.5, ey, 1);
    for (let v = 0; v < 7; v++) {
      const A = (_C.hr[v] + _C.hr[v + 1]) / 2;
      _C.G(_C.j2[v], A, 226.5, 1, ey, 1);
    }
    _C.w.calCells = [];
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
      (_C.G(String(v), z, I + 3, 1.5, ey, 1),
        st
          ? ZS(z, q + 1, Math.min(D, W), Y1(e, n + 1, v, 0))
          : pt &&
            (_C.a.save(),
            (_C.a.strokeStyle = qS),
            (_C.a.lineWidth = 1.2),
            _C.a.beginPath(),
            _C.a.arc(z, q + 1, Math.min(D, W) * 0.36, 0, 6.2832),
            _C.a.stroke(),
            _C.a.restore()));
      const se = _C.sb(rt, it, t, d, h);
      (se.mark && _C.G(se.mark, z, I + W - 14, 1.5, se.colr, 1, "S", D - 2),
        _C.w.calCells.push({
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
      (_C.w.payBill = { x: g, y: b, w: m, h: k, lab: x }),
      (_C.w.calPage = { x: _C.hr[0], y: 210, w: _C.hr[7] - _C.hr[0], h: 230 }));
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
    return typeof _C.gf == "function" ? _C.gf() : Qr ? new Date(Qr.getTime()) : new Date();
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

function gf() {
    if (Qr) return new Date(Qr.getTime());
    let t = K1() + (Si || 0);
    return (_C.el && t < _C.el && (t = _C.el), t > _C.el && ((_C.el = t), _C.V1()), new Date(t));
  }

function td() {
    const t = _C.gf();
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

async function ay() {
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

typeof _C.ay == "function" && _C.ay();

function pr(t) {
    t = t || _C.Q2();
    const e = t.getHours() + t.getMinutes() / 60 + t.getSeconds() / 3600;
    return e >= _C.cb && e < _C.fb;
  }

function n8(t) {
    return ((_C.j0 = t == null ? null : !!t), typeof _C.Fo == "function" && _C.Fo(), _C.so);
  }

function f8() {
    (_C.t0(), (_C.a.fillStyle = "rgb(8,10,18)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    for (let l = 24; l < _C.X; l += 4) ((_C.a.fillStyle = "rgba(255,255,255,0.015)"), _C.a.fillRect(0, l, _C.S, 1));
    _C.G("PAYCHECK", _C.S / 2, 28, 3, _C.tt, 1);
    const t = _C.vi();
    _C.G((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), _C.S / 2, 48, 1.3, _C.tt, 1);
    const e = [
      ["BASE PAY", t.base],
      ["DAYS PLAYED " + t.days.length, t.dayPay],
      ["LEVELS WON " + t.wins, t.winPay],
      ["QUESTS " + t.quests, t.questPay],
    ];
    let n = 84;
    (e.forEach(([l, o]) => {
      ((_C.a.fillStyle = "rgba(255,255,255,0.05)"),
        _C.a.fillRect(18, n - 14, 252, 28),
        _C.G(l, 90, n, 1.5, _C.tt, 1),
        _C.G(String(o) + " " + _C.De, 232, n, 1.6, _C.Bn, 1),
        (n += 36));
    }),
      (_C.a.fillStyle = "rgba(127,227,255,0.18)"),
      _C.a.fillRect(18, n - 14, 252, 32),
      _C.G("THIS WEEK", 90, n + 2, 1.7, _C.tt, 1),
      _C.G(String(t.total) + " " + _C.De, 232, n + 2, 2, _C.Bn, 1),
      (n += 52),
      t.paid
        ? _C.G("PAID " + t.paidAmt + " " + _C.De, _C.S / 2, n, 1.7, _C.Bn, 1)
        : t.canCollect
          ? (_C.G("PAYDAY TODAY", _C.S / 2, n, 1.7, _C.tt, 1),
            (_C.w.collect = { x: 74, y: n + 16, w: 140, h: 32, lab: "COLLECT" }),
            (_C.a.fillStyle = "rgb(22,28,44)"),
            _C.a.fillRect(74, n + 16, 140, 32),
            (_C.a.strokeStyle = _C.tt),
            _C.a.strokeRect(74, n + 16, 140, 32),
            _C.G("COLLECT", _C.S / 2, n + 32, 1.6, _C.tt, 1))
          : _C.G("NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"), _C.S / 2, n, 1.5, _C.tt, 1),
      (_C.w.back = _C.w.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      (_C.w.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !0),
      _C.G("YOUR WORTH  " + _C.vn(_C.ht) + " " + _C.De, _C.S / 2, 500, 1.4, _C.Bn, 1));
  }

function u8() {
    (_C.j.home_cal ? _C.a.drawImage(_C.j.home_cal, 0, 0, _C.S, _C.X) : ((_C.a.fillStyle = "rgb(20,14,10)"), _C.a.fillRect(0, 0, _C.S, _C.X)),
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
    (_C.le(), (_C.dt += 1), _C.Cr(t, 0.9) || _C.U(e || "tink", 0.5));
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
    const e = _C.a.getTransform(),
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
      ((_C.a.fillStyle = "rgba(4,5,9," + (0.88 * c).toFixed(3) + ")"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      (_C.a.fillStyle = "rgba(0,0,0," + (0.45 * c).toFixed(3) + ")"),
      _C.a.fillRect(y + 3, x + 5, g, b),
      (_C.a.imageSmoothingEnabled = !0),
      (_C.a.imageSmoothingQuality = "high"),
      _C.a.drawImage(o0, y, x, g, b),
      _C.a.restore(),
      i >= 1)
    ) {
      const m = "TAP ANYWHERE TO CLOSE",
        k = _C.Tn(m, _C.S - 40, 1.2, "S");
      _C.G(m, _C.S / 2, Math.min(_C.X - 18, h + u + 12), k, _C.tt, 0.85, "S");
    }
    _C.w.zoom = { k: n0.k, x: d, y: h, w: f, h: u, u: i };
  }

function ry(t) {
    const e = _C.Oo.length;
    ((_C.In.tgt = _C.at(Math.round(_C.In.tgt) + t, 0, e - 1)), (_C.In.drag = 0), (_C.dt += 1), _C.U("tink", 0.35));
  }

function m8(t, e, n, l, o, i, c, s) {
    const f = yb(i),
      u = n * 0.07,
      d = n - 2 * u;
    (_C.a.save(),
      (_C.a.globalAlpha = s),
      _C.a.translate(t, e),
      _C.a.rotate(o),
      (_C.a.fillStyle = "rgba(0,0,0,0.45)"),
      _C.a.fillRect(-n / 2 + 3, -l / 2 + 5, n, l),
      (_C.a.fillStyle = "rgb(236,229,212)"),
      _C.a.fillRect(-n / 2, -l / 2, n, l),
      (_C.a.fillStyle = "rgba(255,255,255,0.35)"),
      _C.a.fillRect(-n / 2, -l / 2, n, 1),
      (_C.a.fillStyle = "rgba(120,100,80,0.25)"),
      _C.a.fillRect(-n / 2, l / 2 - 1, n, 1));
    const h = -n / 2 + u,
      y = -l / 2 + u;
    if (((_C.a.fillStyle = "rgb(134,136,138)"), _C.a.fillRect(h, y, d, d), f)) {
      (_C.a.save(), _C.a.beginPath(), _C.a.rect(h, y, d, d), _C.a.clip());
      const T = Math.min(d / (f.width / 2), d / (f.height / 2)) * 0.95,
        C = (f.width / 2) * T,
        H = (f.height / 2) * T;
      ((_C.a.imageSmoothingEnabled = !1), _C.a.drawImage(f, h + d / 2 - C / 2, y + d - H - d * 0.16, C, H), _C.a.restore());
    }
    ((_C.a.fillStyle = "rgba(0,0,0,0.12)"), _C.a.fillRect(h, y, d, 1));
    const x = y + d + (l / 2 - (y + d)) / 2;
    (_C.a.restore(), _C.a.save(), (_C.a.globalAlpha = s), _C.a.translate(t, e), _C.a.rotate(o));
    const g = Math.min(n * 0.12, 13),
      b = '"Cork Patrick"';
    _C.a.font = g.toFixed(2) + "px " + b;
    let m = i.name + " HAND",
      k = _C.a.measureText(m).width,
      v = n - 2 * u - 4,
      A = g;
    (k > v && ((A = (g * v) / k), (_C.a.font = A.toFixed(2) + "px " + b)),
      (_C.a.textAlign = "center"),
      (_C.a.textBaseline = "alphabetic"),
      (_C.a.fillStyle = "#1e110a"),
      _C.a.fillText(m, 0, x + A * 0.33),
      c &&
        ((_C.a.font = (A * 0.62).toFixed(2) + "px " + b),
        (_C.a.fillStyle = "#8a2a1e"),
        _C.a.fillText("CURRENT", 0, x + A * 0.33 + A * 0.8)),
      (_C.a.fillStyle = "rgb(196,46,40)"),
      _C.a.beginPath(),
      _C.a.arc(0, -l / 2 + 3, 3.2, 0, Math.PI * 2),
      _C.a.fill(),
      (_C.a.fillStyle = "rgba(255,255,255,0.5)"),
      _C.a.fillRect(-1.2, -l / 2 + 1.6, 1, 1),
      _C.a.restore());
  }

function b8() {
    const t = performance.now(),
      e = Math.min(100, t - (_C.In.t || t));
    _C.In.t = t;
    const n = _C.Oo.length;
    ((_C.In.pos += (_C.In.tgt - _C.In.pos) * (1 - Math.exp(-e / 90))),
      Math.abs(_C.In.tgt - _C.In.pos) < 0.002 && (_C.In.pos = _C.In.tgt),
      (_C.a.fillStyle = "rgba(4,5,9,0.86)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const l = "CHOOSE YOUR HAND",
      o = _C.Tn(l, _C.S - 40, 2, "T");
    _C.G(l, _C.S / 2, _C.X / 2 - 150, o, _C.tt, 1);
    const i = Math.min(150, _C.S * 0.5),
      c = i * 1.22,
      s = i * 1.08,
      f = _C.X / 2 - 8,
      u = (_C.In.drag || 0) / s,
      d = _C.In.pos - u;
    _C.w.pick = [];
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
      (m8(H, f, I, D, W, _C.Oo[v], _C.Oo[v].id === _C.xl, z),
        _C.w.pick.push({ x: H - I / 2, y: f - D / 2, w: I, h: D, id: _C.Oo[v].id, i: v, center: T < 0.5 }));
    }
    _C.w.pick.reverse();
    const y = f + c / 2 + 16,
      x = "TAP A PHOTO OR SWIPE",
      g = _C.Tn(x, _C.S - 40, 1.2, "S");
    _C.G(x, _C.S / 2, y, g, _C.tt, 0.8, "S");
    for (const v of [-1, 1]) {
      if (!(v < 0 ? _C.In.tgt > 0 : _C.In.tgt < n - 1)) continue;
      const T = v < 0 ? 12 : _C.S - 12;
      _C.a.fillStyle = "rgba(127,227,255,0.8)";
      for (let C = 0; C < 5; C++) {
        const H = 1 + C;
        (_C.a.fillRect(T - (v < 0 ? H * 0.6 : 0) + (v < 0 ? 0 : -C * 0.6), f - 4 + C - 0.5, 1.2, 1),
          _C.a.fillRect(T + (v < 0 ? C * 0.6 : -C * 0.6), f + 4 - C, 1.2, 1));
      }
    }
    ((_C.w.pickL = { x: 0, y: f - 40, w: 22, h: 80 }), (_C.w.pickR = { x: _C.S - 22, y: f - 40, w: 22, h: 80 }));
    const b = 110,
      m = _C.S / 2 - b / 2,
      k = Math.min(_C.X - 40, y + 18);
    ((_C.a.fillStyle = "rgb(22,28,44)"),
      _C.a.fillRect(m, k, b, 28),
      (_C.a.strokeStyle = _C.tt),
      (_C.a.lineWidth = 1),
      _C.a.strokeRect(m + 0.5, k + 0.5, b - 1, 27),
      _C.G("CLOSE", _C.S / 2, k + 9, 2, _C.tt, 1),
      (_C.w.pickDone = { x: m, y: k, w: b, h: 28 }),
      (_C.w.carousel = { pos: +_C.In.pos.toFixed(3), tgt: _C.In.tgt, n }));
  }

function yb(t) {
    return (t && t.ramp ? (_C.H0[t.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held;
  }

function w8() {
    const t = Math.max(_C.Ke | 0, _C.lt | 0) >= 1 || _C.Vn > 0,
      e = (_C.hn || []).length;
    return [
      ["BEAT LEVEL 1", t],
      ["COLLECT A CARD", e > 0],
      ["BEAT A BOSS", _C.Vn > 0],
      ["SAVE 100 WORTH", _C.ht >= 100],
    ];
  }

function v8() {
    const t = (_C.kc() ? _C.lt : _C.Ke) + 1,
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
    ((t = gb(t)), _C.a.save(), _C.a.translate(l, o), _C.a.rotate((i * Math.PI) / 180));
    const h = (x) => (d[2] || "") + x.toFixed(2) + 'px "' + d[0] + '"';
    _C.a.font = h(n);
    const y = _C.a.measureText(t).width;
    (f && y > f && ((n *= f / y), (_C.a.font = h(n))),
      (_C.a.textAlign = u || "center"),
      (_C.a.textBaseline = "alphabetic"),
      (_C.a.globalAlpha = s),
      (_C.a.fillStyle = c),
      (_C.a.globalCompositeOperation = "multiply"),
      _C.a.fillText(t, 0, (d[1] * n) / 2),
      _C.a.restore(),
      (_C.w.corkTx = _C.w.corkTx || []).push({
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
    ((_C.a.fillStyle = "#1a120c"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_profile && _C.a.drawImage(_C.j.home_profile, 0, 0, _C.S, _C.X));
    const t = d8,
      e = _C.Oo.find((n) => n.id === _C.xl) || _C.Oo[0];
    _C.w.corkTx = [];
    {
      const n = Math.ceil(_C.wt("PROFILE", 2)) + 18;
      ((_C.a.fillStyle = "rgba(14,9,6,0.80)"),
        _C.a.fillRect(_C.S / 2 - n / 2, 11, n, 20),
        (_C.a.strokeStyle = "rgba(127,227,255,0.40)"),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(_C.S / 2 - n / 2 + 0.5, 11.5, n - 1, 19));
    }
    _C.G("PROFILE", _C.S / 2, 16, 2, _C.tt, 1);
    {
      const n = t.photo,
        l = yb(e),
        o = _C.X / 512;
      if (
        (_C.a.save(),
        _C.a.beginPath(),
        _C.a.moveTo(41, 67 * o),
        _C.a.lineTo(113.2, 63 * o),
        _C.a.lineTo(117.6, 135.2 * o),
        _C.a.lineTo(45.4, 139.2 * o),
        _C.a.closePath(),
        _C.a.clip(),
        l)
      ) {
        const i = Math.min(n.w / (l.width / 2), n.h / (l.height / 2)) * 0.95,
          c = (l.width / 2) * i,
          s = (l.height / 2) * i;
        _C.a.drawImage(l, n.x + n.w / 2 - c / 2, n.y + n.h - s - n.h * 0.16, c, s);
      }
      (_C.a.restore(),
        Nl(e.name + " HAND", "PH", 8.15, 79.9, 147.4, -3, "#1e110a", 0.92, 70),
        Nl("TAP TO CHANGE", "PH", 6.19, 79.9, 154.4, -2.5, "#3a2b1f", 0.88, 66));
    }
    {
      const n = t.card,
        l = "RANK " + _C.Vn,
        o = _C.wc(),
        i = "CHECKPOINT: LEVEL " + (_C.Ke + 1);
      {
        const c = "#24130a";
        (Nl("REPORT CARD", "SE", 6.9, 201.9, 87, 2.3, c, 0.8, 62),
          Nl(l, "SE", 7.6, 201.9, 95.5, 1.9, c, 0.8, 62),
          Nl(o, "SE", 7.8, 201.8, 103.6, 0.7, c, 0.8, 62),
          Nl("BOSS LEVELS BEATEN " + _C.Vn, "SE", 5.3, 152.5, 112.6, 2.2, c, 0.8, 44, "left"),
          Nl("CHECKPOINT LV " + (_C.Ke + 1), "SE", 6.5, 179, 124.3, 2.2, c, 0.8, 58, "left"),
          Nl("WORTH " + gb(_C.vn(_C.ht)), "SE", 6.4, 179, 131.1, 2.4, c, 0.8, 58, "left"));
      }
      ((_C.w.rank = { txt: l, n: _C.Vn }),
        (_C.w.title = { txt: o }),
        (_C.w.check = { txt: i, level: _C.Ke + 1 }),
        (_C.w.worth = { packBank: _C.ht, amt: " " + _C.vn(_C.ht) }));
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
        (_C.w.goals = n.slice()));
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
            ((_C.a.strokeStyle = S8),
              (_C.a.lineWidth = 1.6),
              _C.a.beginPath(),
              _C.a.moveTo(83, u + 2),
              _C.a.lineTo(86, u + 6),
              _C.a.lineTo(92, u - 2),
              _C.a.stroke());
          }
        }),
        (_C.w.tasks = n.map(([c, s]) => ({ txt: c, done: !!s }))));
    }
    if (
      (_C.G("PERKS", _C.S / 2, 374, 1.5, _C.tt, 1),
      (_C.w.badges = h8.map(
        ([n, l], o) => (_C.G(String(o + 1), n, l - 3, 1.5, _C.tt, 0.9), { x: n - 15, y: l - 15, w: 30, h: 30, i: o }),
      )),
      (_C.w.photo = { ...t.photoHit }),
      (_C.w.avatar = { skin: _C.xl, name: e.name }),
      (_C.w.perks = { n: 6, locked: !0 }),
      (_C.w.back = _C.w.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      _C.G("BACK", 32, 16, 1.5, _C.tt, 1, "T"),
      (_C.w.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !1),
      n0 && !_C.qr ? g8() : (_C.w.zoom = null),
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
        ((_C.a.fillStyle = `rgba(10,14,22,${(0.92 * l).toFixed(3)})`),
          _C.a.fillRect(c, s, o, i),
          (_C.a.strokeStyle = `rgba(127,227,255,${l.toFixed(3)})`),
          _C.a.strokeRect(c + 0.5, s + 0.5, o - 1, i - 1),
          _C.G(_C.Mi.txt, _C.S / 2, s + 11, 1.5, _C.tt, l),
          (_C.w.tip = { txt: _C.Mi.txt, x: c, y: s, w: o, h: i }));
      }
    }
  }

function T8(t, e) {
    if (n0) return (x8(), !0);
    if (_C.qr) {
      if (e(_C.w.pickDone, 0)) return ((_C.qr = !1), _C.U("tink", 0.5), !0);
      if (e(_C.w.pickL, 0) && _C.In.tgt > 0) return (_C.ry(-1), !0);
      if (e(_C.w.pickR, 0) && _C.In.tgt < _C.Oo.length - 1) return (_C.ry(1), !0);
      for (const n of _C.w.pick || [])
        if (e(n, 0))
          return (
            _C.B0(n.id),
            nd("cardPlace", "coin"),
            (_C.R.menu = _C.R.menu || []).push("profile>hand:" + n.id),
            (_C.qr = !1),
            xb("HAND: " + ((_C.Oo.find((l) => l.id === n.id) || {}).name || "")),
            !0
          );
      return !0;
    }
    if (e(_C.w.back, 0) || e(_C.w.pcClose, 0)) {
      _C.Mi = null;
      const n = _C.Le || "main";
      return (
        (_C.Le = null),
        _C.gl(n),
        (_C.en = "btn"),
        _C.U("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("profile>" + n),
        !0
      );
    }
    if (e(_C.w.photo, 0)) {
      ((_C.qr = !0), (_C.Mi = null));
      {
        const n = Math.max(
          0,
          _C.Oo.findIndex((l) => l.id === _C.xl),
        );
        ((_C.In.pos = _C.In.tgt = n), (_C.In.drag = 0), (_C.In.t = 0));
      }
      return (nd("cardPick"), (_C.R.menu = _C.R.menu || []).push("profile>pick"), !0);
    }
    for (const n of _C.w.badges || [])
      if (e(n, 2)) return (xb(p8[n.i] + ": LOCKED - PERKS COMING SOON"), (_C.dt += 1), _C.U("tink", 0.5), !0);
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
    const t = _C.w || {},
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

function gl(t, e) {
    ((e = e || {}), _C.Wl("iris", t || "main", Object.assign({ dir: "out", focus: _C.bb(), focusIn: sy }, e)));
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
    if ((_C.a.setTransform(1, 0, 0, 1, 0, 0), t < f)) {
      const y = Math.min(1, t / f),
        x = i(y),
        b = (Math.hypot(Math.max(d.x, c - d.x), Math.max(d.y, s - d.y)) + 40) * (1 - x),
        m = Math.max(30, b * 0.55 || 40);
      l ? _C.a.drawImage(l, 0, 0) : ((_C.a.fillStyle = "#000"), _C.a.fillRect(0, 0, c, s));
      const k = _C.a.createRadialGradient(d.x, d.y, Math.max(0, b - m), d.x, d.y, b + m * 0.4);
      (k.addColorStop(0, "rgba(0,0,0,0)"),
        k.addColorStop(1, "rgba(0,0,0,1)"),
        (_C.a.fillStyle = k),
        _C.a.fillRect(0, 0, c, s),
        (_C.a.fillStyle = `rgba(0,0,0,${x.toFixed(3)})`),
        _C.a.fillRect(0, 0, c, s));
    } else if (t < u) {
      const y = (t - f) / (u - f),
        x = i(y);
      if (x < 0.01) ((_C.a.fillStyle = "#000"), _C.a.fillRect(0, 0, c, s));
      else {
        const g = Math.hypot(Math.max(h.x, c - h.x), Math.max(h.y, s - h.y)) + 40,
          b = g * x,
          m = Math.max(40, g * 0.35),
          k = _C.a.createRadialGradient(h.x, h.y, Math.max(0, b - m), h.x, h.y, b + m * 0.3);
        (k.addColorStop(0, "rgba(0,0,0,0)"),
          k.addColorStop(1, "rgba(0,0,0,1)"),
          _C.a.save(),
          (_C.a.globalAlpha = 1 - x),
          (_C.a.fillStyle = k),
          _C.a.fillRect(0, 0, c, s),
          _C.a.restore());
      }
    }
    o && typeof _C.ol < "u" && t >= _C.ol.flick && L8(t - _C.ol.flick);
  }

function Wl(t, e, n) {
    if (((n = n || {}), _C.Ae)) return;
    if (window.REAL_APT && e === "window") {
      e = "main";
      n = {};
    }
    window.REAL_APT && _C.L === "main" && e !== "main" && REAL_APT.leftMain();
    window.REAL_APT && _C.L === "pc" && e !== "pc" && REAL_APT.armPcCloseGuard && REAL_APT.armPcCloseGuard();
    window.REAL_APT && _C.L === "pc" && e === "main" && REAL_APT.returnFromPc();
    window.REAL_APT && _C.L !== "pc" && e === "main" && REAL_APT.ensureRoomOnMain && REAL_APT.ensureRoomOnMain();
    _C.ee && _C.ad();
    const l = n.dir || "in",
      o = !!n.flick || (t === "pc" && l === "in"),
      i = n.focus || (t === "pc" ? _C.id : t === "cal" ? _C.Rb : null),
      c = n.focusIn || (o && l === "in" ? _C.Ai : sy);
    ((_C.ee = {
      kind: t || "iris",
      to: e,
      from: _C.L,
      dir: l,
      t0: performance.now(),
      dur: n.dur || (o ? _C.ol.total : _C.yr.total),
      snap: R8(),
      focus: i,
      focusIn: c,
      flick: o,
    }),
      (_C.L = e),
      _C.le(),
      e !== "pc" ? _C.S0() : o && l === "in" && _C.u6(),
      l === "in" && e === "domicile" && _C.hh(),
      l === "in" && e === "profile" && _C.h6(),
      l === "in" &&
        e === "albums" &&
        ((_C.dt += 1), _C.Cr("albumOpen", 0.85), (_C.R.v121snd = _C.R.v121snd || []).push("albumOpen:open")),
      n.bell && ((_C.dt += 2), _C.U("bell", 0.75)),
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
    _C.ee && ((_C.L = _C.ee.to), (_C.ee = null));
  }

function ro() {
    _C.ee = null;
  }

function vb() {
    if (!_C.ee) return;
    const t = _C.ld(),
      e = _C.ee,
      n = t * e.dur;
    (_C.a.save(), wb(n, e.focus, e.focusIn, e.snap, !!e.flick), _C.a.restore(), t >= 1 && _C.ad());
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
    ((_C.a.fillStyle = o), _C.a.fillRect(t | 0, e | 0, n | 0, l | 0));
  }

function sR(t) {
    if (_C.Zr && _C.Zr.key === t && performance.now() - _C.Zr.t < 220) return !0;
    const e = _C.nt && _C.nt.menu && (_C.nt.gLast || _C.nt.g);
    if (!e) return !1;
    const n = _C.w[t];
    return !!(n && e.x >= n.x && e.x <= n.x + n.w && e.y >= n.y && e.y <= n.y + n.h);
  }

function _l(t, e, n, l, o, i, c) {
    _C.w[t] = Object.assign({ x: e, y: n, w: l, h: o, lab: i, owned: _C.gr(t) }, c || {});
  }

function cR(t, e, n, l, o) {
    o && ((_C.a.strokeStyle = "rgb(255,230,140)"), (_C.a.lineWidth = 2), _C.a.strokeRect(t - 1, e - 1, n + 2, l + 2));
  }

function fR(t, e, n, l, o) {
    ((_C.a.strokeStyle = o),
      (_C.a.lineWidth = 1),
      _C.a.setLineDash([3, 3]),
      _C.a.strokeRect((t | 0) + 0.5, (e | 0) + 0.5, n - 1, l - 1),
      _C.a.setLineDash([]));
  }

function uy() {
    _C.Ae ||
      _C.ee ||
      ((_C.Ae = { t0: performance.now(), dur: 850, irisAt: 350, snap: null, irisSnap: null, handed: !1 }),
      (_C.Zr = { key: "play", t: performance.now() }),
      _C.le(),
      _C.Cr("btnGeneric", 0.55),
      (_C.R.menu = _C.R.menu || []).push("main>door"));
  }

function Mb() {
    return _C.Ae ? Math.min(1, (performance.now() - _C.Ae.t0) / _C.Ae.dur) : 0;
  }

function Ab() {
    if (!_C.Ae || _C.Ae.handed) return;
    _C.Ae.handed = !0;
    const t = !!_C.kc(),
      e = _C.py;
    ((_C.Ae = null),
      t ? _C.G5() : ((_C.L = null), _C.le(), (_C.vt = 0), (_C.R.menu = _C.R.menu || []).push("main>play")),
      (_C.ee = {
        kind: "iris",
        to: _C.L,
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
    if ((_C.w.aptArt === "day" || _C.w.aptArt === "night") && window.REAL_APT) {
      const _dms = REAL_APT.DOOR_MS;
      if (_C.Ae.irisAt < _dms + 380) _C.Ae.irisAt = _dms + 380;
      const n = performance.now() - _C.Ae.t0;
      if (n >= _C.Ae.irisAt) {
        const l = n - _C.Ae.irisAt,
          o = _C.w.play || _C.py;
        if (!_C.Ae.irisSnap) {
          const i = document.createElement("canvas");
          ((i.width = _C.It.width), (i.height = _C.It.height), i.getContext("2d").drawImage(_C.It, 0, 0), (_C.Ae.irisSnap = i));
        }
        l < _C.yr.iris ? (_C.a.save(), wb(l, o, o, _C.Ae.irisSnap, !1), _C.a.restore()) : Ab();
      }
      return;
    }
    const t = _C.Mb(),
      e = _C.w.play;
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
      let x = _C.a.createLinearGradient(0, o, 0, o + c);
      (x.addColorStop(0, "rgb(255,206,120)"),
        x.addColorStop(0.55, "rgb(255,226,160)"),
        x.addColorStop(1, "rgb(236,160,70)"),
        (_C.a.fillStyle = x),
        _C.a.fillRect(l, o, i, c),
        (x = _C.a.createRadialGradient(l + i * 0.45, o + c * 0.5, 2, l + i * 0.45, o + c * 0.5, i * 0.9)),
        x.addColorStop(0, "rgba(255,252,225,0.95)"),
        x.addColorStop(1, "rgba(255,200,110,0)"),
        (_C.a.fillStyle = x),
        _C.a.fillRect(l, o, i, c),
        u > 0.02 &&
          (_C.a.save(),
          _C.a.beginPath(),
          _C.a.moveTo(l, o + c),
          _C.a.lineTo(l + i, o + c),
          _C.a.lineTo(l + i + 18 * u, o + c + 30),
          _C.a.lineTo(l - 30 * u, o + c + 30),
          _C.a.closePath(),
          (x = _C.a.createLinearGradient(0, o + c, 0, o + c + 30)),
          x.addColorStop(0, `rgba(255,214,130,${(0.55 * u).toFixed(3)})`),
          x.addColorStop(1, "rgba(255,190,100,0)"),
          (_C.a.fillStyle = x),
          _C.a.fill(),
          _C.a.restore()));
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
        _C.a.drawImage(_C.Ae.snap, v, 0, 1, _C.Ae.snap.height, H, o + (c - I) / 2, m * h + 0.6, I);
      }
      if (u > 0.01) {
        const v = k - i * h,
          A = c * b;
        (_C.a.save(),
          _C.a.beginPath(),
          _C.a.moveTo(k, o),
          _C.a.lineTo(v, o + (c - A) / 2),
          _C.a.lineTo(v, o + (c + A) / 2),
          _C.a.lineTo(k, o + c),
          _C.a.closePath(),
          (_C.a.fillStyle = `rgba(0,0,0,${(0.5 * y).toFixed(3)})`),
          _C.a.fill(),
          _C.a.restore(),
          (_C.a.fillStyle = `rgba(255,226,150,${(0.55 * (1 - u * 0.5)).toFixed(3)})`),
          _C.a.fillRect(v - 0.5, o + (c - A) / 2, 1, A));
      }
    }
    const n = performance.now() - _C.Ae.t0;
    if (n >= _C.Ae.irisAt) {
      const l = n - _C.Ae.irisAt,
        o = _C.w.play || _C.py;
      if (!_C.Ae.irisSnap) {
        const i = document.createElement("canvas");
        ((i.width = _C.It.width), (i.height = _C.It.height), i.getContext("2d").drawImage(_C.It, 0, 0), (_C.Ae.irisSnap = i));
      }
      l < _C.yr.iris ? (_C.a.save(), wb(l, o, o, _C.Ae.irisSnap, !1), _C.a.restore()) : Ab();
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
      (_C.a.fillStyle = `rgba(6,5,4,${(0.62 * i).toFixed(3)})`),
      _C.a.fillRect(u, l, f, s));
    let d = l + 2;
    for (const h of c) (_C.G(h.l, u + f / 2, d, h.sc, h.col, i, h.role), (d += Math.round(7 * h.sc) + 2));
    (_C.w._labels = _C.w._labels || []).push({ key: t, x: u, y: l, w: f, h: s, maxW: o, lines: c.map((h) => h.l) });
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
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(e + 1, n + 2, l, o),
      (_C.a.fillStyle = c ? "rgba(48,38,18,0.95)" : "rgba(14,12,10,0.9)"),
      _C.a.fillRect(e, n, l, o),
      (_C.a.fillStyle = c ? "rgb(255,226,140)" : "rgba(236,190,90,0.75)"),
      _C.a.fillRect(e, n, l, 1),
      _C.a.fillRect(e, n + o - 1, l, 1),
      _C.a.fillRect(e, n, 1, o),
      _C.a.fillRect(e + l - 1, n, 1, o),
      s === "dash" &&
        ((_C.a.strokeStyle = "rgba(210,198,160,0.5)"),
        (_C.a.lineWidth = 1),
        _C.a.setLineDash([3, 3]),
        _C.a.strokeRect(e + 0.5, n + 0.5, l - 1, o - 1),
        _C.a.setLineDash([])));
    const f = [];
    let u = 0;
    for (const [h, y, x, g] of i) {
      const b = _C.z1(h, l - 8, x || [1], g);
      for (const m of b.L) (f.push({ l: m, col: y, sc: b.sc, role: g }), (u += Math.round(7 * b.sc) + 2));
    }
    let d = n + Math.round((o - u) / 2) + 1;
    for (const h of f) (_C.G(h.l, e + l / 2, d, h.sc, h.col, 1, h.role, l - 8), (d += Math.round(7 * h.sc) + 2));
    (_C.w._labels = _C.w._labels || []).push({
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
    (_C.a.save(),
      (_C.a.globalCompositeOperation = "lighter"),
      (_C.a.lineJoin = "miter"),
      (_C.a.strokeStyle = `rgba(255,214,150,${f.toFixed(3)})`),
      (_C.a.lineWidth = 1),
      _C.a.strokeRect(t + 0.5, e + 0.5, n - 1, l - 1),
      (_C.a.strokeStyle = `rgba(255,200,120,${(f * 0.32).toFixed(3)})`),
      (_C.a.lineWidth = 1),
      _C.a.strokeRect(t - 0.5, e - 0.5, n + 1, l + 1),
      _C.a.restore());
  }

function hR(t, e, n, l, o, i, c) {
    const s = 0.5 + 0.5 * Math.sin(o * 0.04 + i),
      f = (c ? 0.24 : 0.14) + 0.06 * s;
    (_C.a.save(),
      (_C.a.globalCompositeOperation = "lighter"),
      (_C.a.fillStyle = `rgba(255,210,140,${(f * 0.35).toFixed(3)})`),
      _C.a.fillRect(t, e, n, l),
      (_C.a.strokeStyle = `rgba(255,220,160,${f.toFixed(3)})`),
      (_C.a.lineWidth = 1),
      _C.a.strokeRect(t + 0.5, e + 0.5, n - 1, l - 1),
      _C.a.restore());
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
    (_C.a.save(),
      _C.a.beginPath(),
      D6GLASS.forEach(function (q, k) {
        k ? _C.a.lineTo(q[0] * 2, q[1] * 2) : _C.a.moveTo(q[0] * 2, q[1] * 2);
      }),
      _C.a.closePath(),
      _C.a.clip());
    const y = (x, g, b) => {
      const m = _C.a.createLinearGradient(s - x / 2, 0, s + x / 2, 0);
      (m.addColorStop(0, "rgba(150,200,255,0)"),
        m.addColorStop(0.2, `rgba(235,245,255,${b})`),
        m.addColorStop(0.8, `rgba(235,245,255,${b})`),
        m.addColorStop(1, "rgba(150,200,255,0)"),
        (_C.a.fillStyle = m),
        _C.a.fillRect(s - x / 2, f - g / 2, x, g),
        (_C.a.fillStyle = `rgba(120,180,255,${b * 0.25})`),
        _C.a.fillRect(s - x / 2, f - g * 3, x, g * 6));
    };
    if (h === "k") ((_C.a.fillStyle = "#000"), _C.a.fillRect(n, l, o, i));
    else if (h === "d") ((_C.a.fillStyle = `rgba(0,0,0,${u[3]})`), _C.a.fillRect(n, l, o, i));
    else if (h === "b")
      ((_C.a.fillStyle = `rgba(0,0,0,${0.25})`),
        _C.a.fillRect(n, l, o, i),
        (_C.a.fillStyle = `rgba(205,225,255,${u[3] * (1 - d * 0.5)})`),
        _C.a.fillRect(n, l, o, i));
    else if (h === "l") ((_C.a.fillStyle = "#000"), _C.a.fillRect(n, l, o, i), y(o * 0.28 * (0.8 + 0.4 * d), 3, 0.95));
    else if (h === "h") ((_C.a.fillStyle = "#000"), _C.a.fillRect(n, l, o, i), y(o * (0.28 + 0.72 * d * d), 3 + 2 * d, 1));
    else if (h === "v") {
      const x = d * d * (3 - 2 * d),
        g = Math.max(4, x * i);
      ((_C.a.fillStyle = "#000"),
        _C.a.fillRect(n, l, o, (i - g) / 2),
        _C.a.fillRect(n, f + g / 2, o, (i - g) / 2),
        (_C.a.fillStyle = `rgba(230,242,255,${0.5 * (1 - x) + 0.1})`),
        _C.a.fillRect(n, f - g / 2, o, g),
        (_C.a.fillStyle = "rgba(235,245,255,0.7)"),
        _C.a.fillRect(n, f - g / 2 - 1, o, 2),
        _C.a.fillRect(n, f + g / 2 - 1, o, 2));
    } else if (h === "s") {
      ((_C.a.fillStyle = `rgba(190,220,255,${(0.13 * (1 - d)).toFixed(3)})`),
        _C.a.fillRect(n, l, o, i),
        (_C.a.fillStyle = `rgba(0,0,0,${(0.22 * (1 - d)).toFixed(3)})`));
      for (let x = l; x < l + i; x += 4) _C.a.fillRect(n, x, o, 2);
    }
    _C.a.restore();
  }

function pR() {}

function D8(t, e, n) {
    const i = Math.round(t - 27);
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(i + 1, e + 2, 54, 22),
      (_C.a.fillStyle = "rgb(84,56,32)"),
      _C.a.fillRect(i, e, 54, 22));
    for (let s = 0; s < 22; s += 3)
      ((_C.a.fillStyle = s % 6 ? "rgba(40,24,12,0.35)" : "rgba(130,92,52,0.25)"), _C.a.fillRect(i + 1, e + s, 52, 1));
    ((_C.a.fillStyle = "rgb(140,100,58)"),
      _C.a.fillRect(i, e, 54, 1),
      _C.a.fillRect(i, e, 1, 22),
      (_C.a.fillStyle = "rgb(36,22,10)"),
      _C.a.fillRect(i, e + 22 - 1, 54, 1),
      _C.a.fillRect(i + 54 - 1, e, 1, 22));
    for (const [s, f] of [
      [i + 3, e + 3],
      [i + 54 - 5, e + 3],
      [i + 3, e + 22 - 5],
      [i + 54 - 5, e + 22 - 5],
    ])
      ((_C.a.fillStyle = "rgb(30,20,10)"),
        _C.a.fillRect(s, f, 2, 2),
        (_C.a.fillStyle = "rgb(190,150,90)"),
        _C.a.fillRect(s, f, 1, 1));
    const c = e + Math.round(8 / 2) + 1;
    (_C.G("PLAY", t, c + 1, 2, "rgb(168,124,72)", 1),
      _C.G("PLAY", t, c, 2, "rgb(26,14,6)", 1),
      (_C.w.plaque = { x: i, y: e, w: 54, h: 22, lab: "PLAY" }));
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
      _C.G(t.t, _C.S / 2, o.y + 14, 2.5, _C.We, 1),
      (_C.a.fillStyle = "rgba(236,190,90,0.4)"),
      _C.a.fillRect(o.x + 14, o.y + 14 + Math.round(7 * 2.5) + 3, o.w - 28, 1));
    let i = o.y + 14 + Math.round(7 * 2.5) + 12;
    for (const [c, s] of n) (_C.G(c, _C.S / 2, i, s, _C.he, 1), (i += 12));
    ((i += 6),
      _C.G("HOW TO GET", _C.S / 2, i, 1.5, _C.jn, 1),
      (i += 12),
      _C.G("COMING SOON", _C.S / 2, i, 1.5, _C.wl, 1),
      (i += 18),
      (_C.w.cardOpen = null),
      t.btn && ((_C.w.cardOpen = _C.Xo(o.x + 14, i, e - 28, 28, t.btn[0], "cardOpen", "primary", { s: 1.75 })), (i += 36)),
      _C.Js("cardClose", o.x + o.w - 26, o.y + 4, 22, !1),
      (_C.w.card = { x: o.x, y: o.y, w: o.w, h: o.h, key: _C.io, title: t.t, how: "COMING SOON", lines: t.l }));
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
    ((_C.a.fillStyle = "rgba(0,0,0,0.45)"),
      _C.a.fillRect(e + 1, n + 2, l, o),
      (_C.a.fillStyle = "rgb(196,164,112)"),
      _C.a.fillRect(e, n, l, o),
      (_C.a.fillStyle = "rgb(226,198,146)"),
      _C.a.fillRect(e, n, l, 1),
      _C.a.fillRect(e, n, 1, o),
      (_C.a.fillStyle = "rgb(92,66,38)"),
      _C.a.fillRect(e, n + o - 1, l, 1),
      _C.a.fillRect(e + l - 1, n, 1, o));
    for (const [h, y] of [
      [e + 2, n + 2],
      [e + l - 3, n + o - 3],
    ])
      ((_C.a.fillStyle = "rgb(70,50,30)"), _C.a.fillRect(h, y, 1.5, 1.5));
    const s = e + 3,
      f = l - 6,
      u = Math.round(o * 0.42),
      d = i ? n + 3 : n + o - 3 - u;
    ((_C.a.fillStyle = "rgb(120,92,58)"),
      _C.a.fillRect(e + 3, n + 3, l - 6, o - 6),
      (_C.a.fillStyle = i ? "rgb(232,206,156)" : "rgb(150,120,80)"),
      _C.a.fillRect(s, d, f, u),
      (_C.a.fillStyle = i ? "rgb(250,232,190)" : "rgb(96,72,46)"),
      _C.a.fillRect(s, i ? d : d + u - 1, f, 1),
      i &&
        (_C.a.save(),
        (_C.a.globalCompositeOperation = "lighter"),
        (_C.a.fillStyle = "rgba(255,200,110,0.35)"),
        _C.a.fillRect(s, d, f, 2),
        _C.a.restore()),
      c &&
        ((_C.a.strokeStyle = "rgba(127,227,255,0.8)"),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(t.x + 0.5, t.y + 0.5, t.w - 1, t.h - 1)),
      _C._l("lightsw", t.x, t.y, t.w, t.h, "LIGHT SWITCH", { on: _C.ml, lit: i }));
  }

let mf = null;

const Ib = 0.83;

function N8(t) {
    if (_C.OM(t)) return;
    typeof _C.Fo == "function" && _C.Fo();
    const e = C8(t),
      n = Math.max(0, Math.min(1, (e - 0.6) / 0.25));
    ((_C.w._labels = []), (_C.a.fillStyle = "rgb(8,7,6)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const l = _C.pr();
    try {
      REAL_APT.draw(_C.a, t, !_C.pr(), !!(_C.so && _C.ml), !!_C.Ae, !!_C.so);
    } catch (err) {
      console.error("REAL_APT", err);
    }
    ((_C.w.aptArt = l ? "day" : "night"),
      (_C.w.bulb = { x: 149, y: 143, glow: !!(_C.ts && _C.so && _C.ml), lit: !!(_C.so && _C.ml), sw: _C.ml }));
    {
      const k = _C.nl("play", 143, 170, 72, 162),
        v = _C.kc(),
        A = (v ? _C.lt : _C.Ke) + 1,
        T = v ? "CONTINUE LEVEL " + A : "LEVEL " + A;
      (_C._l("play", 143, 170, 72, 162, "PLAY", { level: A, check: T, owned: !0, cont: v }),
        (_C.w.check = { txt: v ? T : "CHECKPOINT: LEVEL " + (_C.Ke + 1), level: A, near: "play", short: T, cont: v }));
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
    const c = _C.pr(),
      s = !1,
      f = c,
      u = !!_C.so;
    function d(x, g, b, m, k) {
      if (window.REAL_APT) return;
      const v = !!_C.so;
      if (!v) {
        (_C.w._dots = _C.w._dots || []).push({ key: k, x, y: g, r: 0, on: !1, hot: !!m });
        return;
      }
      const A = 0.5 + 0.5 * Math.sin(performance.now() * _C.tx + x * 0.13),
        T = m ? 5.2 : 3.4,
        C = 0.4 + 0.58 * A,
        H = 0.14 + 0.26 * A,
        I = 0.95;
      (_C.a.save(), (_C.a.globalCompositeOperation = "lighter"));
      let D = _C.a.createRadialGradient(x, g, 0.5, x, g, T * 1.3);
      (D.addColorStop(0, `rgba(255,226,140,${C.toFixed(3)})`),
        D.addColorStop(0.35, `rgba(255,190,90,${H.toFixed(3)})`),
        D.addColorStop(1, "rgba(255,170,60,0)"),
        (_C.a.fillStyle = D),
        _C.a.beginPath(),
        _C.a.arc(x, g, T * 1.3, 0, 6.2832),
        _C.a.fill(),
        _C.a.restore(),
        (_C.a.fillStyle = `rgba(255,246,206,${I.toFixed(3)})`),
        _C.a.beginPath(),
        _C.a.arc(x, g, T * 0.55, 0, 6.2832),
        _C.a.fill(),
        (_C.w._dots = _C.w._dots || []).push({ key: k, x, y: g, r: T, on: v, hot: !!m }));
    }
    for (const x of i) d(x.S.dot[0], x.S.dot[1], t, x.hot, x.S.k);
    const h = "RANK " + _C.Vn,
      y = _C.wc();
    ((_C.w.rank = { txt: h, n: _C.Vn }), (_C.w.title = { txt: y }));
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
      (d(55, 296, t, x, "pc"), _C.w.pc && (_C.w.pc.dot = { x: 55, y: 296 }), (_C.w.pcScreen = { ..._C.id }));
    }
    if (_C.xi && t - _C.xi.t < 150) {
      const x = Math.min(1, 1 - (t - _C.xi.t - 120) / 30),
        g = _C.z1(_C.xi.txt, _C.S - 24, [1.5, 1]);
      let b = 236;
      ((_C.a.fillStyle = `rgba(6,5,4,${(0.7 * Math.max(0, x)).toFixed(3)})`),
        _C.a.fillRect(8, b - 4, _C.S - 16, g.L.length * 12 + 22));
      for (const m of g.L) (_C.G(m, _C.S / 2, b, g.sc, "rgb(255,220,120)", Math.max(0, x)), (b += 12));
      _C.G("COMING SOON", _C.S / 2, b + 2, 1.5, "rgb(200,180,120)", Math.max(0, x));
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
        _C.w,
        {
          level: (_C.kc() ? _C.lt : _C.Ke) + 1,
          check: (_C.kc() ? "CONTINUE LEVEL " : "LEVEL ") + ((_C.kc() ? _C.lt : _C.Ke) + 1),
          owned: !0,
          cont: _C.kc(),
        },
        { on: _C.ml, lit: !!(_C.ml && _C.so) },
      ),
      _C.dy(),
      _C.Pb(),
      _C.f4(),
      (_C.w._home = !0),
      (_C.w._mainY0 = 0),
      (_C.w.owned = { ..._C.wa }));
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

function G8(t, e) {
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
    (_C.le(), (_C.dt += 1), _C.Cr("mouse", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("mouse:buy"));
  }

function Xn() {
    (_C.le(), (_C.dt += 1), _C.Cr("mouse", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside"));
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
          _C.Ee(),
          _C.xy(),
          t.some((n) => n.id === "pack") || _C.ka("ORDER PLACED"),
          (_C.dt += 2),
          _C.bf ? _C.U("coin", _C.Bb) : _C.U("coin"),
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
    ((_C.a.fillStyle = s.off ? "rgba(120,120,120,0.55)" : s.fill || f.edge),
      _C.a.fillRect(n, l, o, i),
      (_C.a.strokeStyle = s.stroke || "rgba(0,0,0,0.35)"),
      (_C.a.lineWidth = 1),
      _C.a.strokeRect(n + 0.5, l + 0.5, o - 1, i - 1));
    const u = _C.Tn(c, o - 8, s.s || 1.3, "S");
    (_C.G(c, n + o / 2, l + Math.round((i - 7 * u) / 2), u, s.col || s.labCol || "#101014", 1, "S"),
      (_C.w.webBtns = _C.w.webBtns || []).push({ x: n, y: l, w: o, h: i, act: e, lab: c, off: !!s.off }));
  }

function q0(t, e, n, l) {
    _C.G(t + " " + _C.De, e, n, l, _C.Bn, 1, "S");
  }

function my(t, e, n, l) {
    if ((_C.a.save(), _C.a.translate(e, n), _C.a.scale(l, l), t === "pet"))
      ((_C.a.fillStyle = "#f4e3c8"),
        _C.a.beginPath(),
        _C.a.ellipse(0, 2, 17, 22, 0, 0, 6.2832),
        _C.a.fill(),
        (_C.a.strokeStyle = "#b98a5a"),
        (_C.a.lineWidth = 1.5),
        _C.a.stroke(),
        (_C.a.fillStyle = "#d9a36e"),
        [
          [-6, -6],
          [5, -1],
          [-3, 8],
          [7, 11],
          [-8, 3],
        ].forEach((o) => {
          (_C.a.beginPath(), _C.a.arc(o[0], o[1], 2.4, 0, 6.2832), _C.a.fill());
        }));
    else if (t === "furn")
      ((_C.a.fillStyle = "#c9ccd1"),
        _C.a.fillRect(-24, -8, 48, 26),
        (_C.a.fillStyle = "#9aa0a8"),
        _C.a.fillRect(-24, -8, 48, 6),
        (_C.a.fillStyle = "#2b2f33"),
        _C.a.fillRect(-8, -2, 16, 3),
        (_C.a.fillStyle = "#f4e3c8"),
        _C.a.beginPath(),
        _C.a.ellipse(0, -12, 8, 10, 0, 0, 6.2832),
        _C.a.fill());
    else {
      (_C.a.save(),
        _C.a.rotate(-0.08),
        (_C.a.fillStyle = "#ff4fd8"),
        _C.a.fillRect(-15, -22, 30, 44),
        (_C.a.fillStyle = "#2c1256"),
        _C.a.fillRect(-12, -19, 24, 38),
        (_C.a.fillStyle = "#ffe14d"),
        _C.a.beginPath());
      for (let o = 0; o < 10; o++) {
        const i = -Math.PI / 2 + (o * Math.PI) / 5,
          c = o % 2 ? 4 : 9;
        _C.a.lineTo(Math.cos(i) * c, Math.sin(i) * c);
      }
      (_C.a.closePath(), _C.a.fill(), _C.a.restore());
    }
    _C.a.restore();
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
    (_C.a.save(),
      _C.a.translate(t, e),
      _C.a.scale(l, l),
      (_C.a.fillStyle = n),
      _C.a.beginPath(),
      _C.a.moveTo(-7, -5),
      _C.a.lineTo(-4, -8),
      _C.a.lineTo(4, -8),
      _C.a.lineTo(7, -5),
      _C.a.lineTo(0, 8),
      _C.a.closePath(),
      _C.a.fill(),
      (_C.a.strokeStyle = "rgba(255,255,255,0.55)"),
      (_C.a.lineWidth = 0.7),
      _C.a.stroke(),
      _C.a.beginPath(),
      _C.a.moveTo(-7, -5),
      _C.a.lineTo(7, -5),
      _C.a.moveTo(-4, -8),
      _C.a.lineTo(-2, -5),
      _C.a.lineTo(0, 8),
      _C.a.moveTo(4, -8),
      _C.a.lineTo(2, -5),
      _C.a.lineTo(0, 8),
      _C.a.stroke(),
      _C.a.restore());
  }

function xR(t, e, n, l, o, i, c, s) {
    const f = (_C.w.webBtns || []).length;
    return (_C.Ge(t, e, n, l, o, i, c, s), f);
  }
})();
