// Card Album flip viewer (AVpage, AVflip), binder rings, slabs & pages
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.xp = xp;
  _C.Ck = Ck;
  _C.tf = tf;
  _C.AVpage = AVpage;
  _C.AVbtns = AVbtns;
  _C.AVhump = AVhump;
  _C.v122FlipDraw = v122FlipDraw;
  _C.AVmove = AVmove;
  _C.AVup = AVup;
  _C.avC9Commit = avC9Commit;
  _C.avC9CoverScreen = avC9CoverScreen;
  _C.avC9FlipDraw = avC9FlipDraw;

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
      _C.Ur = { cover: !0, dir: 1, from: 0, to: 0, t0: performance.now(), p0: 0, tg: 1, dur: _C.AVD };
      typeof _C.hh == "function" && _C.hh();
      return !0;
    }
    if (cd < 0 && (_C.Nn | 0) === 0) {
      _C.Ur = { cover: !0, dir: -1, from: 0, to: 0, t0: performance.now(), p0: 0, tg: 1, dur: _C.AVD };
      typeof _C.hh == "function" && _C.hh();
      return !0;
    }
    const e = _C.xp(),
      n = Math.max(0, Math.min(e - 1, (_C.Nn | 0) + (t | 0)));
    return n === _C.Nn
      ? !1
      : ((_C.Ur = { dir: (t | 0) > 0 ? 1 : -1, from: _C.Nn, to: n, t0: performance.now(), p0: 0, tg: 1, dur: _C.AVD }),
        typeof _C.hh == "function" && _C.hh(),
        typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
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
    A1 && _C.ctx2d.drawImage(A1, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X);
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
    const So = _C.ctx2d.getTransform(),
      ra = _C.ctx2d.imageSmoothingEnabled;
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
      (_C.ctx2d.setTransform(
        So.a * ct + So.c * mt,
        So.b * ct + So.d * mt,
        So.a * Ft + So.c * bt,
        So.b * Ft + So.d * bt,
        So.a * M.x + So.c * M.y + So.e,
        So.b * M.x + So.d * M.y + So.f,
      ),
        _C.ctx2d.drawImage(Y, oe[Z], un * r, oe[Z + 1] - oe[Z], un * (p - r), -Mo, -Ml, 1 + 2 * Mo, 1 + 2 * Ml),
        Di++);
    };
    ((_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(u, y - 0.5, h, g + 1),
      _C.ctx2d.clip(),
      _C.ctx2d.drawImage(l, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      k ? _C.ctx2d.rect(u, y - 1, h, I - y + 1) : _C.ctx2d.rect(u, I, h, x - I + 1),
      _C.ctx2d.clip(),
      _C.ctx2d.drawImage(o, 0, 0, _C.It.width, _C.It.height, 0, 0, _C.S, _C.X),
      _C.ctx2d.restore());
    const f0 = 2.5 * T;
    {
      _C.ctx2d.save();
      for (const [Y, Z] of [
        [0.5, 0.15],
        [0.85, 0.1],
        [1.25, 0.06],
      ]) {
        _C.ctx2d.beginPath();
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
            bt ? _C.ctx2d.lineTo(Ft[0], Ft[1]) : _C.ctx2d.moveTo(Ft[0], Ft[1]),
          ),
            _C.ctx2d.closePath(),
            (r = !0));
        }
        r && ((_C.ctx2d.fillStyle = "rgba(30,18,8," + Z + ")"), _C.ctx2d.fill("nonzero"));
      }
      _C.ctx2d.restore();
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
    (_C.ctx2d.setTransform(So),
      _C.ctx2d.restore(),
      (_C.ctx2d.imageSmoothingEnabled = ra),
      Ik(o),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(u - qe - 0.5, y - 0.5, h + 2 * qe + 1, g + 1),
      _C.ctx2d.clip());
    const u0 = ps.filter((Y) => Y.z >= f0).sort((Y, Z) => Y.z - Z.z);
    for (const Y of u0) ys(Y.face ? il.f : il.b, Y.j, Y.i, Y.i + 1);
    _C.ctx2d.setTransform(So);
    {
      const Y = yn[ie >> 1][ke],
        Z = Math.min(1, Y.Z / (4 * T));
      if (Z > 0.02) {
        ((_C.ctx2d.lineWidth = 1), (_C.ctx2d.strokeStyle = "rgba(90,64,40," + (0.45 * Z).toFixed(3) + ")"), _C.ctx2d.beginPath());
        for (let p = 0; p <= ie; p++) {
          const M = yn[p][ke];
          p ? _C.ctx2d.lineTo(M.x, M.y) : _C.ctx2d.moveTo(M.x, M.y);
        }
        _C.ctx2d.stroke();
        const r = Math.sign(yn[ie >> 1][ke - 1].y - Y.y || 1);
        ((_C.ctx2d.lineWidth = 0.7), (_C.ctx2d.strokeStyle = "rgba(255,250,236," + (0.5 * Z).toFixed(3) + ")"), _C.ctx2d.beginPath());
        for (let p = 0; p <= ie; p++) {
          const M = yn[p][ke];
          p ? _C.ctx2d.lineTo(M.x, M.y + r * 0.8) : _C.ctx2d.moveTo(M.x, M.y + r * 0.8);
        }
        _C.ctx2d.stroke();
      }
    }
    (_C.ctx2d.restore(),
      (_C.ctx2d.imageSmoothingEnabled = ra),
      (window.__curlDbg = {
        u: e,
        tipY: yn[ie >> 1][ke].y,
        tipZ: yn[ie >> 1][ke].Z,
        nDraw: Di,
        ms: performance.now() - n,
      }),
      (_C.uiHitboxes.cards = []));
  }

const AVB = { p: new Image(), r: new Image() };

AVB.s = new Image();

AVB.s.src = "./assets/img_201_src.webp";

AVB.p.src = "./assets/img_202_src.webp";

AVB.r.src = "./assets/img_203_src.webp";

_C.AV = {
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
    };
  _C.AVD = 460;

function AVr(r) {
    const k = _C.AV.k;
    return { x: r[0] * k, y: r[1] * k, w: (r[2] - r[0]) * k, h: (r[3] - r[1]) * k };
  }

function AVmatUpgrade() {
    const k = _C.AV.k;
    _C.ctx2d.save();
    _C.ctx2d.imageSmoothingEnabled = true;
    const lx0 = 17.5,
      ly0 = 27.5,
      lx1 = 273.5,
      ly1 = 468.5;
    const px0 = _C.AV.page[0] * k,
      py0 = _C.AV.page[1] * k,
      px1 = _C.AV.page[2] * k,
      py1 = _C.AV.page[3] * k;
    _C.ctx2d.save();
    _C.ctx2d.beginPath();
    _C.ctx2d.rect(lx0, ly0, lx1 - lx0, ly1 - ly0);
    _C.ctx2d.rect(px0, py0, px1 - px0, py1 - py0);
    _C.ctx2d.clip("evenodd");
    for (let i = 0; i < 1400; i++) {
      const x = lx0 + (((i * 73) % 1000) / 1000) * (lx1 - lx0);
      const y = ly0 + (((i * 191) % 997) / 997) * (ly1 - ly0);
      const warm = i % 3 !== 0;
      _C.ctx2d.fillStyle = warm ? "rgba(255,206,160,0.07)" : "rgba(28,8,4,0.12)";
      _C.ctx2d.fillRect(x, y, 1.15, 0.85);
    }
    const sheen = _C.ctx2d.createLinearGradient(lx0, ly0, lx1, ly1);
    sheen.addColorStop(0, "rgba(255,214,170,0.10)");
    sheen.addColorStop(0.45, "rgba(255,214,170,0)");
    sheen.addColorStop(1, "rgba(40,12,6,0.10)");
    _C.ctx2d.fillStyle = sheen;
    _C.ctx2d.fillRect(lx0, ly0, lx1 - lx0, ly1 - ly0);
    _C.ctx2d.restore();
    _C.ctx2d.save();
    _C.ctx2d.strokeStyle = "rgba(32,12,8,0.55)";
    _C.ctx2d.lineWidth = 1.6;
    _C.ctx2d.strokeRect(px0 + 0.8, py0 + 0.8, px1 - px0 - 1.6, py1 - py0 - 1.6);
    _C.ctx2d.strokeStyle = "rgba(18,6,4,0.42)";
    _C.ctx2d.lineWidth = 2.4;
    _C.ctx2d.beginPath();
    _C.ctx2d.moveTo(px0 + 1.2, py0 + 3);
    _C.ctx2d.lineTo(px0 + 1.2, py1 - 3);
    _C.ctx2d.stroke();
    _C.ctx2d.strokeStyle = "rgba(255,220,180,0.16)";
    _C.ctx2d.lineWidth = 0.8;
    _C.ctx2d.beginPath();
    _C.ctx2d.moveTo(px0 + 3.1, py0 + 4);
    _C.ctx2d.lineTo(px0 + 3.1, py1 - 4);
    _C.ctx2d.stroke();
    _C.ctx2d.restore();
    const brass = (x, y, sx, sy) => {
      _C.ctx2d.save();
      _C.ctx2d.translate(x, y);
      _C.ctx2d.scale(sx, sy);
      const g = _C.ctx2d.createLinearGradient(0, 0, 16, 16);
      g.addColorStop(0, "#f0d48a");
      g.addColorStop(0.35, "#c9a24a");
      g.addColorStop(0.7, "#8d6824");
      g.addColorStop(1, "#e6c36a");
      _C.ctx2d.fillStyle = g;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(0, 0);
      _C.ctx2d.lineTo(15, 0);
      _C.ctx2d.lineTo(15, 4.2);
      _C.ctx2d.lineTo(4.2, 4.2);
      _C.ctx2d.lineTo(4.2, 15);
      _C.ctx2d.lineTo(0, 15);
      _C.ctx2d.closePath();
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = "rgba(70,46,12,0.75)";
      _C.ctx2d.lineWidth = 0.7;
      _C.ctx2d.stroke();
      _C.ctx2d.fillStyle = "rgba(255,244,200,0.55)";
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(4.2, 3.2, 2.2, 1.1, -0.6, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.fillStyle = "rgba(60,40,12,0.7)";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(3.1, 3.1, 0.7, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
    };
    brass(lx0 + 1.2, 43.9, 1, 1);
    brass(lx1 - 1.2, 43.9, -1, 1);
    brass(lx0 + 1.2, ly1 - 1.2, 1, -1);
    brass(lx1 - 1.2, ly1 - 1.2, -1, -1);
    const rings = [78, 122, 166, 210];
    for (const rx of rings) {
      const cy = py0 + 1.5;
      _C.ctx2d.save();
      _C.ctx2d.strokeStyle = "#6e4e1c";
      _C.ctx2d.lineWidth = 2.6;
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(rx, cy, 3.3, 6.2, 0, 0, Math.PI * 2);
      _C.ctx2d.stroke();
      _C.ctx2d.strokeStyle = "#d4b05a";
      _C.ctx2d.lineWidth = 1.5;
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(rx, cy, 3.3, 6.2, 0, Math.PI * 1.05, Math.PI * 1.85);
      _C.ctx2d.stroke();
      _C.ctx2d.strokeStyle = "rgba(255,236,180,0.85)";
      _C.ctx2d.lineWidth = 0.7;
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(rx - 0.4, cy - 0.6, 2.4, 4.6, 0, Math.PI * 1.15, Math.PI * 1.55);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
    }
    for (let s = 0; s < 4; s++) {
      const v = AVr(_C.AV.slots[s]);
      _C.ctx2d.save();
      _C.ctx2d.beginPath();
      _C.ctx2d.rect(v.x + 1.5, v.y + 1.5, v.w - 3, v.h - 3);
      _C.ctx2d.clip();
      const sg = _C.ctx2d.createLinearGradient(v.x, v.y, v.x + v.w, v.y + v.h);
      sg.addColorStop(0, "rgba(255,255,255,0.16)");
      sg.addColorStop(0.28, "rgba(255,255,255,0.03)");
      sg.addColorStop(0.55, "rgba(255,255,255,0)");
      sg.addColorStop(0.78, "rgba(255,255,255,0.07)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      _C.ctx2d.fillStyle = sg;
      _C.ctx2d.fillRect(v.x, v.y, v.w, v.h);
      _C.ctx2d.strokeStyle = "rgba(255,255,255,0.22)";
      _C.ctx2d.lineWidth = 0.8;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(v.x + 3, v.y + v.h - 4);
      _C.ctx2d.lineTo(v.x + v.w - 4, v.y + 3);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
    }
    _C.ctx2d.restore();
  }

function AVpage(t) {
    const e = _C.R2();
    t = Math.max(0, Math.min(e.length - 1, t | 0));
    const n = e[t],
      l = n.sec;
    ((_C.ctx2d.fillStyle = "rgb(8,8,10)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8), (_C.ctx2d.imageSmoothingEnabled = !0));
    _C.ctx2d.imageSmoothingQuality = "high";
    _C.j.album_flip && _C.j.album_flip.width
      ? _C.ctx2d.drawImage(_C.j.album_flip, 0, 0, _C.S, _C.X)
      : _C.j.home_binder && _C.ctx2d.drawImage(_C.j.home_binder, _C.Zc.x, _C.Zc.y, _C.Zc.w, _C.Zc.h);
    const o = [],
      i = n.p * 4;
    for (let k = 0; k < 4; k++) {
      const v = AVr(_C.AV.slots[k]),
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
        (_C.ctx2d.save(),
        _C.ctx2d.translate(W + I / 2, z + D / 2),
        _C.A2(-I / 2, -D / 2, I, D, A.id, A.holo),
        A.holo && _C.drawCardHoloOverlay(I, D),
        _C.ctx2d.restore(),
        (function () {
          const tot = A.holo ? A.n || 0 : A.total || A.n || 0;
          if (tot > 1) {
            const tx = "x" + tot,
              bw = Math.max(18, _C.wt(tx, 1, "S") + 6),
              bh = 13,
              bx = W + (I - bw) / 2,
              by = z + D - bh;
            ((function () {
              const T = _C.ctx2d.getTransform(),
                u = T.a,
                X0 = Math.round(bx * u + T.e),
                Y0 = Math.round(by * u + T.f),
                X1 = Math.round((bx + bw) * u + T.e),
                Y1 = Math.round((by + bh) * u + T.f);
              _C.ctx2d.save();
              _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
              _C.ctx2d.fillStyle = "rgba(8,10,16,0.92)";
              _C.ctx2d.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
              _C.ctx2d.restore();
            })(),
              (function () {
                const T = _C.ctx2d.getTransform(),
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
                _C.ctx2d.save();
                _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
                _C.ctx2d.drawImage(cv, dx, dy);
                _C.ctx2d.fillStyle = "rgb(245,204,96)";
                _C.ctx2d.fillRect(X0, Y0, X1 - X0, lw);
                _C.ctx2d.fillRect(X0, Y1 - lw, X1 - X0, lw);
                _C.ctx2d.fillRect(X0, Y0, lw, Y1 - Y0);
                _C.ctx2d.fillRect(X1 - lw, Y0, lw, Y1 - Y0);
                _C.ctx2d.restore();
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
      f = AVr(_C.AV.band);
    {
      const k = _C.wt(s, 1.5, "S") <= f.w - 18 ? 1.5 : 1,
        v = _C.ii(k, "S");
      _C.drawPixelText(s, f.x + f.w / 2, f.y + f.h / 2 - 0.3125 * v, k, _C.tt, 1, "S", f.w - 12);
    }
    {
      const k = t + 1 + " / " + e.length,
        v = Math.min(_C.Tn(k, 90, 1.5, "T"), 8 / (0.625 * _C.ii(1, "T"))),
        A = Math.round(Math.max(44, _C.wt(k, v, "T") + 16)),
        T = 14,
        PT = 437.5,
        C = 1108 * _C.AV.k;
      ((_C.ctx2d.fillStyle = "rgba(8,12,18,0.92)"),
        _C.ctx2d.fillRect(_C.S / 2 - A / 2, PT, A, T),
        (_C.ctx2d.strokeStyle = _C.tt),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(_C.S / 2 - A / 2 + 0.5, PT + 0.5, A - 1, T - 1));
      {
        _C.AV.ink = _C.AV.ink || {};
        const ky = k + "|" + v,
          dx = _C.AV.ink[ky] || 0,
          ny = Math.round((C - 0.3125 * _C.ii(v, "T")) * 2) / 2 + 0.5 + _C.AV.numDy;
        _C.drawPixelText(k, _C.S / 2 + 0.5 + dx, ny, v, _C.tt, 1, "T");
        if (_C.AV.ink[ky] == null)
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
            _C.AV.ink[ky] = R >= 0 ? Math.round((ww - 1 - R - L) / 2) / u : 0;
          } catch (e) {
            _C.AV.ink[ky] = 0;
          }
      }
    }
    return { sec: l, cards: o };
  }

function AVbtns() {
    const x = 70,
      y = 24,
      gH = (k, v, A) => {
        (_C.ctx2d.save(),
          _C.ctx2d.translate(k, v),
          (_C.ctx2d.fillStyle = "rgba(8,8,12,0.9)"),
          _C.ctx2d.fillRect(-x / 2, -y / 2, x, y),
          (_C.ctx2d.strokeStyle = _C.tt),
          (_C.ctx2d.lineWidth = 1),
          _C.ctx2d.strokeRect(-x / 2 + 0.5, -y / 2 + 0.5, x - 1, y - 1));
        const T = Math.min(_C.Tn(A, x - 14, 2, "T"), (y - 6) / (0.625 * _C.ii(1, "T")));
        return (_C.drawPixelText(A, 0, -0.3125 * _C.ii(T, "T"), T, _C.tt, 1, "T"), _C.ctx2d.restore(), { x: k - x / 2, y: v - y / 2, w: x, h: y });
      },
      b = gH(_C.S - 8 - x / 2, 5 + y / 2, "BACK");
    _C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: b.x - 2, y: b.y - 4, w: b.w + 4, h: b.h + 8, lab: "BACK", rot: 0 };
    const m = gH(8 + x / 2, _C.X - 5 - y / 2, "PACKS");
    _C.uiHitboxes.albumPacks = { x: m.x - 2, y: m.y - 4, w: m.w + 4, h: m.h + 8, lab: "PACKS", rot: 0 };
    const k = _C.AV.k;
    ((_C.uiHitboxes.binder = {
      x: _C.AV.page[0] * k,
      y: _C.AV.page[1] * k,
      w: (_C.AV.page[2] - _C.AV.page[0]) * k,
      h: (_C.AV.page[3] - _C.AV.page[1]) * k,
    }),
      (_C.uiHitboxes.prev = { x: 0, y: 0, w: _C.S, h: 44, lab: "PREV", rot: 0 }),
      (_C.uiHitboxes.next = { x: 0, y: _C.X - 44, w: _C.S, h: 44, lab: "NEXT", rot: 0 }));
  }

function AVRP(front, hy) {
    return;
    const g0 = AVB.r;
    if (!g0.complete || !g0.naturalWidth) return;
    const ry = _C.X / 512;
    _C.ctx2d.save();
    _C.ctx2d.imageSmoothingEnabled = !0;
    _C.ctx2d.beginPath();
    if (front) _C.ctx2d.rect(0, hy, _C.S, _C.X - hy);
    else _C.ctx2d.rect(0, 0, _C.S, hy);
    _C.ctx2d.clip();
    _C.ctx2d.drawImage(g0, 0, 40 * ry, _C.S, 44 * ry);
    _C.ctx2d.restore();
  }

function AVholes(hy, rx, ry, al) {
    return;
    if (al <= 0) return;
    const cols = [47.5, 75, 102.5, 131, 159, 186, 214, 241];
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = Math.min(1, al);
    _C.ctx2d.beginPath();
    for (const c of cols) {
      _C.ctx2d.moveTo(c + rx, hy);
      _C.ctx2d.ellipse(c, hy, rx, ry, 0, 0, Math.PI * 2);
    }
    _C.ctx2d.clip();
    const g0 = AVB.r;
    if (g0.complete && g0.naturalWidth) {
      const ry2 = _C.X / 512;
      _C.ctx2d.imageSmoothingEnabled = !0;
      _C.ctx2d.drawImage(g0, 0, 40 * ry2, _C.S, 44 * ry2);
    }
    _C.ctx2d.fillStyle = "rgba(0,0,0,0.35)";
    _C.ctx2d.beginPath();
    for (const c of cols) {
      _C.ctx2d.moveTo(c + rx, hy);
      _C.ctx2d.ellipse(c, hy, rx, ry, 0, Math.PI, Math.PI * 2);
    }
    _C.ctx2d.fill();
    _C.ctx2d.restore();
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = Math.min(1, al);
    for (const c of cols) {
      _C.ctx2d.strokeStyle = "rgba(120,96,66,0.75)";
      _C.ctx2d.lineWidth = 0.8;
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(c, hy, rx + 0.4, ry + 0.4, 0, 0, Math.PI * 2);
      _C.ctx2d.stroke();
      _C.ctx2d.strokeStyle = "rgba(40,28,18,0.55)";
      _C.ctx2d.lineWidth = 1.2;
      _C.ctx2d.beginPath();
      _C.ctx2d.ellipse(c, hy, rx - 0.3, ry - 0.3, 0, Math.PI * 1.05, Math.PI * 1.95);
      _C.ctx2d.stroke();
    }
    _C.ctx2d.restore();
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
      _C.ctx2d.fillStyle = "rgb(" + Math.round(229 * sh) + "," + Math.round(211 * sh) + "," + Math.round(184 * sh) + ")";
      _C.ctx2d.fillRect(o[0], Y, o[1], Math.min(0.55, bt - Y + 0.05));
    }
    const o0 = wf(tp + 0.25),
      o1 = wf(bt - 0.25);
    _C.ctx2d.fillStyle = "rgba(120,96,66,0.55)";
    _C.ctx2d.fillRect(o0[0], tp, 1, hh);
    _C.ctx2d.fillRect(o0[0] + o0[1] - 1, tp, 1, hh);
    _C.ctx2d.fillStyle = "rgba(110,86,58,0.6)";
    _C.ctx2d.fillRect(o1[0], bt - 1, o1[1], 1);
  }

function AVringMask(src) {
    if (_C.AV.rm && _C.AV.rm.src === src) return _C.AV.rm.cv;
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
    _C.AV.rm = { src, cv };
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
      _C.ctx2d.fillStyle =
        "rgb(" +
        Math.round(Math.min(255, base[0] * sh)) +
        "," +
        Math.round(Math.min(255, base[1] * sh)) +
        "," +
        Math.round(Math.min(255, base[2] * sh)) +
        ")";
      _C.ctx2d.fillRect(L, Y, Wd, Math.min(1.05, bt - Y + 0.05));
      _C.ctx2d.fillStyle = "rgba(88,64,40,0.8)";
      _C.ctx2d.fillRect(L, Y, 1.2, Math.min(1.05, bt - Y + 0.05));
      _C.ctx2d.fillRect(L + Wd - 1.2, Y, 1.2, Math.min(1.05, bt - Y + 0.05));
    }
    if (hh > 8) {
      _C.ctx2d.fillStyle = "rgba(84,60,36,0.85)";
      _C.ctx2d.fillRect(x0 + 14, tp, x1 - x0 - 28, 1.2);
    }
    const sheets = Math.max(1, Math.min(6, Math.round(Math.max(1, N))));
    for (let q = 1; q <= sheets; q++) {
      const Y = bt - q * Math.max(3, (hh - 12) / (sheets + 1));
      if (Y < tp + 6) continue;
      _C.ctx2d.fillStyle = "rgba(118,90,58,0.5)";
      _C.ctx2d.fillRect(x0 + 3, Y, x1 - x0 - 6, 1);
      _C.ctx2d.fillStyle = "rgba(255,246,228,0.35)";
      _C.ctx2d.fillRect(x0 + 3, Y + 1, x1 - x0 - 6, 0.8);
    }
    _C.ctx2d.fillStyle = "rgba(78,56,34,0.75)";
    _C.ctx2d.fillRect(x0, bt - 1.2, x1 - x0, 1.4);
  }

function AVhumpTop(N) {
    const P = Math.min(1, N),
      G = Math.min(1, Math.max(0, (N - 1) / 6));
    return _C.AV.hb - (62 + 8 * G) * P;
  }

function AVrings() {
    return;
    const rm = AVringMask(_C.j.album_flip);
    rm && _C.ctx2d.drawImage(rm, 0, 0, _C.S, _C.X);
  }

function v122Es(x) {
    return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  }

function AVbImg(img, al, N) {
    const sh = AVB.s;
    if (!sh.complete || !sh.naturalWidth || al <= 0) return;
    N = N == null ? 1 : N;
    if (N <= 0.02) return;
    const h = _C.AV.k,
      L = _C.AV.page[0] * h,
      Wd = (_C.AV.page[2] - _C.AV.page[0]) * h,
      H = (Wd * sh.naturalHeight) / sh.naturalWidth,
      B0 = 55.8,
      dy = -0.75,
      n = Math.min(N, 18),
      full = Math.floor(n + 1e-6),
      fr = n - full;
    _C.ctx2d.save();
    _C.ctx2d.imageSmoothingEnabled = !0;
    const put = (i, al2) => {
      if (al2 <= 0) return;
      const prev = _C.ctx2d.globalAlpha;
      _C.ctx2d.globalAlpha = prev * Math.min(1, al2);
      const bt = B0 + dy * i;
      _C.ctx2d.drawImage(sh, L, bt - H, Wd, H);
      _C.ctx2d.globalAlpha = prev;
    };
    for (let i = 0; i < full; i++) put(i, al);
    if (fr > 1e-4) put(full, al * fr);
    _C.ctx2d.restore();
  }

function AVR() {
    return;
    const g = AVB.r;
    if (!g.complete || !g.naturalWidth) return;
    const ry = _C.X / 512;
    _C.ctx2d.save();
    _C.ctx2d.imageSmoothingEnabled = !0;
    _C.ctx2d.drawImage(g, 0, 40 * ry, _C.S, 44 * ry);
    _C.ctx2d.restore();
  }

function AVhump(N, src, noRing) {
    if (N > 0.02) {
      _C.ctx2d.save();
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.28)";
      _C.ctx2d.fillRect(_C.AV.page[0] * _C.AV.k + 2, _C.AV.hb, (_C.AV.page[2] - _C.AV.page[0]) * _C.AV.k - 4, 2);
      _C.ctx2d.restore();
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
    _C.uiHitboxes.cards = [];
    const f = Math.PI * (n ? t : 1 - t),
      u = Math.cos(f),
      d = Math.sin(f),
      h = _C.AV.k,
      y = _C.AV.page[0] * h,
      x = (_C.AV.page[2] - _C.AV.page[0]) * h,
      g = _C.AV.page[1] * h,
      b = _C.AV.page[3] * h - g,
      m = _C.It.width / _C.S,
      k = _C.It.height / _C.X;
    const nb = n ? e.from : e.to;
    AVhump(nb, s, !0);
    if (u > 0) {
      const v = g + b * u,
        A = _C.ctx2d.createLinearGradient(0, v, 0, v + 26);
      (A.addColorStop(0, "rgba(0,0,0," + (0.42 * d).toFixed(3) + ")"),
        A.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.ctx2d.fillStyle = A),
        _C.ctx2d.fillRect(y - 2, v, x + 4, 26),
        (_C.ctx2d.fillStyle = "rgba(0,0,0," + (0.18 * d * u).toFixed(3) + ")"),
        _C.ctx2d.fillRect(y, g, x, v - g));
    }
    (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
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
        (_C.ctx2d.drawImage(i, y * m, (g + v) * k, x * m, T * k, D, W, I, z),
          d > 0.02 &&
            ((_C.ctx2d.fillStyle = "rgba(10,6,0," + (0.3 * d * (0.4 + (0.6 * v) / b)).toFixed(3) + ")"),
            _C.ctx2d.fillRect(D, W, I, z)));
      else {
        AVB.s.naturalWidth &&
          (() => {
            const sy = Math.max(0, (1 - (v + T) / b) * AVB.s.naturalHeight),
              se = Math.min(AVB.s.naturalHeight, (1 - v / b) * AVB.s.naturalHeight);
            se > sy && _C.ctx2d.drawImage(AVB.s, 0, sy, AVB.s.naturalWidth, se - sy, D, W, I, z);
          })();
      }
    }
    (_C.ctx2d.restore(), AVbtns(), (_C.uiHitboxes.cards = []));
  }

function v122FlipDraw(t) {
    const e = _C.Ur,
      n = e.dir > 0,
      TS = n && !e.drag ? 0.68 : 0.93;
    if (n && t > TS) {
      const vN = e.to,
        vP = AVpage(vN);
      ((_C.Il = vP.sec.id), (_C.uiHitboxes.cards = vP.cards), AVhump(vN, _C.j.album_flip), AVbtns());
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
    _C.uiHitboxes.cards = [];
    const f = Math.PI * (n ? t : 1 - t),
      u = Math.cos(f),
      d = Math.sin(f),
      h = _C.AV.k,
      y = _C.AV.page[0] * h,
      x = (_C.AV.page[2] - _C.AV.page[0]) * h,
      g = _C.AV.page[1] * h,
      b = _C.AV.page[3] * h - g;
    const nb = n ? e.from : e.to;
    AVhump(nb, s, !0);
    const sh = AVB.s,
      Wd = x,
      Hs = sh.naturalWidth ? (Wd * sh.naturalHeight) / sh.naturalWidth : 160,
      btT = 55.8 - 0.75 * nb,
      tpT = btT - Hs;
    const uB = u < 0 ? u : -Math.abs(u),
      topS = g + b * uB;
    (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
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
          se > sy && _C.ctx2d.drawImage(AVB.s, 0, sy, AVB.s.naturalWidth, se - sy, DD, W, II, z);
        })();
    }
    _C.ctx2d.restore();
    if (sp > 0.55) AVbImg(AVB.p, (sp - 0.55) / 0.45, nb + 1);
    (AVbtns(), (_C.uiHitboxes.cards = []));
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
    const c = (_C.AV.page[3] - _C.AV.page[1]) * _C.AV.k,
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
      (_C.Ur.dur = s ? Math.max(160, _C.AVD * (1 - l.p)) : Math.max(140, _C.AVD * 0.8 * l.p)),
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
    if (!_C.avCoverShut) albFlipHintMarkDone();
    _C.Nn = 0;
  }

function avC9Bg() {
    ((_C.ctx2d.fillStyle = "rgb(8,8,10)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8), (_C.ctx2d.imageSmoothingEnabled = !0));
    _C.ctx2d.imageSmoothingQuality = "high";
    _C.j.album_flip && _C.j.album_flip.width
      ? _C.ctx2d.drawImage(_C.j.album_flip, 0, 0, _C.S, _C.X)
      : _C.j.home_binder && _C.ctx2d.drawImage(_C.j.home_binder, _C.Zc.x, _C.Zc.y, _C.Zc.w, _C.Zc.h);
  }

/* v131 WIP cp28: one-time "flip up" hint after grabbing the 3D album in the apartment.
   Same look/timing as the window "DRAG TO LOOK AROUND" prompt. Once the cover has been flipped
   up one time, the flag below is saved and the hint never shows again (including after reload). */
const ALB_FLIP_HINT_KEY = "ydtb.albumFlipUpHintDone";
let albFlipHintDone = false;
try { albFlipHintDone = localStorage.getItem(ALB_FLIP_HINT_KEY) === "1"; } catch (_) {}
let albFlipHintT0 = 0;
function albFlipHintMarkDone() {
    if (albFlipHintDone) return;
    albFlipHintDone = true;
    try { localStorage.setItem(ALB_FLIP_HINT_KEY, "1"); } catch (_) {}
}
function albFlipHintDraw() {
    if (albFlipHintDone || !_C.avCoverShut || !window.__ydtbAlbumRoomMatch) return;
    const now = performance.now();
    if (window.__ydtbAlbumFlipHintRestart) { window.__ydtbAlbumFlipHintRestart = false; albFlipHintT0 = 0; }
    if (!albFlipHintT0) albFlipHintT0 = now;
    const age = now - albFlipHintT0;
    if (age >= 4200) return;
    const a = age > 3400 ? Math.max(0, Math.min(1, 1 - (age - 3400) / 800)) : 1;
    const g = _C.ctx2d;
    g.save();
    g.globalAlpha = a;
    const txt = "TAP OR SWIPE UP TO FLIP UP";
    /* cp29: the bundled Silkscreen Bold "W" glyph is a solid notched block, so draw W in Silkscreen Regular */
    const widths = [];
    let tw = 0;
    for (const ch of txt) {
      g.font = ch === "W" ? '7.5px "Silkscreen", monospace' : 'bold 7.5px "Silkscreen", monospace';
      const cw = g.measureText(ch).width;
      widths.push(cw);
      tw += cw;
    }
    const hw = Math.min(_C.S - 24, Math.ceil(tw + 26)), hh = 13;
    /* cp29: sit in the leather margin below the cover's bottom gold frame line (~456-465.5) and above the PACKS button (~483) */
    const hx = (_C.S - hw) * 0.5, hy = 467;
    g.fillStyle = "rgba(14,16,22,0.84)";
    g.beginPath(); g.roundRect(hx, hy, hw, hh, 5); g.fill();
    g.strokeStyle = "rgba(220,204,168,0.65)"; g.lineWidth = 1; g.stroke();
    g.fillStyle = "#f2ead8";
    g.textAlign = "center"; g.textBaseline = "middle";
    let cx = _C.S * 0.5 - tw * 0.5;
    g.textAlign = "left";
    for (let i = 0; i < txt.length; i++) {
      g.font = txt[i] === "W" ? '7.5px "Silkscreen", monospace' : 'bold 7.5px "Silkscreen", monospace';
      g.fillText(txt[i], cx, hy + hh * 0.5 + 0.5);
      cx += widths[i];
    }
    g.restore();
}

function avC9CoverScreen() {
    avC9Bg();
    const art = avC9ArtCanvas(),
      R = AVC9;
    _C.ctx2d.save();
    _C.ctx2d.shadowColor = "rgba(0,0,0,0.55)";
    _C.ctx2d.shadowBlur = 10;
    _C.ctx2d.shadowOffsetX = 2;
    _C.ctx2d.shadowOffsetY = 5;
    _C.ctx2d.fillStyle = "#3b1b0d";
    _C.ctx2d.fillRect(R.x, R.y, R.w, R.h);
    _C.ctx2d.restore();
    if (art) _C.ctx2d.drawImage(art, R.x, R.y, R.w, R.h);
    _C.uiHitboxes.cards = [];
    AVbtns();
    albFlipHintDraw();
  }

function avC9FlipDraw(t) {
    const e = _C.Ur,
      fwd = e.dir > 0,
      open = fwd ? t : 1 - t;
    const pg = AVpage(0);
    _C.Il = pg.sec.id;
    _C.uiHitboxes.cards = [];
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
        A = _C.ctx2d.createLinearGradient(0, v, 0, v + 26);
      (A.addColorStop(0, "rgba(0,0,0," + (0.42 * d).toFixed(3) + ")"),
        A.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.ctx2d.fillStyle = A),
        _C.ctx2d.fillRect(y - 2, v, x + 4, 26),
        (_C.ctx2d.fillStyle = "rgba(0,0,0," + (0.18 * d * u).toFixed(3) + ")"),
        _C.ctx2d.fillRect(y, g, x, Math.max(0, v - g)));
    } else {
      ((_C.ctx2d.fillStyle = "rgba(0,0,0," + (0.3 * d).toFixed(3) + ")"), _C.ctx2d.fillRect(y, g, x, b));
    }
    (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
    _C.ctx2d.imageSmoothingQuality = "high";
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
        if (art) _C.ctx2d.drawImage(art, 0, v * k, art.width, T * k, D, W, I, z);
        d > 0.02 &&
          ((_C.ctx2d.fillStyle = "rgba(10,6,0," + (0.3 * d * (0.4 + (0.6 * v) / b)).toFixed(3) + ")"), _C.ctx2d.fillRect(D, W, I, z));
      } else if (avC9In) {
        const sy = Math.max(0, (1 - (v + T) / b) * avC9In.height),
          se = Math.min(avC9In.height, (1 - v / b) * avC9In.height);
        se > sy && _C.ctx2d.drawImage(avC9In, 0, sy, avC9In.width, se - sy, D, W, I, z);
        ((_C.ctx2d.fillStyle = "rgba(255,220,170," + (0.1 * d).toFixed(3) + ")"), _C.ctx2d.fillRect(D, W, I, z));
      }
    }
    (_C.ctx2d.restore(), AVbtns(), (_C.uiHitboxes.cards = []));
  }
})();
