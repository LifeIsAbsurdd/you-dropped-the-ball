// Main rAF game loop, input handlers, HUD & screen dispatcher
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

_C.e6(() => {
    ((_C.sh.width = 576), (_C.sh.height = _C.j.band_base.height), (_C.t6.imageSmoothingEnabled = !1), _C.Zv());
    {
      const r = _C.xl;
      for (const p of _C.Oo) _C.B0(p.id);
      _C.B0(r);
    }
    const t = _C.$w();
    if (
      (t
        ? ((_C.B = _C.Ro(_C.lt, !1)), _C.da(), _C.N5(t), (_C.b0 = t), t.homePaused ? ((_C.Oa = !0), (_C.L = "main")) : t.inPlay && (_C.L = null))
        : _C.da(),
      _C.Ts.has("dev"))
    ) {
      const r = _C.Ts.get("dev");
      r === "packs"
        ? _C.dp()
        : r === "gamble"
          ? _C.D2()
          : r === "map" || r === "req" || r === "build" || r === "boss"
            ? _C.Ci(r)
            : _C.s0();
    }
    (document.addEventListener("visibilitychange", () => {
      document.visibilityState === "hidden" && _C.W5();
    }),
      window.addEventListener("pagehide", _C.W5));
    let e = performance.now(),
      n = 0;
    function l(r) {
      if (!_C.xh) {
        ((e = r), requestAnimationFrame(l));
        return;
      }
      ((n += Math.min(100, r - e)), (e = r));
      let p = 0;
      _C.dt = 4;
      try {
        _C.s6();
      } catch {}
      (_C.He || _C.K || _C.En || (_C.L && !(typeof _C.ba == "function" && _C.ba())) || _C.$x) && (n = 0);
      const M = performance.now();
      for (; n >= 1e3 / 60 && p < 4;) (typeof _C.ba == "function" && _C.ba() ? _C.E1() : _C.qn(), (n -= 1e3 / 60), p++);
      p === 4 && (n = 0);
      const F = performance.now();
      _C.zt();
      const V = performance.now();
      (p && (_C.Fc.step = _C.Fc.step * 0.95 + ((F - M) / p) * 0.05),
        (_C.Fc.render = _C.Fc.render * 0.95 + (V - F) * 0.05),
        _C.Fc.n++,
        requestAnimationFrame(l));
    }
    requestAnimationFrame(l);
    const o = {
        objs: () =>
          _C.Tt.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(1),
            y: +r.y.toFixed(1),
            ang: +(r.ang || 0).toFixed(3),
            gone: r.gone,
            dmg: +r.dmg.toFixed(2),
            hp: r.hp || 0,
            sc: +r.sc.toFixed(3),
            value: r.value || 0,
            cracks: r.cr.length,
            w: r.w,
            d: r.d,
            len: r.len,
            R: r.R,
            L: r.L,
            x2: r.x2,
            y2: r.y2,
            body: !!r.body,
          })),
        bumps: () => _C.ca.map((r) => ({ x: +r.x.toFixed(2), y: +r.y.toFixed(2), mv: !!r.mv, gone: !!r.gone })),
        cfg: () => JSON.parse(JSON.stringify(_C.B)),
        genLevel: _C.S5,
        genBudget: _C.k5,
        econ: _C._f,
        validateL3: _C.du,
        PIECES: _C.sl,
        LENGTHS: _C.mu,
        GEN: _C.bn,
        L3_FIXED: _C.Qd,
        levelCfg: (r, p) => _C.Ro(r, p),
        genSeed: () => _C.ks,
        info: () => ({
          level: _C.lt + 1,
          complexity: _C.K5(),
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          seed: _C.B.genSeed,
          H: _C.no,
          FY: _C.xt,
          bank: _C.Q,
          earned: _C.Ca,
          ballsLeft: _C.Kt,
          inv: [..._C.Me],
          sel: _C.ae,
          state: _C.yt,
          frame: _C.O,
          camY: _C.vt,
          stats: {
            broken: _C.R.broken || [],
            payouts: _C.R.payouts || [],
            objHits: _C.R.objHits || [],
            drops: _C.R.drops,
            spiked: _C.R.spiked || 0,
            portals: _C.R.portals || 0,
            acidObj: _C.R.acidObj || 0,
          },
        }),
        balls: () =>
          _C.Wt.map((r) => ({
            no: r.no,
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vx: +r.velocity.x.toFixed(3),
            vy: +r.velocity.y.toFixed(3),
            W: r.W || _C.B.ball.weight,
            mass: r.mass,
            heavy: !!r.heavy,
            feather: !!r.feather,
            eatA: r.eatA || 0,
            a0: r.a0 || 0,
            sc: r.sc || 1,
            flipT: r.flipT || 0,
          })),
        flights: () => _C.El.map((r) => ({ why: r.why || null, done: r.done, item: r.item })),
        putBall(r, p, M, F, V) {
          ((V = V || {}),
            (_C.yt = "aim"),
            V.heavy
              ? (_C.Me.push("heavy"), (_C.ae = "heavy"))
              : V.feather
                ? (_C.Me.push("feather"), (_C.ae = "feather"))
                : (_C.Kt++, (_C.ae = "ball")),
            _C.Fn());
          const J = _C.ge;
          return (
            _C.ot.setPosition(J, { x: r, y: p }),
            _C.ot.setVelocity(J, { x: M || 0, y: F || 0 }),
            V.x2 && ((J.x2F = _C.O), (J.x2Rest = 0)),
            J.no
          );
        },
        hitObj(r, p) {
          const M = _C.Tt[r];
          return (_C.Ls(M, p, M.x, M.y, "test"), M.dmg);
        },
        grains(r, p, M, F) {
          for (let V = 0; V < M; V++)
            _C.Kn.push({
              id: "t" + V,
              x: r + (_C._() * 2 - 1) * (F || 4),
              y: p + (_C._() * 2 - 1) * 2,
              vx: 0,
              vy: 0,
              budget: _C.$e.cells,
              life: _C.$e.life,
              dir: _C._() < 0.5 ? -1 : 1,
              water: !1,
            });
          return _C.Kn.length;
        },
        give(r, p) {
          for (let M = 0; M < (p || 1); M++) _C.Me.push(r);
          return _C.Me.length;
        },
        setObjs(r, p) {
          return ((_C.B.objs = r), p && (_C.B.bumpers = p), _C.Kl(), _C.da(), _C.Tt.length);
        },
        objR: (r) => {
          const p = _C.Tt[r];
          return p && p.body ? { min: p.body.bounds.min, max: p.body.bounds.max } : null;
        },
      },
      i = {
        WHEEL: _C.oo,
        wheelPay: _C.zu,
        devAct: _C.c0,
        enterDev: _C.Ci,
        dev: () => ({
          devMode: _C.Se,
          devMap: _C.Ue,
          devSeed: _C.Gf,
          miss: _C.B.devMiss || null,
          kinds: [..._C.U5(_C.B)],
          balls: _C.Kt,
          bank: _C.Q,
          stock: { ..._C.si },
        }),
        wheel: (r) => {
          const p = _C.Tt.filter((M) => M.k === "wheel")[r || 0];
          return p ? { x: p.x, y: p.y, busy: !!p.busy, res: p.res, q: p.q || 0, ang: +_C.Ix(p, _C.O).toFixed(3) } : null;
        },
        canv: () => ({ bgT: _C.po ? [_C.po.width, _C.po.height] : null }),
        wheelLog: () => _C.R.wheel || [],
        popShop: () => _C.R.popShop || 0,
        endUI: () => _C.Ba.map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h, label: r.label })),
      },
      c = {
        hold: (r) => {
          _C.$x = !!r;
        },
        lenK: _C.jd,
        lenCost: _C.v5,
        SKY_TR_F: _C._u,
        GOO: _C.Wc,
        BREAK_BONUS: _C.zh,
        panes: () =>
          _C.$t.map((r, p) => ({
            i: p,
            y: r.y,
            px: +(r.h * 2).toFixed(2),
            HP: r.HP,
            maxHits: _C.B.ball.weight > 0 ? Math.ceil(r.HP / _C.B.ball.weight - 1e-9) : null,
            segs: _C.Fe.filter((M) => M.pane === p && M.alive).map((M) => ({
              x0: +M.x0.toFixed(1),
              x1: +M.x1.toFixed(1),
              d: +M.damage.toFixed(3),
              left: Math.max(1, Math.ceil((r.HP - M.damage) / _C.B.ball.weight - 1e-9)),
              h: +(M.h * 2).toFixed(2),
              bh: +((M.bodies[0].bounds.max.y - M.bodies[0].bounds.min.y) * 2).toFixed(2),
            })),
          })),
        shards: () =>
          _C.ul.map((r) => ({
            x: +r.position.x.toFixed(1),
            y: +r.position.y.toFixed(1),
            vy: +r.velocity.y.toFixed(2),
            a: +r.area.toFixed(1),
            a0: r.a0 || null,
            sc: +(r.sc || 1).toFixed(3),
          })),
        moveBall: (r, p, M, F, V) => {
          const J = _C.Wt[r];
          return J ? (_C.ot.setPosition(J, { x: p, y: M }), _C.ot.setVelocity(J, { x: F || 0, y: V || 0 }), !0) : !1;
        },
        moveShard: (r, p, M) => {
          const F = _C.ul[r];
          return F ? (_C.ot.setPosition(F, { x: p, y: M }), _C.ot.setVelocity(F, { x: 0, y: 0 }), !0) : !1;
        },
        balls: () =>
          _C.Wt.map((r) => ({
            x: +r.position.x.toFixed(1),
            y: +r.position.y.toFixed(1),
            vy: +r.velocity.y.toFixed(2),
            af: r.af == null ? 1 : +r.af.toFixed(3),
            goo: r.gooF != null ? _C.O - r.gooF : null,
          })),
        carry: () => ({ ..._C.pa, inv: [..._C.pa.inv] }),
        stats: () => ({
          bonus: _C.R.bonus || [],
          thinned: _C.R.thinned || [],
          acidShards: _C.R.acidShards || 0,
          goo: _C.R.goo || 0,
          gooBlocked: _C.R.gooBlocked || 0,
          poolEat: _C.R.poolEat || null,
          dissolved: _C.R.dissolved || [],
        }),
        skyTR: () => _C.kt && { fp: _C.kt.fp, tp: _C.kt.tp, t: +((_C.Jn - _C.kt.f0) / _C.kt.dur).toFixed(3), dur: _C.kt.dur },
      },
      s = {
        setDmg: (r, p) => {
          for (const M of _C.Fe) M.pane === r && M.alive && (M.damage = p);
          return !0;
        },
        FLOAT: _C.tr,
        DMG: _C.Uo,
        speedBonus: _C.Jx,
        weak: () =>
          _C.$t.map((r, p) => ({ i: p, x: r.weakX, hits: _C.o1(p), active: r.weakX != null && _C.o1(p) >= _C.Uo.weak.minHits })),
        dstats: () => ({
          spread: _C.R.spread || [],
          fallHits: _C.R.fallHits || [],
          weakHits: _C.R.weakHits || [],
          hitLog: (_C.R.hitLog || []).map((r) => ({ layer: r.layer, add: r.add, vn: r.vn, sb: r.sb, weak: r.weak })),
        }),
        anchors: () => _C.$t.map((r, p) => ({ i: p, ax0: r.ax0, ax1: r.ax1, freeEnd: !!r.freeEnd, S: r.S })),
        floaters: () => _C.R.floaters || [],
        segs: (r) =>
          _C.Fe.filter((p) => p.pane === r && p.alive)
            .map((p) => ({ x0: +p.x0.toFixed(1), x1: +p.x1.toFixed(1), d: +p.damage.toFixed(3) }))
            .sort((p, M) => p.x0 - M.x0),
        breakAt: (r, p, M) => {
          const F = _C.$t[r],
            V = _C.Fe.find((J) => J.pane === r && J.alive && J.x0 <= p + 0.01 && J.x1 >= M - 0.01);
          return V
            ? (_C.l1(
                V,
                (p + M) / 2,
                { label: "test", position: { x: (p + M) / 2, y: F.y }, velocity: { x: 0, y: 0 } },
                { x: 0, y: 0 },
                "test",
                { a: p, b: M },
              ),
              !0)
            : !1;
        },
        floaterShards: () =>
          _C.ul
            .filter((r) => r.floater)
            .map((r) => ({
              x: +r.position.x.toFixed(1),
              y: +r.position.y.toFixed(1),
              vy: +r.velocity.y.toFixed(2),
              pane: r.pane,
            })),
      },
      f = {
        SHOT: _C.Yc,
        STICKY: _C.ua,
        SPEED: _C.C0,
        FEATHER: _C.Eo,
        SKY_TR: _C.Ia,
        SKY_TR_F: _C._u,
        POOL: _C.qi,
        HOT: _C.pi,
        objs: () =>
          _C.Tt.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(1),
            y: +r.y.toFixed(1),
            gone: r.gone,
            sticky: !!r.sticky,
            shotHits: r.shotHits || 0,
            dmg: +r.dmg.toFixed(2),
            hp: r.hp || 0,
          })),
        balls: () =>
          _C.Wt.map((r) => ({
            no: r.no,
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vx: +r.velocity.x.toFixed(3),
            vy: +r.velocity.y.toFixed(3),
            sp: +Math.hypot(r.velocity.x, r.velocity.y).toFixed(3),
            feather: !!r.feather,
            W: r.W || _C.B.ball.weight,
            mass: +r.mass.toFixed(4),
            air: r.frictionAir,
            rest: r.restitution,
            stick: r.stick ? { k: r.stick.o.k, age: _C.O - r.stick.f } : null,
            coat: r.gooCoat ? _C.O - r.gooCoat.f : null,
            af: r.af == null ? 1 : +r.af.toFixed(3),
            sc: +(r.sc || 1).toFixed(3),
            pool: r.poolF0 != null ? _C.O - r.poolF0 : null,
            dissolved: !!r.dissolved,
          })),
        stats: () => ({
          stuck: _C.R.stuck || [],
          gooFast: _C.R.gooFast || [],
          gooCoat: _C.R.gooCoat || 0,
          shotHits: _C.R.shotHits || [],
          shotStack: _C.R.shotStack || [],
          broken: _C.R.broken || [],
          poolRelay: _C.R.poolRelay || [],
          dissolved: _C.R.dissolved || [],
          ccdObj: _C.R.ccdObj || 0,
          speedCap: _C.R.speedCap || 0,
          payouts: _C.R.payouts || [],
          objHits: _C.R.objHits || [],
        }),
        hot: () => _C.pi.map((r, p) => ({ k: r, n: _C.ya(r), r: _C.F4(p) })),
        shopBox: _C.h2,
        mmMin: () => _C.Sa,
        frame: () => _C.O,
      },
      u = {
        WATERG: _C.Tl,
        MOVEP: _C.Ni,
        GEY: _C.Rl,
        SHOTG: _C.ln,
        world: () => ({ WY: _C.Ct, FY: _C.xt, H: _C.no, noWater: !!_C.B.noWater, waterH: _C.B.waterH == null ? null : _C.B.waterH }),
        panes: () =>
          _C.$t.map((r, p) => ({
            i: p,
            y: r.y,
            mv: r.mv,
            bodyY: (_C.Fe.find((M) => M.pane === p && M.alive) || { bodies: [{ position: { y: null } }] }).bodies[0]
              .position.y,
          })),
        objs: () =>
          _C.Tt.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(1),
            y: +r.y.toFixed(1),
            float: !!r.float,
            gone: r.gone,
            on: r.k === "geyser" ? _C.Qu(r) : void 0,
          })),
        geyser: () => _C.R.geyser || 0,
      },
      d = {
        wind: () => _C.Bs,
        cfgWind: () => _C.B.wind || null,
        panes: () => _C.$t.map((r) => ({ boss: !!r.boss, jack: r.jack, paid: !!r.bossPaid, y: r.y, h: r.h })),
        objs: () =>
          _C.Tt.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            gone: r.gone,
            dmg: r.dmg,
            cr: r.cr.length,
            len: r.len,
          })),
        cups: () =>
          _C.Nt.map((r) => ({ x: r.body ? +r.body.position.x.toFixed(2) : null, mv: r.mv ? r.mv.A : 0, bowl: !!r.bowl })),
        setFrame: (r) => {
          _C.O = r;
        },
        FL: _C.qo,
        floatPush: (r, p) => {
          for (const M of _C.Tt) M.float && M.body && _C.ot.setVelocity(M.body, { x: r, y: p });
        },
        cupInfo: () =>
          _C.Nt.map((r) => ({
            top: r.top,
            min0: r.min0,
            min1: r.min1,
            pays: r.body ? _C.Kc(r) : !1,
            ang: r.body ? +_C.Wr(r).toFixed(3) : null,
            bx: r.body ? +r.body.position.x.toFixed(1) : null,
          })),
        ballCup: () =>
          _C.Wt.map((r) => ({
            x: +r.position.x.toFixed(1),
            y: +r.position.y.toFixed(1),
            cup: r.cup,
            scored: !!r.scored,
            inG: !!r.inFloatG,
          })),
        floatOverlap: () => {
          const r = [];
          for (const p of _C.Tt) {
            if (!p.float || !p.body || p.gone) continue;
            const M = p.body.parts.slice(1);
            for (const F of _C.Nt)
              if (F.body)
                for (const V of F.body.parts.slice(F.body.parts.length > 1 ? 1 : 0))
                  for (const J of M) {
                    const ct = Matter.Collision.collides(J, V);
                    ct && ct.collided && r.push({ cup: _C.Nt.indexOf(F), depth: +ct.depth.toFixed(2) });
                  }
          }
          return r;
        },
        floatg: () =>
          _C.Tt.filter((r) => r.float && !r.gone && r.body).map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            ang: +r.ang.toFixed(3),
            n: r.n,
            flooded: r.flooded,
            sunkPaid: r.sunkPaid,
            vy: +r.body.velocity.y.toFixed(3),
            bottom: +(r.y + _C.ln.bot + _C.ln.t).toFixed(2),
            rim: +(r.y + _C.ln.top).toFixed(2),
            WY: _C.Ct,
            FY: _C.xt,
            mass: r.body.mass,
            mB: r.mB,
          })),
        breakPane: (r) => {
          const p = _C.Fe.find((M) => M.pane === r);
          return p ? (_C.l1(p, (p.x0 + p.x1) / 2, { label: "test" }, { x: 0, y: 6 }, "test"), !0) : !1;
        },
      },
      h = {
        JACK: _C.mc,
        WIND: _C.vs,
        SHOTG: _C.ln,
        GEY: _C.Rl,
        geyser: () =>
          _C.Tt.filter((r) => r.k === "geyser" && !r.gone).map((r) => ({
            x: r.x,
            k: +_C.Nh(r).toFixed(2),
            ramp: +_C.Bh(r).toFixed(2),
            on: _C.Qu(r),
            high: _C.At.filter((p) => p.t === "drop" && p.y < _C.Ct - 12 && Math.abs(p.x - r.x) < 20).length,
            ripMin: +Math.min(
              ...Array.from(_C.ql.slice(Math.max(0, Math.round(r.x / 2) - 6), Math.round(r.x / 2) + 7)),
            ).toFixed(2),
          })),
        canPay: () => _C.Na(),
        cupAng: () => _C.Nt.map((r) => (r.body ? +_C.Wr(r).toFixed(3) : null)),
      },
      y = {
        DEV_REQ: _C.Hn,
        MONB: _C.pe,
        ROWH: _C.hu,
        SECT: _C.pu,
        FAN: _C.Rr,
        ROTOR: _C.Df,
        mon: () =>
          _C.E
            ? {
                hp: _C.E.hp,
                t: _C.E.t.map((r) => ({
                  hp: r.hp,
                  dead: r.dead,
                  hitsTaken: r.hitsTaken || 0,
                  maxHits: r.maxHits || 3,
                  crackStage: r.crackStage || 0,
                  x: r.bodies.length ? r.bodies[r.bodies.length - 1].position.x : null,
                })),
                goo: _C.E.goo.map((r) => ({ x: r.x, y: r.y })),
                handHP: _C.E.handHP,
                dead: _C.E.dead,
                why: _C.E.why,
                lost: _C.E.lost,
                tel: _C.E.tel,
                shots: _C.E.shots,
                vuln: _C.To(),
                outF: _C.E.outF,
                hx: _C.E.hx,
                hy: _C.E.hy,
              }
            : null,
        devReq: () => _C.te,
        designLv: _C.Ra,
        fanOn: (r) => _C.Ih(_C.Tt[r]),
        skipIntro: _C.sa,
        intro: () => _C.E && _C.E.intro,
        startIntro: _C.gc,
        acid: () => _C.Kn.filter((r) => r.up).map((r) => ({ x: r.x, y: r.y, vy: r.vy })),
        splat: (r, p, M) => _C.y0({ x: r, y: p, r: _C.pe.gooR }, _C.Tt[M]),
        objAng: () => _C.Tt.map((r) => +(r.ang || 0).toFixed(3)),
        devMenu: _C.s0,
        devAct: _C.c0,
        enterDev: _C.Ci,
        monDie: _C.Bi,
        monLose: _C.Nf,
        hand: () => _C.et,
        modal: () => _C.K && _C.K.kind,
        modalAct: _C.ta,
        bossCfg: _C.pc,
        l1Design: _C.s5,
        FY: () => _C.xt,
        H: () => _C.no,
        hip: _C._h,
        setFrame: (r) => {
          _C.O = r;
        },
      },
      x = {
        menu: () => _C.L,
        setMenu: (r) => {
          _C.L = r;
        },
        picked: () => _C.Yr,
        note: () => _C.xi && _C.xi.txt,
        skipIntro: _C.sa,
        intro: () => _C.E && _C.E.intro,
        goReq: (r) => {
          _C.$o(r);
        },
        HOLE: _C.d0,
        WORM: _C.h0,
        GOLD: _C._d,
      },
      g = {
        makeAcidBalloon: _C.Qh,
        ballToAcid: _C.og,
        WORM: _C.h0,
        SHOP_ITEMS: _C.Pr,
        balloons: () =>
          _C.On.filter((r) => r.item === "acid").map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vx: +r.velocity.x.toFixed(3),
            vy: +r.velocity.y.toFixed(3),
            item: r.item,
          })),
        worms: () =>
          _C.Tt.filter((r) => r.k === "worm").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            pair: r.pair,
            gone: !!r.gone,
          })),
        tick: (r) => {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, ballsLeft: _C.Kt, state: _C.yt };
        },
      },
      b = {
        wzone: () => _C.Da,
        cfgWzone: () => (_C.B && _C.B.wzone) || null,
        ballsLeft: () => _C.Kt,
        ballHudF: () => _C.zc,
        pops: () => _C.de.slice(-8).map((r) => ({ txt: r.txt, f: r.f, big: !!r.big })),
        gooDirect: () => _C.R.gooDirect || [],
        gooSplat: () => _C.R.gooSplat || [],
        flyGoo(r, p, M, F, V) {
          const J = { x: r, y: p, vx: M, vy: F, r: _C.pe.gooR },
            ct = [];
          for (
            let mt = 0;
            mt < (V || 1) && (_C.m5(J, _C.O), ct.push({ x: +J.x.toFixed(2), y: +J.y.toFixed(2), dead: !!J.dead }), !J.dead);
            mt++
          );
          return {
            q: { x: J.x, y: J.y, dead: !!J.dead, vx: J.vx, vy: J.vy },
            path: ct,
            direct: (_C.R.gooDirect || []).slice(-1)[0] || null,
            splat: (_C.R.gooSplat || []).slice(-1)[0] || null,
          };
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, ballsLeft: _C.Kt, state: _C.yt };
        },
      },
      m = {
        placeBarrier: _C.W4,
        BAR: _C.Ns,
        PUP: _C.Jh,
        nextBoost: () => _C.Ya,
        setBoost: (r) => {
          _C.Ya = r;
        },
        buyPack: _C.Ng,
        startPackOpen: _C.Wg,
        closePackOpen: _C.Yg,
        packBank: () => _C.ht,
        setPackBank: (r) => {
          ((_C.ht = r), _C.Ee());
        },
        packHeld: () => _C._e,
        setPackHeld: (r) => {
          ((_C._e = r), _C.Ee());
        },
        packCol: () => _C.hn,
        packOpenedN: () => _C.lr,
        resetHoloFirst: () => {
          ((_C.lr = 0), _C.Ee());
        },
        rollPackCards: _C.fp,
        PACK_PRICE: _C.Gr,
        PACK_START: _C.Va,
        gooDirect: () => _C.R.gooDirect || [],
      },
      k = {
        drop: () => _C.Fn(),
        dropItem: (r) => _C.f2(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.yt,
        pups: () =>
          _C.Tt.filter((r) => r.k === "pup" || r.k === "gold" || r.k === "splitter" || r.k === "star").map((r) => ({
            k: r.k,
            typ: r.typ || null,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            gone: !!r.gone,
          })),
        balloons: () =>
          _C.On.filter((r) => r.item === "acid").map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            item: r.item,
            hit: r.hitInfo ? r.hitInfo.label : null,
            burstF: r.burstF || null,
          })),
        balls: () =>
          _C.Wt.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            label: r.label,
          })),
        pops: () => _C.de.slice(-10).map((r) => ({ txt: r.txt, f: r.f })),
        acidCells: () => _C.R.acidCells || 0,
        acidBursts: () => (_C.R.acidBursts || []).slice(),
        paneEaten: () => _C.Jo.map((r, p) => ({ i: p, eaten: r.eaten || 0 })),
        give(r) {
          _C.Me.push(r);
        },
        inv: () => _C.Me.slice(),
        setSel(r) {
          _C.ae = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, ballsLeft: _C.Kt, state: _C.yt };
        },
      },
      v = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        levelCfg: (r, p) => _C.Ro(r, p),
        designLv: _C.Ra,
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          balls: _C.B.balls,
          ballsLeft: _C.Kt,
          FY: _C.xt,
          H: _C.no,
          lengthK: _C.B.lengthK || null,
          wzone: _C.B.wzone || null,
          designN: _C.B.designN || null,
          noWater: !!_C.B.noWater,
          state: _C.yt,
          camMax: _C.wn(),
        }),
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.yt,
        balls: () =>
          _C.Wt.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vy: +r.velocity.y.toFixed(3),
          })),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, ballsLeft: _C.Kt, state: _C.yt };
        },
      },
      A = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          balls: _C.B.balls,
          ballsLeft: _C.Kt,
          FY: _C.xt,
          H: _C.no,
          lengthK: _C.B.lengthK || null,
          wzone: _C.B.wzone || null,
          designN: _C.B.designN || null,
          liveFix: !!_C.B.liveFix,
          noWater: !!_C.B.noWater,
          state: _C.yt,
        }),
        hud() {
          const r = _C.Ce[_C.lt] || { earned: 0 },
            p = r.earned || 0,
            M = _C.Xt().goal,
            F = !_C.B.boss && p >= M;
          return {
            bank: _C.Q,
            debt: _C.Xt().debt,
            have: p,
            goal: M,
            str: _C.Rt(p) + "/" + _C.Rt(M),
            haveCol: F ? "green" : "red",
            met: F,
            sBig: 2,
            sHave: 1.35,
            boss: !!_C.B.boss,
          };
        },
        setEarned(r) {
          (_C.Ce[_C.lt] || (_C.Ce[_C.lt] = {}), (_C.Ce[_C.lt].earned = r), r >= _C.Xt().goal && (_C.Ce[_C.lt].reached = !0));
        },
        starKind: () => _C.vh,
        resetStarKind() {
          _C.vh = null;
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.yt,
        balls: () =>
          _C.Wt.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vy: +r.velocity.y.toFixed(3),
          })),
        objs: () =>
          _C.Tt.filter((r) => !r.gone).map((r) => ({
            k: r.k,
            typ: r.typ || null,
            x: +r.x.toFixed(2),
            y: +(+r.y || 0).toFixed(2),
          })),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, ballsLeft: _C.Kt, state: _C.yt };
        },
      },
      T = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          bank: _C.Q,
          balls: _C.B.balls,
          FY: _C.xt,
          lengthK: _C.B.lengthK || null,
        }),
        hud() {
          const r = !_C.B.boss && _C.Q >= _C.Xt().goal;
          return {
            bank: _C.Q,
            debt: _C.Xt().debt,
            goal: _C.Xt().goal,
            str: _C.Rt(_C.Q) + "/" + _C.Rt(_C.Xt().goal),
            balCol: _C.B.boss ? null : r ? "green" : "red",
            goalCol: _C.B.boss ? null : "green",
            met: r,
            gold: _C.Rt(_C.Q),
            sBig: 2,
            sGold: 1.5,
            sLv: 1.5,
            lvTxt: (_C.B.dev ? "DEV" : "LV" + (_C.lt + 1)) + " C" + String(_C.K5().toFixed(1)).replace(".", "\xB7"),
            boss: !!_C.B.boss,
          };
        },
        setBank(r) {
          _C.Q = r;
        },
        setEarned(r) {
          (_C.Ce[_C.lt] || (_C.Ce[_C.lt] = {}), (_C.Ce[_C.lt].earned = r));
        },
        l3Tune: _C.a5,
        movingBump: () => {
          const r = [...(_C.ca || [])].slice().sort((p, M) => p.y - M.y)[0];
          return r
            ? {
                x: r.x,
                y: +r.y.toFixed(2),
                r: r.kind === "round" ? r.r : (r.len || 0) / 2,
                kind: r.kind,
                A: r.mv && r.mv.A,
                P: r.mv && r.mv.P,
              }
            : null;
        },
      },
      C = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          bank: _C.Q,
          payDebt: _C.Xt().debt,
          FY: _C.xt,
          WY: _C.Ct,
          noWater: !!_C.B.noWater,
          cupPass: !!_C.B.cupPass,
          lengthK: _C.B.lengthK || null,
          boss: !!_C.B.boss,
        }),
        hud() {
          const r = !_C.B.boss && _C.Q >= _C.ih(),
            p = _C.co(),
            M = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            F = !_C.jl() && p != null ? "DEBT " + _C.Rt(p) : "",
            V = M + (F ? "  " + F : "");
          return {
            bank: _C.Q,
            debt: p,
            goal: _C.ih(),
            str: _C.Rt(_C.Q) + "/" + _C.Rt(_C.ih()),
            balCol: _C.B.boss ? null : r ? "green" : "red",
            goalCol: _C.B.boss ? null : "green",
            met: r,
            gold: _C.Rt(_C.Q),
            sBig: 2,
            sGold: 1.5,
            sLv: _C.wt(V, 2) <= 200 ? 2 : 1.5,
            lvTxt: M,
            debtTxt: F,
            mid: V,
            hasCplx: /C\d/.test(V),
            boss: !!_C.B.boss,
            pay: _C.Rt(p),
          };
        },
        setBank(r) {
          _C.Q = r;
        },
        font: () => ({
          dot: _C.Yo["."],
          slash: _C.Yo["/"],
          dollar: _C.Yo.$,
          won: _C.Yo[_C.De],
          zero: _C.Yo[0],
          one: _C.Yo[1],
          seven: _C.Yo[7],
          eight: _C.Yo[8],
          mid: _C.Yo["\xB7"],
        }),
        textMin: () => 1.5,
        textW: _C.wt,
        textScale: _C.Tc,
        shots: () =>
          _C.Tt.filter((r) => r.k === "shot").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            float: !!r.float,
            pass: !!r.pass,
            group: r.body && r.body.collisionFilter ? r.body.collisionFilter.group : 0,
            bounds: r.body
              ? {
                  minX: +r.body.bounds.min.x.toFixed(2),
                  minY: +r.body.bounds.min.y.toFixed(2),
                  maxX: +r.body.bounds.max.x.toFixed(2),
                  maxY: +r.body.bounds.max.y.toFixed(2),
                }
              : null,
          })),
        cups: () =>
          _C.Nt.map((r) => ({
            bowl: !!r.bowl,
            value: r.value,
            group: r.body && r.body.collisionFilter ? r.body.collisionFilter.group : 0,
            bounds: r.body
              ? {
                  minX: +r.body.bounds.min.x.toFixed(2),
                  minY: +r.body.bounds.min.y.toFixed(2),
                  maxX: +r.body.bounds.max.x.toFixed(2),
                  maxY: +r.body.bounds.max.y.toFixed(2),
                }
              : null,
          })),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, state: _C.yt };
        },
      },
      H = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          goalIsDebt: _C.Xt().goal === _C.Xt().debt,
          bank: _C.Q,
          FY: _C.xt,
          WY: _C.Ct,
          boss: !!_C.B.boss,
          payState: _C._a(),
        }),
        hud() {
          const r = _C.co(),
            p = !_C.B.boss && _C.Q >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1);
          return {
            bank: _C.Q,
            debt: r,
            goal: r,
            str: _C.Rt(_C.Q) + "/" + _C.Rt(r),
            balCol: _C.B.boss ? null : p ? "green" : "red",
            debtCol: "red",
            met: p,
            gold: _C.Rt(_C.Q),
            sBig: 2,
            sGold: 1.5,
            sLv: 2,
            lvTxt: M,
            mid: M,
            hasDebtLabel: !1,
            boss: !!_C.B.boss,
            pay: _C.Rt(r),
          };
        },
        setBank(r) {
          ((_C.Q = r), _C.Ce[_C.lt] && _C.Q >= _C.co() && ((_C.Ce[_C.lt].reached = !0), (_C.Ce[_C.lt].stayed = !0)));
        },
        payState: _C._a,
        payDebt: _C.er,
        SHOT_BONUS: _C.hi,
        SHOTG: _C.ln,
        VES: _C.Hi,
        shots: () =>
          _C.Tt.filter((r) => r.k === "shot").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            float: !!r.float,
            n: r.n || 0,
            flooded: !!r.flooded,
            bonusAt: r.bonusAt || null,
            cx: r.cx,
            cy: r.cy,
            bounds: r.body
              ? {
                  minX: +r.body.bounds.min.x.toFixed(2),
                  minY: +r.body.bounds.min.y.toFixed(2),
                  maxX: +r.body.bounds.max.x.toFixed(2),
                  maxY: +r.body.bounds.max.y.toFixed(2),
                }
              : null,
          })),
        cups: () =>
          _C.Nt.map(
            (r, p) => (
              _C.Gc(r),
              {
                i: p,
                bowl: !!r.bowl,
                value: r.value,
                top: r.top,
                min0: r.min0,
                min1: r.min1,
                dead: !!r.dead,
                px: r.body ? +r.body.position.x.toFixed(2) : null,
                py: r.body ? +r.body.position.y.toFixed(2) : null,
              }
            ),
          ),
        vessels: () =>
          _C.Tt.filter((r) => r.k === "vessel" && !r.gone).map((r) => ({
            v: r.v,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
          })),
        bonuses: () => (_C.R.shotBonus || []).slice(),
        pops: () => _C.de.slice(-12).map((r) => ({ txt: r.txt, f: r.f })),
        bonusMsg: () => _C.Je && { txt: _C.Je.txt, v: _C.Je.v, f: _C.Je.f },
        bank: () => _C.Q,
        earned: () => _C.Ca,
        reached: () => !!(_C.Ce[_C.lt] && _C.Ce[_C.lt].reached),
        spawnBall(r, p) {
          const M = _C.B.ball.weight,
            F = _C.on.polygon(r, p, _C.uo.sides, _C.Et, {
              density: _C.Vi * Math.max(0.25, Math.abs(M)),
              friction: _C.uo.friction,
              frictionStatic: _C.uo.frictionStatic,
              restitution: 0.2,
              frictionAir: _C.uo.frictionAir,
              label: "ball",
            });
          return (
            _C.ot.setVelocity(F, { x: 0, y: 0 }),
            _C.ot.setAngularVelocity(F, 0),
            (F.lh = {}),
            (F.wet = !1),
            (F.restT = 0),
            (F.settleT = 0),
            (F.no = ++_C.t1),
            _C.Wt.push(F),
            _C.jt.add(_C.xe, F),
            _C.El.push({ b: F, f: _C.O, item: null, done: !1 }),
            (_C.yt = "falling"),
            { x: F.position.x, y: F.position.y, no: F.no }
          );
        },
        nestShotInBowl() {
          const r = _C.Tt.find((Ve) => Ve.k === "shot" && !Ve.gone),
            p = _C.Nt.find((Ve) => Ve.bowl && Ve.body) || _C.Nt.find((Ve) => Ve.body);
          if (!r || !r.body || !p) return null;
          _C.Gc(p);
          const M = (p.min0 + p.min1) / 2,
            F = p.top + Math.min(16, (p.d || 24) - 6),
            V = _C.Zu(p, M, F);
          (_C.ot.setAngle(r.body, 0), _C.ot.setAngularVelocity(r.body, 0));
          const J = V.x,
            ct = V.y - (_C.ln.bot - 2),
            mt = r.cx || 0,
            Ft = r.cy || 0;
          (_C.ot.setPosition(r.body, { x: J + mt, y: ct + Ft }),
            _C.ot.setVelocity(r.body, { x: 0, y: 0.2 }),
            (r.x = J),
            (r.y = ct));
          let bt = _C.Wt.find((Ve) => !Ve.dissolved);
          bt || (bt = null);
          const ce = bt ? null : this.spawnBall(J, ct);
          return (
            (bt = _C.Wt.find((Ve) => !Ve.dissolved)),
            bt && (_C.ot.setPosition(bt, { x: J, y: ct }), _C.ot.setVelocity(bt, { x: 0, y: 0 })),
            {
              shot: { x: J, y: ct },
              bowl: { x: V.x, y: V.y, top: p.top, min0: p.min0, min1: p.min1, value: p.value },
              ball: bt ? { x: bt.position.x, y: bt.position.y, no: bt.no } : null,
              made: ce,
            }
          );
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, state: _C.yt, bank: _C.Q, reached: !!(_C.Ce[_C.lt] && _C.Ce[_C.lt].reached) };
        },
      },
      I = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          debt: _C.Xt().debt,
          bank: _C.Q,
          FY: _C.xt,
          boss: !!_C.B.boss,
          BOSS_EVERY: _C.yu,
          devReq: _C.te,
          reqNames: _C.Hn.map((r) => r.name),
        }),
        hud() {
          const r = _C.co(),
            p = !_C.B.boss && _C.Q >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            F = _C.Rt(_C.Q) + "/" + _C.Rt(r) + " DEBT";
          let V = 2;
          return (
            _C.wt(F, V) > _C.S - 96 && (V = 1.5),
            {
              bank: _C.Q,
              debt: r,
              str: F,
              balCol: _C.B.boss ? null : p ? "green" : "red",
              debtCol: "red",
              met: p,
              gold: _C.Rt(_C.Q),
              sBig: V,
              sGold: 1.5,
              sLv: 2,
              lvTxt: M,
              hasDebtLabel: !0,
              boss: !!_C.B.boss,
              w: _C.wt(F, V),
            }
          );
        },
        setBank(r) {
          _C.Q = r;
        },
        plats: () =>
          _C.Tt.filter((r) => r.k === "paddle" || r.k === "slab").map((r) => ({
            k: r.k,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            x0: r.x0,
            y0: r.y0,
            len: r.len,
            tilt: r.tilt || 0,
            mv: r.mv ? { ax: r.mv.ax, A: r.mv.A, P: r.mv.P, ph: r.mv.ph } : null,
            bounds: r.body
              ? {
                  minX: +r.body.bounds.min.x.toFixed(2),
                  minY: +r.body.bounds.min.y.toFixed(2),
                  maxX: +r.body.bounds.max.x.toFixed(2),
                  maxY: +r.body.bounds.max.y.toFixed(2),
                }
              : null,
          })),
        containers: () => {
          const r = _C.Nt.filter((p) => p.body && !p.dead).map((p, M) => ({
            kind: p.bowl ? "bowl" : "cup",
            i: M,
            value: p.value,
            top: p.top,
            min0: p.min0,
            min1: p.min1,
            hx1: p.hx1,
            mx0: p.mx0,
            FY: _C.xt,
            move: !!p.mv,
          }));
          for (const p of _C.Tt)
            if (!p.gone) {
              if (p.k === "vessel") {
                const M = _C.Hi[p.v];
                r.push({
                  kind: p.v,
                  x: p.x,
                  y: p.y,
                  top: p.y + M.top,
                  minX: p.x - M.hw - M.t,
                  maxX: p.x + M.hw + M.t,
                  bot: p.y + M.bot + M.t,
                  move: !!p.mv,
                });
              }
              if (p.k === "shot") {
                const M = _C.ln;
                r.push({
                  kind: "shot",
                  x: p.x,
                  y: p.y,
                  top: p.y + M.top,
                  minX: p.x - (M.hw + M.t),
                  maxX: p.x + (M.hw + M.t),
                  bot: p.y + M.bot + M.t,
                  move: !!p.float,
                });
              }
            }
          return r;
        },
        platClearance(r) {
          const p = [],
            M = r || 72,
            F = 3.5,
            V = this.containers(),
            J = _C.Tt.filter((mt) => mt.k === "paddle" && mt.mv && !mt.gone);
          for (const mt of J) {
            const Ft = mt.mv.A || 0,
              bt = mt.mv.ax || "x",
              ce = mt.x0,
              Ve = mt.y0,
              Mo = (mt.len || 0) / 2;
            for (let Ml = 0; Ml <= M; Ml++) {
              const Mr = Math.sin((Ml / M) * Math.PI * 2),
                xs = ce + (bt === "x" ? Ft * Mr : 0),
                Yn = Ve + (bt === "y" ? Ft * Mr : 0),
                go = { minX: xs - Mo, maxX: xs + Mo, minY: Yn - F, maxY: Yn + F };
              for (const Dn of V) {
                let zl, gs, ei, Ta;
                Dn.kind === "bowl" || Dn.kind === "cup"
                  ? ((zl = Dn.mx0), (gs = Dn.hx1), (ei = Dn.top), (Ta = _C.xt))
                  : ((zl = Dn.minX), (gs = Dn.maxX), (ei = Dn.top), (Ta = Dn.bot));
                const fc = Math.min(go.maxX, gs) - Math.max(go.minX, zl),
                  Ar = Math.min(go.maxY, Ta) - Math.max(go.minY, ei),
                  yw = ei - (Yn + F);
                fc > 0 &&
                  Ar > 0 &&
                  p.push({ platY: Ve, cx: xs, cy: Yn, kind: Dn.kind, overlapX: fc, overlapY: Ar, gap: yw });
              }
            }
          }
          const ct = [];
          for (const mt of J) {
            const Ft = mt.y0,
              bt = 3.5;
            for (const ce of V) {
              const Ve = ce.top,
                Mo = (mt.len || 0) / 2,
                Ml = mt.mv.A || 0,
                Mr = mt.x0,
                xs = Mr - (mt.mv.ax === "x" ? Ml : 0) - Mo,
                Yn = Mr + (mt.mv.ax === "x" ? Ml : 0) + Mo;
              let go, Dn;
              ce.kind === "bowl" || ce.kind === "cup"
                ? ((go = ce.mx0), (Dn = ce.hx1))
                : ((go = ce.minX), (Dn = ce.maxX));
              const zl = Math.min(Yn, Dn) - Math.max(xs, go);
              zl > 0 &&
                ct.push({
                  kind: ce.kind,
                  platY: Ft,
                  contTop: Ve,
                  gap: +(Ve - (Ft + bt)).toFixed(2),
                  xOver: +zl.toFixed(2),
                });
            }
          }
          return {
            hits: p,
            minGap: ct.length ? Math.min(...ct.map((mt) => mt.gap)) : null,
            gaps: ct,
            platY: J.map((mt) => +mt.y0.toFixed(2)),
          };
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2) }),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, state: _C.yt, camY: _C.vt };
        },
      },
      D = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        bossCfg: _C.pc,
        levelCfg: (r, p) => _C.Ro(r, p),
        info: () => ({
          level: _C.lt + 1,
          name: _C.Xt().name,
          cfgName: _C.B && _C.B.name,
          debt: _C.co(),
          cfgDebt: _C.B && _C.B.debt,
          goal: _C.Xt().goal,
          bank: _C.Q,
          FY: _C.xt,
          boss: !!_C.B.boss,
          BOSS_EVERY: _C.yu,
          devReq: _C.te,
          reqNames: _C.Hn.map((r) => r.name),
          lvl: _C.B && _C.B.lvl,
          genN: _C.B && _C.B.genSeed,
          modal: _C.K && _C.K.kind,
          state: _C.yt,
        }),
        hud() {
          const r = _C.co(),
            p = _C.Q >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            F = _C.Rt(_C.Q) + "/" + _C.Rt(r) + " DEBT";
          let V = 2;
          return (
            _C.wt(F, V) > _C.S - 96 && (V = 1.5),
            {
              bank: _C.Q,
              debt: r,
              str: F,
              balCol: _C.B.boss && _C.E && _C.E.intro ? null : p ? "green" : "red",
              debtCol: "red",
              met: p,
              gold: _C.Rt(_C.Q),
              sBig: V,
              sGold: 1.5,
              sLv: 2,
              lvTxt: M,
              hasDebtLabel: !0,
              boss: !!_C.B.boss,
              intro: !!(_C.E && _C.E.intro),
              hidden: !!(_C.E && _C.E.intro),
              w: _C.wt(F, V),
            }
          );
        },
        setBank(r) {
          ((_C.Q = r), _C.Ce[_C.lt] && _C.Q >= _C.co() && ((_C.Ce[_C.lt].reached = !0), (_C.Ce[_C.lt].stayed = !0)));
        },
        skipIntro: _C.sa,
        monDie: (r) => _C.Bi(r || "test"),
        modalAct: _C.ta,
        payDebt: _C.er,
        canPay: () => _C.Na(),
        payState: () => _C._a(),
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2) }),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return {
            frame: _C.O,
            state: _C.yt,
            camY: _C.vt,
            modal: _C.K && _C.K.kind,
            level: _C.lt + 1,
            boss: !!_C.B.boss,
            dead: !!(_C.E && _C.E.dead),
          };
        },
      };
    function W(r, p) {
      p = _C.Tc(p);
      const M = 8,
        F = Math.ceil(_C.wt(r, p) * 2) + M * 2,
        V = Math.ceil((5 * p + 4) * 2) + M * 2,
        J = document.createElement("canvas");
      ((J.width = F), (J.height = V));
      const ct = J.getContext("2d");
      ((ct.fillStyle = "#000"), ct.fillRect(0, 0, F, V), ct.setTransform(2, 0, 0, 2, 0, 0));
      const mt = M / 2,
        Ft = M / 2,
        bt = 0.5,
        ce = "rgb(255,255,255)",
        Ve = [
          [-bt, 0],
          [bt, 0],
          [0, -bt],
          [0, bt],
          [-bt, -bt],
          [bt, -bt],
          [-bt, bt],
          [bt, bt],
          [0, bt * 2],
          [0, 0],
        ];
      for (let Yn = 0; Yn < Ve.length; Yn++) {
        const go = Ve[Yn][0],
          Dn = Ve[Yn][1],
          zl = Yn === Ve.length - 1;
        ct.fillStyle = zl ? ce : "#000";
        let gs = mt;
        for (const ei of r) {
          if (ei === " ") {
            gs += 3 * p;
            continue;
          }
          const Ta = _C.Yo[ei],
            fc = Ta && Ta.length === 20 ? 4 : 3;
          if (Ta)
            for (let Ar = 0; Ar < Ta.length; Ar++)
              Ta[Ar] === "1" && ct.fillRect(gs + (Ar % fc) * p + go, Ft + ((Ar / fc) | 0) * p + Dn, p, p);
          gs += (fc + 1) * p;
        }
      }
      const Mo = ct.getImageData(0, 0, F, V).data,
        Ml = [];
      for (let Yn = 0; Yn < F; Yn++) {
        let go = !1;
        for (let Dn = 0; Dn < V; Dn++) {
          const zl = (Dn * F + Yn) * 4;
          if (Mo[zl] > 200 && Mo[zl + 1] > 200 && Mo[zl + 2] > 200) {
            go = !0;
            break;
          }
        }
        Ml.push(go);
      }
      const Mr = [],
        xs = 4 * p;
      for (let Yn = 0; Yn < r.length; Yn++)
        if (r[Yn] === " ") {
          let go = Yn - 1,
            Dn = Yn + 1;
          for (; go >= 0 && r[go] === " ";) go--;
          for (; Dn < r.length && r[Dn] === " ";) Dn++;
          if (go < 0 || Dn >= r.length) continue;
          let zl = mt;
          for (let xn = 0; xn < go; xn++) zl += _C.ph(r[xn]) * p;
          const gs = _C.Yo[r[go]] && _C.Yo[r[go]].length === 20 ? 4 : 3,
            ei = zl + gs * p;
          let Ta = mt;
          for (let xn = 0; xn < Dn; xn++) Ta += _C.ph(r[xn]) * p;
          const fc = Math.round((Ft + 2.5 * p) * 2);
          let Ar = -1,
            yw = -1;
          const xw = Math.max(0, Math.floor(ei * 2) - 2),
            gw = Math.min(F - 1, Math.ceil(Ta * 2) + 2);
          for (let xn = xw; xn <= gw; xn++) Ml[xn] && (Ar = xn);
          for (let xn = gw; xn >= xw; xn--) Ml[xn];
          for (let xn = Math.floor(ei * 2); xn < F; xn++) Ml[xn];
          let Nd = -1,
            Wd = -1;
          const mw = Math.round((ei + (Ta - ei) / 2) * 2);
          for (let xn = 0; xn < mw; xn++) Ml[xn] && (Nd = xn);
          for (let xn = mw; xn < F; xn++)
            if (Ml[xn]) {
              Wd = xn;
              break;
            }
          const o5 = Wd >= 0 && Nd >= 0 ? Wd - Nd - 1 : null,
            l5 = o5 != null ? o5 / 2 : null;
          Mr.push({
            i: Yn,
            expectedWorld: xs,
            gapWorld: l5,
            gapCanvas: o5,
            lastPrev: Nd,
            firstNext: Wd,
            ok: l5 != null && Math.abs(l5 - xs) < 0.6,
          });
        }
      return {
        str: r,
        s: p,
        spaceAdv: 3,
        letterTrack: 1,
        expectedWorld: xs,
        gaps: Mr,
        allOk: Mr.length > 0 && Mr.every((Yn) => Yn.ok),
      };
    }
    const z = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        info: () => ({ level: _C.lt + 1, name: _C.Xt().name, debt: _C.co(), bank: _C.Q, boss: !!_C.B.boss }),
        hud() {
          const r = _C.co(),
            p = _C.Q >= r,
            M = _C.Rt(_C.Q) + "/" + _C.Rt(r) + " DEBT";
          let F = 2;
          _C.wt(M, F) > _C.S - 96 && (F = 1.5);
          const V = M.split("").filter((ct) => ct === " ").length,
            J = /  /.test(M);
          return {
            bank: _C.Q,
            debt: r,
            str: M,
            spaces: V,
            dbl: J,
            sBig: F,
            w: _C.wt(M, F),
            balCol: p ? "green" : "red",
            debtCol: "red",
            hasDebtLabel: !0,
            lvTxt: _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
          };
        },
        setBank(r) {
          _C.Q = r;
        },
        measure: W,
        charAdv: _C.ph,
        textW: (r, p) => _C.wt(r, p),
        hudMeasure() {
          const r = this.hud();
          return { hud: r, gaps: W(r.str, r.sBig) };
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return { frame: _C.O, state: _C.yt };
        },
      },
      q = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setTabs(r, p) {
          return (
            r != null && (_C.Do = !!r),
            p != null && (_C.Ho = !!p),
            (_C.Bo = _C.Do ? 1 : 0),
            (_C.Ea = _C.Ho ? 1 : 0),
            { tabL: _C.Do, tabR: _C.Ho, tabLK: _C.Bo, tabRK: _C.Ea }
          );
        },
        sideRects: () => _C.or().map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h, tab: !!r.tab })),
        sideCaptions: () => ({ restart: "", gear: "", shop: "", pay: ["PAY", "DEBT"] }),
        btnCaptionInk(r) {
          const p = _C.or().find((bt) => bt.act === r);
          if (!p) return null;
          const M = document.getElementById("c"),
            F = M.getContext("2d").getImageData(0, 0, 576, 1024).data,
            V = Math.round((p.x + 3) * 2),
            J = Math.round((p.x + p.w - 3) * 2),
            ct = Math.round((p.y + p.h - 9) * 2),
            mt = Math.round((p.y + p.h - 4) * 2);
          let Ft = 0;
          for (let bt = ct; bt <= mt; bt++)
            for (let ce = V; ce <= J; ce++) {
              if (ce < 0 || bt < 0 || ce >= 576 || bt >= 1024) continue;
              const Ve = (bt * 576 + ce) * 4;
              (F[Ve] + F[Ve + 1] + F[Ve + 2]) / 3 > 180 && Ft++;
            }
          return { act: r, x: p.x, y: p.y, w: p.w, h: p.h, lightPx: Ft, hasCaption: Ft > 40 };
        },
        payTextInk() {
          const r = _C.or().find((Ft) => Ft.act === "pay");
          if (!r) return null;
          const p = document.getElementById("c"),
            M = p.getContext("2d").getImageData(0, 0, 576, 1024).data,
            F = Math.round(r.x * 2),
            V = Math.round((r.x + r.w) * 2),
            J = Math.round((r.y + 4) * 2),
            ct = Math.round((r.y + 26) * 2);
          let mt = 0;
          for (let Ft = J; Ft <= ct; Ft++)
            for (let bt = F; bt <= V; bt++) {
              if (bt < 0 || Ft < 0 || bt >= 576 || Ft >= 1024) continue;
              const ce = (Ft * 576 + bt) * 4;
              (M[ce] + M[ce + 1] + M[ce + 2]) / 3 > 160 && mt++;
            }
          return { lightPx: mt, hasText: mt > 40, w: r.w, h: r.h };
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (_C.zt(), { frame: _C.O, state: _C.yt, tabL: _C.Do, tabR: _C.Ho });
        },
      },
      it = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.Q = r;
        },
        hud() {
          const r = _C.co(),
            p = _C.Q >= r,
            M = _C.Rt(_C.Q) + "/" + _C.Rt(r) + " DEBT";
          let F = 2;
          return (
            _C.wt(M, F) > _C.S - 96 && (F = 1.5),
            {
              bank: _C.Q,
              debt: r,
              str: M,
              spaces: 1,
              sBig: F,
              balCol: "green",
              debtCol: p ? "green" : "red",
              met: p,
              hasDebtLabel: !0,
              lvTxt: _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            }
          );
        },
        goto(r) {
          ((_C.L = r), (_C.w = {}), (_C.ga = null), (_C.Ut = null), r === "avatar" && (_C.Yr = _C.xl));
        },
        menu: () => _C.L,
        menuUI: () => _C.w,
        layout() {
          return {
            menu: _C.L,
            y0: _C.w._mainY0 || null,
            play: _C.w.play || null,
            hand: _C.w._hand || null,
            go: _C.w.go || null,
            titleY: _C.L === "main" ? 104 : null,
          };
        },
        setPackBank(r) {
          ((_C.ht = r), _C.Ee());
        },
        setPackHeld(r) {
          ((_C._e = r), _C.Ee());
        },
        packBank: () => _C.ht,
        packHeld: () => _C._e,
        packCol: () => _C.hn,
        uniqueN: _C.up,
        CARD_SET: _C.Ka,
        CARD_ALBUMS: _C.x1,
        PACK_ODDS: _C.N0,
        PACK_TAPS: _C.ap,
        PACK_PRICE: _C.Gr,
        PACK_START: _C.Va,
        packOpen: () =>
          _C.ye
            ? {
                phase: _C.ye.phase,
                taps: _C.ye.taps,
                need: _C.ye.need,
                added: !!_C.ye.added,
                faces: _C.ye.cards.map((r) => ({
                  id: r.id,
                  name: r.name,
                  r: r.r,
                  face: !!r.face,
                  holo: !!r.holo,
                  flavor: r.flavor,
                })),
              }
            : null,
        plant(r) {
          _C.m1 = r;
        },
        warp(r) {
          (_C.W0 == null && (_C.W0 = _C.Ua()), (_C.W0 += r));
        },
        setClock(r) {
          _C.W0 = r;
        },
        tap(r) {
          if (typeof r == "string") {
            const p = _C.w[r];
            if (!p) return !1;
            r = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
          }
          return (_C.vd(r), !0);
        },
        draw() {
          (_C.zt(), _C.L && _C.ft());
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (_C.zt(), _C.L && _C.ft(), { frame: _C.O, state: _C.yt, menu: _C.L });
        },
      },
      rt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        goBoss(r) {
          _C.Ii(r);
        },
        enterDev: _C.Ci,
        skipIntro: _C.sa,
        startIntro: _C.gc,
        DEV_REQ: _C.Hn,
        bossArenaList: _C.Er,
        levelCfg: (r, p) => _C.Ro(r, p),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (
            _C.zt(),
            {
              frame: _C.O,
              state: _C.yt,
              level: _C.lt + 1,
              name: _C.B && _C.B.name,
              boss: !!(_C.B && _C.B.boss),
              turns: _C.mo(),
              arena: _C.bs(),
              sweep: _C.yc(),
              intro: (_C.E && _C.E.intro) || null,
              camY: +_C.vt.toFixed(1),
              camMax: +_C.wn().toFixed(1),
              fy: _C.xt,
              flying: _C.Pa(),
              debt: _C.co(),
              handX: +_C.et.x.toFixed(2),
              dead: !!(_C.E && _C.E.dead),
              why: (_C.E && _C.E.why) || null,
              melt: !!(_C.E && _C.E.melt),
              vuln: !!(_C.E && _C.To()),
              modal: _C.K && _C.K.kind,
              balls: _C.B && _C.B.balls,
              ballsLeft: _C.Kt,
              sky: _C.Fl(),
              skyName: _C.E0[_C.Fl()],
              carry: _C.pa ? { balls: _C.pa.balls, inv: (_C.pa.inv || []).slice() } : null,
            }
          );
        },
        mon() {
          return _C.E
            ? {
                hp: _C.E.hp,
                hHits: _C.E.hHits,
                tHits: _C.E.tHits,
                t: _C.E.t.map((r) => ({ hp: r.hp, dead: r.dead })),
                handHP: _C.E.handHP,
                dead: !!_C.E.dead,
                why: _C.E.why,
                melt: !!_C.E.melt,
                intro: _C.E.intro || null,
                hx: +_C.E.hx.toFixed(1),
                hy: +_C.E.hy.toFixed(1),
                hr: _C.pe.hr,
                vuln: !!_C.To(),
                tel: _C.E.tel,
                fireF: _C.E.fireF,
                shield: !_C.To(),
              }
            : null;
        },
        hud() {
          const r = _C.ma();
          return {
            cfgName: _C.B && _C.B.name,
            debt: _C.co(),
            bossArena: !!(_C.B && _C.B.bossArena),
            bossTurns: !!(_C.B && _C.B.bossTurns),
            reqNames: _C.Hn.map((p) => p.name),
            arenaNames: _C.Er().map((p) => p.name),
            devReq: _C.te,
            devBoss: _C.Xe,
            fy: _C.xt,
            camMax: _C.wn(),
            redo: r,
            W: _C.S,
            handX: _C.et.x,
            handY: _C.Re,
            balls: _C.B && _C.B.balls,
            ballsLeft: _C.Kt,
            sky: _C.Fl(),
            skyName: _C.E0[_C.Fl()],
            paidMsg: _C.lo ? { from: _C.lo.from, debt: _C.lo.debt, now: _C.B && _C.B.name, carry: _C.lo.carry } : null,
          };
        },
        drop: () => _C.Fn(),
        dropItem: (r) => _C.f2(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        burstAcidAt(r, p) {
          return (
            _C.qh({ position: { x: r, y: p }, velocity: { x: 0, y: 0 }, burstV: { x: 0, y: 0 } }),
            _C.zt(),
            _C.E ? { dead: !!_C.E.dead, why: _C.E.why, melt: !!_C.E.melt } : null
          );
        },
        explodeAt(r, p) {
          return (
            _C.u2(r, p, null),
            _C.zt(),
            _C.E
              ? {
                  dead: !!_C.E.dead,
                  why: _C.E.why,
                  t: _C.E.t.map((M) => ({ hp: M.hp, dead: M.dead })),
                  blockF: _C.E.blockF,
                  vuln: !!_C.To(),
                }
              : null
          );
        },
        setVuln(r) {
          if (_C.E) return (r ? ((_C.E.tel = -1), (_C.E.fireF = -99)) : ((_C.E.tel = _C.O), (_C.E.fireF = _C.O)), _C.zt(), { vuln: !!_C.To() });
        },
        setBank(r) {
          _C.Q = r | 0;
        },
        setBallsLeft(r) {
          _C.Kt = r | 0;
        },
        payDebt: () => _C.er(),
        pack: {
          give(r) {
            return ((_C._e += r || 1), _C.Ee(), _C._e);
          },
          plant(r) {
            _C.m1 = r;
          },
          start() {
            return _C.Wg();
          },
          state() {
            const r = _C.ye;
            return r
              ? {
                  phase: r.phase,
                  taps: r.taps,
                  need: r.need,
                  added: !!r.added,
                  cards: r.cards.map((p) => ({
                    id: p.id,
                    name: p.name,
                    r: p.r,
                    holo: !!p.holo,
                    face: !!p.face,
                    flavor: p.flavor || null,
                  })),
                  box: _C.w.packBox || null,
                }
              : null;
          },
          col() {
            return _C.hn.map((r) => ({ id: r.id, name: r.name, r: r.r, holo: !!r.holo, album: r.album }));
          },
          counts(r) {
            return { n: _C.Hg(r), holo: _C.fk(r) };
          },
          holos() {
            return _C.Bg().map((r) => ({ id: r.id, n: r.n, name: r.name }));
          },
          setCol(r) {
            ((_C.hn = r || []), _C.Ee());
          },
          show(r) {
            return (_C.S1(r), _C.zt(), !!_C.Ut);
          },
          pop() {
            return _C.Ut
              ? { name: _C.Ut.card.name, id: _C.Ut.card.id, holo: !!_C.Ut.card.holo, flavor: _C.Ut.card.flavor || "" }
              : null;
          },
          closePop() {
            ((_C.Ut = null), _C.zt());
          },
          goShop() {
            return ((_C.L = "pack"), (_C.Ut = null), _C.zt(), _C.L);
          },
          goAlbums() {
            return ((_C.L = "albums"), (_C.Il = null), (_C.Ut = null), _C.zt(), _C.L);
          },
          goAlbum(r) {
            return ((_C.Il = r), (_C.L = "albumView"), (_C.Ut = null), _C.zt(), { menu: _C.L, albumSel: _C.Il });
          },
          menu: () => _C.L,
          now(r) {
            return (r != null && (_C.W0 = r), _C.Ua());
          },
          flip: (r) => _C.Qg(r),
          burst: () => _C.hp(),
          commit: () => _C._g(),
          ui: () => _C.w,
        },
      },
      pt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        goBoss(r) {
          _C.Ii(r);
        },
        enterDev: _C.Ci,
        skipIntro: _C.sa,
        startIntro: _C.gc,
        DEV_REQ: _C.Hn,
        bossArenaList: _C.Er,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (
            _C.zt(),
            {
              frame: _C.O,
              state: _C.yt,
              level: _C.lt + 1,
              name: _C.B && _C.B.name,
              boss: !!(_C.B && _C.B.boss),
              turns: _C.mo(),
              arena: _C.bs(),
              sweep: _C.yc(),
              intro: (_C.E && _C.E.intro) || null,
              camY: +_C.vt.toFixed(1),
              camMax: +_C.wn().toFixed(1),
              fy: _C.xt,
              flying: _C.Pa(),
              debt: _C.co(),
              handX: +_C.et.x.toFixed(2),
              dead: !!(_C.E && _C.E.dead),
              why: (_C.E && _C.E.why) || null,
              melt: !!(_C.E && _C.E.melt),
              vuln: !!(_C.E && _C.To()),
              modal: _C.K && _C.K.kind,
            }
          );
        },
        mon() {
          return _C.E
            ? {
                hp: _C.E.hp,
                hHits: _C.E.hHits,
                tHits: _C.E.tHits,
                t: _C.E.t.map((r) => ({ hp: r.hp, dead: r.dead })),
                handHP: _C.E.handHP,
                dead: !!_C.E.dead,
                why: _C.E.why,
                melt: !!_C.E.melt,
                intro: _C.E.intro || null,
                hx: +_C.E.hx.toFixed(1),
                hy: +_C.E.hy.toFixed(1),
                hr: _C.pe.hr,
                vuln: !!_C.To(),
                tel: _C.E.tel,
                fireF: _C.E.fireF,
                shield: !_C.To(),
              }
            : null;
        },
        hud() {
          const r = _C.ma();
          return {
            cfgName: _C.B && _C.B.name,
            debt: _C.co(),
            bossArena: !!(_C.B && _C.B.bossArena),
            bossTurns: !!(_C.B && _C.B.bossTurns),
            reqNames: _C.Hn.map((p) => p.name),
            arenaNames: _C.Er().map((p) => p.name),
            devReq: _C.te,
            devBoss: _C.Xe,
            fy: _C.xt,
            camMax: _C.wn(),
            redo: r,
            W: _C.S,
            handX: _C.et.x,
            handY: _C.Re,
          };
        },
        drop: () => _C.Fn(),
        dropItem: (r) => _C.f2(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        burstAcidAt(r, p) {
          return (
            _C.qh({ position: { x: r, y: p }, velocity: { x: 0, y: 0 }, burstV: { x: 0, y: 0 } }),
            _C.zt(),
            _C.E ? { dead: !!_C.E.dead, why: _C.E.why, melt: !!_C.E.melt } : null
          );
        },
        explodeAt(r, p) {
          return (
            _C.u2(r, p, null),
            _C.zt(),
            _C.E
              ? {
                  dead: !!_C.E.dead,
                  why: _C.E.why,
                  t: _C.E.t.map((M) => ({ hp: M.hp, dead: M.dead })),
                  blockF: _C.E.blockF,
                  vuln: !!_C.To(),
                }
              : null
          );
        },
        setVuln(r) {
          if (_C.E) return (r ? ((_C.E.tel = -1), (_C.E.fireF = -99)) : ((_C.E.tel = _C.O), (_C.E.fireF = _C.O)), _C.zt(), { vuln: !!_C.To() });
        },
      },
      st = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        goBoss(r) {
          _C.Ii(r);
        },
        enterDev: _C.Ci,
        devMenu: _C.s0,
        skipIntro: _C.sa,
        DEV_REQ: _C.Hn,
        bossArenaList: _C.Er,
        isBossEntry: _C.d5,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (
            _C.zt(),
            _C.L && _C.ft(),
            {
              frame: _C.O,
              state: _C.yt,
              menu: _C.L,
              level: _C.lt + 1,
              boss: !!(_C.B && _C.B.boss),
              turns: _C.mo(),
              arena: _C.bs(),
              sweep: _C.yc(),
              turn: _C.E && _C.E.turn,
              camY: +_C.vt.toFixed(1),
              camMax: +_C.wn().toFixed(1),
              fy: _C.xt,
              flying: _C.Pa(),
              goo: (_C.E && _C.E.goo.length) || 0,
              shots: _C.E && _C.E.shots,
              banner: _C.rl && _C.rl.banner && _C.rl.banner.lab,
              devReq: _C.te,
              devBoss: _C.Xe,
              modal: _C.K && _C.K.kind,
              name: _C.B && _C.B.name,
            }
          );
        },
        mon() {
          return _C.E
            ? {
                turn: _C.E.turn,
                awaitBoss: !!_C.E.awaitBoss,
                wave: _C.E.wave ? { launched: _C.E.wave.launched, next: _C.E.wave.next, cam: _C.E.wave.cam || null } : null,
                goo: _C.E.goo.map((r) => ({
                  x: +r.x.toFixed(1),
                  y: +r.y.toFixed(1),
                  vx: +r.vx.toFixed(2),
                  vy: +r.vy.toFixed(2),
                  home: !!r.home,
                  ascent: !!r.ascent,
                  sweep: !!r.sweep,
                  spd: r.spd || null,
                  dead: !!r.dead,
                })),
                handHP: _C.E.handHP,
                shots: _C.E.shots,
                dead: !!_C.E.dead,
                intro: _C.E.intro || null,
                hx: +_C.E.hx.toFixed(1),
                hy: +_C.E.hy.toFixed(1),
                hr: _C.pe.hr,
                mouthY: +(_C.E.hy - _C.pe.hr - 6).toFixed(1),
              }
            : null;
        },
        hud() {
          const r = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            p = 2,
            M = 1.5,
            F = _C.Rt(_C.Q),
            V = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            J = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            ct = { x: 6, y: 5, w: 13 + (("X" + _C.Kt).length * 6 + 3), h: 11 },
            mt = { x: _C.Be.x, y: _C.Be.y, w: _C.Be.w, h: _C.Be.h },
            Ft =
              _C.kn && _C.kn.t != null && performance.now() - _C.kn.t < _C.o2
                ? { txt: _C.kn.txt, y: _C.B && _C.B.boss ? _C.Gd : 52, w: _C.wt(_C.kn.txt, 1.5), h: 5 * 1.5 }
                : null;
          return {
            monHud: _C.rl ? JSON.parse(JSON.stringify(_C.rl)) : null,
            lv: V,
            gold: J,
            balls: ct,
            mm: mt,
            handY: _C.Re,
            handX: _C.et.x,
            W: _C.S,
            VH: _C.X,
            FY: _C.xt,
            camMax: _C.wn(),
            cfgName: _C.B && _C.B.name,
            bossTurns: !!(_C.B && _C.B.bossTurns),
            bossArena: !!(_C.B && _C.B.bossArena),
            bossSweep: !!(_C.B && _C.B.bossSweep),
            reqNames: _C.Hn.map((bt) => bt.name),
            arenaNames: _C.Er().map((bt) => bt.name),
            hudMsg: Ft,
            devReq: _C.te,
            devBoss: _C.Xe,
          };
        },
        pops: () => _C.de.map((r) => ({ txt: r.txt, x: +r.x.toFixed(1), y: +r.y.toFixed(1), s: r.s || 1.5 })),
        modal() {
          if (!_C.K) return null;
          const r = _C.vr(_C.K);
          return {
            kind: _C.K.kind,
            lines: r.L.map((p) => p[0]),
            btns: r.Bt.map((p) => ({ lab: p[0], act: p[1] })),
            ui: (_C.pl || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h })),
          };
        },
        modalTap(r) {
          const p = _C.Z1(_C.pl, r);
          return (p && _C.ta(p.act), _C.zt(), p && p.act);
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        killBoss(r) {
          (_C.Bi(r || "test"), _C.zt());
        },
        hitHand() {
          return !_C.E || _C.E.lost
            ? null
            : (_C.E.handHP--,
              _C.E.handHits++,
              (_C.E.handHitF = _C.O),
              _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: _C.O }),
              _C.zt(),
              { y: _C.Re + _C.Hf, txt: "HIT!" });
        },
      },
      Mt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        skipIntro: _C.sa,
        DEV_REQ: _C.Hn,
        TURNATK: _C.ni,
        isTurns: _C.mo,
        isArena: _C.bs,
        isSweep: _C.yc,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (
            _C.zt(),
            {
              frame: _C.O,
              state: _C.yt,
              level: _C.lt + 1,
              boss: !!(_C.B && _C.B.boss),
              turns: _C.mo(),
              arena: _C.bs(),
              sweep: _C.yc(),
              turn: _C.E && _C.E.turn,
              camY: +_C.vt.toFixed(1),
              camMax: +_C.wn().toFixed(1),
              fy: _C.xt,
              flying: _C.Pa(),
              goo: (_C.E && _C.E.goo.length) || 0,
              shots: _C.E && _C.E.shots,
              banner: _C.rl && _C.rl.banner && _C.rl.banner.lab,
            }
          );
        },
        mon() {
          return _C.E
            ? {
                turn: _C.E.turn,
                awaitBoss: !!_C.E.awaitBoss,
                wave: _C.E.wave ? { launched: _C.E.wave.launched, next: _C.E.wave.next, cam: _C.E.wave.cam || null } : null,
                goo: _C.E.goo.map((r) => ({
                  x: +r.x.toFixed(1),
                  y: +r.y.toFixed(1),
                  vx: +r.vx.toFixed(2),
                  vy: +r.vy.toFixed(2),
                  home: !!r.home,
                  ascent: !!r.ascent,
                  sweep: !!r.sweep,
                  spd: r.spd || null,
                  dead: !!r.dead,
                })),
                handHP: _C.E.handHP,
                shots: _C.E.shots,
                dead: !!_C.E.dead,
                intro: _C.E.intro || null,
                hx: +_C.E.hx.toFixed(1),
                hy: +_C.E.hy.toFixed(1),
                hr: _C.pe.hr,
                mouthY: +(_C.E.hy - _C.pe.hr - 6).toFixed(1),
              }
            : null;
        },
        hud() {
          const r = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            p = 2,
            M = 1.5,
            F = _C.Rt(_C.Q),
            V = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            J = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            ct = { x: 6, y: 5, w: 13 + (("X" + _C.Kt).length * 6 + 3), h: 11 },
            mt = { x: _C.Be.x, y: _C.Be.y, w: _C.Be.w, h: _C.Be.h };
          return {
            monHud: _C.rl ? JSON.parse(JSON.stringify(_C.rl)) : null,
            lv: V,
            gold: J,
            balls: ct,
            mm: mt,
            handY: _C.Re,
            handX: _C.et.x,
            W: _C.S,
            VH: _C.X,
            FY: _C.xt,
            camMax: _C.wn(),
            cfgName: _C.B && _C.B.name,
            bossTurns: !!(_C.B && _C.B.bossTurns),
            bossArena: !!(_C.B && _C.B.bossArena),
            bossSweep: !!(_C.B && _C.B.bossSweep),
            reqNames: _C.Hn.map((Ft) => Ft.name),
          };
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
      },
      _t = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        skipIntro: _C.sa,
        DEV_REQ: _C.Hn,
        TURNATK: _C.ni,
        isTurns: _C.mo,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (
            _C.zt(),
            {
              frame: _C.O,
              state: _C.yt,
              level: _C.lt + 1,
              boss: !!(_C.B && _C.B.boss),
              turns: _C.mo(),
              turn: _C.E && _C.E.turn,
              camY: +_C.vt.toFixed(1),
              flying: _C.Pa(),
              goo: (_C.E && _C.E.goo.length) || 0,
              shots: _C.E && _C.E.shots,
              banner: _C.rl && _C.rl.banner && _C.rl.banner.lab,
            }
          );
        },
        mon() {
          return _C.E
            ? {
                turn: _C.E.turn,
                awaitBoss: !!_C.E.awaitBoss,
                wave: _C.E.wave ? { launched: _C.E.wave.launched, next: _C.E.wave.next } : null,
                goo: _C.E.goo.map((r) => ({
                  x: +r.x.toFixed(1),
                  y: +r.y.toFixed(1),
                  vx: +r.vx.toFixed(2),
                  vy: +r.vy.toFixed(2),
                  home: !!r.home,
                  spd: r.spd || null,
                  dead: !!r.dead,
                })),
                handHP: _C.E.handHP,
                shots: _C.E.shots,
                dead: !!_C.E.dead,
                intro: _C.E.intro || null,
              }
            : null;
        },
        hud() {
          const r = _C.B.dev ? "DEV" : "LV" + (_C.lt + 1),
            p = 2,
            M = 1.5,
            F = _C.Rt(_C.Q),
            V = 2,
            J = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            ct = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            mt = { x: 6, y: 5, w: 13 + (("X" + _C.Kt).length * 6 + 3), h: 11 },
            Ft = { x: _C.Be.x, y: _C.Be.y, w: _C.Be.w, h: _C.Be.h };
          return {
            monHud: _C.rl ? JSON.parse(JSON.stringify(_C.rl)) : null,
            lv: J,
            gold: ct,
            balls: mt,
            mm: Ft,
            handY: _C.Re,
            handX: _C.et.x,
            W: _C.S,
            VH: _C.X,
            cfgName: _C.B && _C.B.name,
            bossTurns: !!(_C.B && _C.B.bossTurns),
            reqNames: _C.Hn.map((bt) => bt.name),
          };
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
      },
      se = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.L = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.Q = r;
        },
        bank: () => _C.Q,
        setBalls(r) {
          _C.Kt = Math.max(0, r | 0);
        },
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.Ee());
        },
        worth: () => _C.ht,
        PACK_START: _C.Va,
        REDO_CFG: _C.ok,
        redoPrice: _C.lk,
        redoInfo: _C.ma,
        redoUsed: () => ({ ..._C.i1 }),
        doRedo: _C.Vr,
        requestRedo: _C.m2,
        startOver: _C.b2,
        askRestart: _C.nr,
        modalAct: _C.ta,
        end() {
          _C.jh();
        },
        endState() {
          const r = _C.ma();
          return {
            state: _C.yt,
            endMsg: _C.gn ? { ..._C.gn } : null,
            modal: _C.K
              ? { kind: _C.K.kind, lines: _C.vr(_C.K).L.map((p) => p[0]), btns: _C.vr(_C.K).Bt.map((p) => [p[0], p[1], p[2]]) }
              : null,
            ui: (_C.Ba || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h, label: p.label || null })),
            modalUI: (_C.pl || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h })),
            ri: r,
            level: _C.lt + 1,
            boss: !!(_C.B && _C.B.boss),
            packBank: _C.ht,
            bank: _C.Q,
            entryBank: _C.li,
            ballsLeft: _C.Kt,
          };
        },
        endTap(r) {
          const p = _C.Z1(_C.Ba, r);
          return p
            ? (p.act === "pay" || p.act === "next"
                ? _C.Xc()
                : p.act === "redo" || p.act === "again"
                  ? _C.Vr()
                  : p.act === "startover"
                    ? _C.nr("newgame")
                    : p.act === "shop" && _C.Ws(),
              p.act)
            : null;
        },
        modalTap(r) {
          const p = _C.Z1(_C.pl, r);
          return (p && _C.ta(p.act), p && p.act);
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (_C.zt(), { frame: _C.O, state: _C.yt, end: !!_C.gn, modal: _C.K && _C.K.kind, bank: _C.Q, packBank: _C.ht, level: _C.lt + 1 });
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
        skipIntro: _C.sa,
        loseBoss(r) {
          (_C.Nf(r || "hits"), _C.zt());
        },
        killBoss(r) {
          (_C.Bi(r || "test"), _C.zt());
        },
      },
      Qe = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.nn(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.Q = r;
        },
        bank: () => _C.Q,
        openShop: _C.Ws,
        closeShop: _C.u1,
        shopTap: _C.xg,
        goto(r) {
          ((_C.L = r), (_C.w = {}), (_C.ga = null), (_C.Ut = null), r === "avatar" && (_C.Yr = _C.xl));
        },
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.Ee());
        },
        worth() {
          return { wallet: "packBank", key: _C._s, value: _C.ht };
        },
        layout() {
          return { menu: _C.L, worth: _C.w.worth ? { ..._C.w.worth } : null, play: _C.w.play || null, y0: _C.w._mainY0 || null };
        },
        killBoss(r) {
          return (_C.Bi(r || "test"), { dead: !!(_C.E && _C.E.dead), worthPaid: !!(_C.E && _C.E.worthPaid), packBank: _C.ht, bank: _C.Q });
        },
        skipIntro: _C.sa,
        modal() {
          return _C.K ? { kind: _C.K.kind, lines: _C.vr(_C.K).L.map((r) => r[0]), worthPaid: !!(_C.E && _C.E.worthPaid) } : null;
        },
        mon: () => (_C.E ? { dead: !!_C.E.dead, lost: !!_C.E.lost, worthPaid: !!_C.E.worthPaid, hp: _C.E.hp } : null),
        shop() {
          const r = _C.Pr.map((F) => ({ id: F.id, name: F.name, desc: F.desc, price: F.price })),
            p = _C.Lr.filter((F) => F.act === "info").map((F) => ({ id: F.id, x: F.x, y: F.y, w: F.w, h: F.h })),
            M = _C.Lr.filter((F) => F.act === "buy").map((F) => ({
              id: F.id,
              x: F.x,
              y: F.y,
              w: F.w,
              h: F.h,
              can: !!F.can,
            }));
          return {
            open: _C.He,
            pop: _C.Jl ? { ..._C.Jl } : null,
            items: r,
            info: p,
            buy: M,
            close: _C.Lr.find((F) => F.act === "close") || null,
            stock: { ..._C.si },
            laserOwned: _C.Qn,
          };
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.qn();
          return (_C.zt(), { frame: _C.O, shopOpen: _C.He, pop: !!_C.Jl, bank: _C.Q });
        },
        drop: () => _C.Fn(),
        aim(r) {
          _C.et.tx = r;
        },
      },
      qe = {
        ...rt,
        tick(r) {
          const p = rt.tick(r),
            M = _C.Dh();
          return Object.assign(p, {
            menu: _C.L,
            modal: _C.K && _C.K.kind,
            handHy: _C.Iu,
            respawnF: _C.R0,
            wzone: M && {
              ph: M.ph,
              u: +M.u.toFixed(3),
              gust: _C.B.wzone && _C.B.wzone.gust,
              pause: _C.B.wzone && _C.B.wzone.pause,
              dir: M.dir,
            },
            bonus: _C.Je && { txt: _C.Je.txt, v: _C.Je.v },
            poofs: _C.At.filter((F) => F.t === "poof").length,
          });
        },
        wzone() {
          const r = _C.Dh(),
            p = (_C.B && _C.B.wzone) || null;
          return {
            now: r && { ph: r.ph, u: +r.u.toFixed(4), dir: r.dir },
            cfg: p && { gust: p.gust, pause: p.pause, k: p.k, top: p.top, bot: p.bot },
          };
        },
        sharks() {
          return _C.Tt.filter((r) => r.k === "shark" && !r.gone).map((r) => {
            const p = _C.Uu(r, _C.O),
              M = _C.Uu(r, _C.O + 1);
            return {
              x: +r.x.toFixed(2),
              y: +r.y.toFixed(2),
              x0: r.x0,
              y0: r.y0,
              A: r.mv && r.mv.A,
              P: r.mv && r.mv.P,
              ph: r.mv && r.mv.ph,
              alt: !!(r.mv && r.mv.alt),
              face: r.face,
              vx: +(M.x - p.x).toFixed(4),
            };
          });
        },
        megalodons() {
          return _C.Tt.filter((r) => r.k === "megalodon").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            x0: r.x0,
            y0: r.y0,
            face: r.face,
            dmg: r.dmg,
            hp: r.hp,
            value: r.value,
            gone: !!r.gone,
            chompF: r.chompF == null ? null : r.chompF,
            cr: r.cr.length,
            img: _C.MGIMG.complete && _C.MGIMG.naturalWidth > 0,
          }));
        },
        vessels() {
          return _C.Tt.filter((r) => r.k === "vessel" && !r.gone).map((r) => ({
            v: r.v,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
            floorV: !!r.floorV,
          }));
        },
        stars() {
          return _C.Tt.filter((r) => r.k === "star").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
            gone: !!r.gone,
          }));
        },
        pups() {
          return _C.Tt.filter((r) => r.k === "pup" || r.k === "splitter" || r.k === "gold").map((r) => ({
            k: r.k,
            typ: r.typ || null,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            gone: !!r.gone,
          }));
        },
        panes() {
          return _C.$t.map((r, p) => ({ i: p, y: r.y, h: r.h, S: r.S, T: r.T, HP: r.HP, metal: !!r.metal }));
        },
        cups() {
          return _C.Nt.map((r) => ({
            x: r.cx || (r.mx0 + r.mx1) / 2,
            mx0: r.mx0,
            mx1: r.mx1,
            value: r.value,
            k: r.k,
            bowl: !!r.bowl,
          }));
        },
        objs() {
          return _C.Tt.map((r) => ({
            k: r.k,
            typ: r.typ || null,
            v: r.v || null,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value || 0,
            gone: !!r.gone,
            alt: !!(r.mv && r.mv.alt),
          }));
        },
        bonus() {
          return _C.Je && { txt: _C.Je.txt, v: _C.Je.v };
        },
        pops() {
          return _C.de.slice(-12).map((r) => ({ txt: r.txt, f: r.f }));
        },
        particles() {
          return _C.At.slice(-40).map((r) => ({ t: r.t, x: +r.x.toFixed(1), y: +r.y.toFixed(1), life: r.life }));
        },
        menuInfo() {
          return {
            menu: _C.L,
            modal: _C.K && _C.K.kind,
            back: _C.w && _C.w.back,
            playBack: _C.kv(),
            menuUI: _C.w && { play: !!_C.w.play, go: !!_C.w.go, ball: !!_C.w.ball, back: _C.w.back || null },
            bank: _C.Q,
            packBank: _C.ht,
            curLevel: _C.lt,
            name: _C.B && _C.B.name,
          };
        },
        goMain() {
          return (_C.a1(), _C.zt(), _C.L && _C.ft(), { menu: _C.L, bank: _C.Q, packBank: _C.ht, level: _C.lt + 1 });
        },
        askBack() {
          return (_C.Sv(), _C.zt(), _C.L && _C.ft(), { menu: _C.L, modal: _C.K && _C.K.kind });
        },
        designPause(r) {
          const p = _C.Ra(r);
          return p.wzone ? p.wzone.pause : null;
        },
        plantSplitter(r, p) {
          const M = {
            k: "splitter",
            x: r,
            y: p,
            i: _C.Tt.length,
            tilt: 0,
            ang: 0,
            dmg: 0,
            sc: 1,
            gone: !1,
            cr: [],
            hitT: {},
            t0: 0,
            x0: r,
            y0: p,
          };
          return (_C.Tt.push(M), _C.zt(), { x: M.x, y: M.y, r: _C.x0.r, ballR: _C.Et });
        },
        splits() {
          return {
            list: _C.R.splits || [],
            balls: _C.Wt.map((r) => ({
              no: r.no,
              x: +r.position.x.toFixed(2),
              y: +r.position.y.toFixed(2),
              split: !!r.split,
              feather: !!r.feather,
            })),
          };
        },
        fireTrick() {
          return (
            _C.hl(typeof _C.hi == "number" ? _C.hi : 100, 144, 200, "TRICK SHOT! " + _C.Rt(typeof _C.hi == "number" ? _C.hi : 100)),
            _C.de.push({ txt: "TRICK SHOT! " + _C.Rt(typeof _C.hi == "number" ? _C.hi : 100), x: 144, y: 188, f: _C.O, s: 2 }),
            _C.zt(),
            _C.Je && { txt: _C.Je.txt, v: _C.Je.v }
          );
        },
        handHy: () => _C.Iu,
      },
      sn = {
        ...qe,
        tick(r) {
          const p = qe.tick(r);
          return Object.assign(p, {
            menu: _C.L,
            modal: _C.K && _C.K.kind,
            handHy: _C.Iu,
            respawnF: _C.R0,
            smoke: _C.fa.length,
            bonus: _C.Je && { txt: _C.Je.txt, v: _C.Je.v, age: _C.O - _C.Je.f },
            bonusLife: 156,
            bonusSolid: 120,
          });
        },
        rotors() {
          return _C.Tt.filter((r) => r.k === "rotor" && !r.gone).map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            len: r.len,
            ang: +(r.ang || 0).toFixed(3),
            w: r.body ? +r.body.angularVelocity.toFixed(4) : 0,
          }));
        },
        sharks() {
          return qe.sharks().map((r) => {
            const p = _C.Tt.find((M) => M.k === "shark" && M.y0 === r.y0);
            return Object.assign(r, { fast: (p && p.mv && p.mv.fast) || 3, P: p && p.mv && p.mv.P });
          });
        },
        megalodons() {
          return qe.megalodons();
        },
        smoke() {
          return { n: _C.fa.length, cover: _C.fa.some((r) => r.life / r.max > 0.4), handY: _C.Re, handX: _C.et.x };
        },
        inGameBack() {
          return { drawn: !1, onPlayBack: typeof _C.Zx == "function" && _C.Zx({ x: 24, y: 11 }) };
        },
        menuInfo: qe.menuInfo,
      },
      to = {
        ...sn,
        tick(r) {
          const p = sn.tick(r);
          return Object.assign(p, {
            menu: _C.L,
            modal: _C.K && _C.K.kind,
            state: _C.yt,
            intro: (_C.E && _C.E.intro) || null,
            smoke: _C.fa.length,
            respawnF: _C.R0,
            blockMelt: (_C.R.blockMelt || []).length,
            vuln: !!(_C.E && typeof _C.To == "function" && _C.To()),
          });
        },
        balls() {
          return _C.Wt.map((r) => ({
            no: r.no,
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vx: +r.velocity.x.toFixed(4),
            vy: +r.velocity.y.toFixed(4),
            heavy: !!r.heavy,
            feather: !!r.feather,
            dissolved: !!r.dissolved,
            acidGone: !!r.acidGone,
          }));
        },
        pops() {
          return typeof sn.pops == "function" ? sn.pops() : _C.de.slice(-12).map((r) => ({ txt: r.txt, f: r.f }));
        },
        fizz() {
          return _C.At.filter((r) => r.t === "fizz" || r.t === "smoke" || r.t === "skin").length;
        },
        giveHeavy() {
          return (_C.Me.push("heavy"), (_C.ae = "heavy"), { inv: [..._C.Me], sel: _C.ae });
        },
        setBoost(r) {
          return ((_C.Ya = r), _C.Ya);
        },
        endIntro() {
          return (
            typeof _C.xu == "function" && _C.xu(),
            _C.zt(),
            { state: _C.yt, intro: (_C.E && _C.E.intro) || null, smoke: _C.fa.length, respawnF: _C.R0 }
          );
        },
        startIntro() {
          return (typeof _C.gc == "function" && _C.gc(), _C.zt(), { state: _C.yt, intro: (_C.E && _C.E.intro) || null });
        },
        blockMelts() {
          return (_C.R.blockMelt || []).slice();
        },
        smoke() {
          return sn.smoke ? sn.smoke() : { n: _C.fa.length };
        },
      },
      un = {
        ...to,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) typeof _C.ba == "function" && _C.ba() ? _C.E1() : _C.qn();
          return (
            _C.zt(),
            _C.L && _C.ft(),
            {
              frame: _C.ba() ? _C.Xa : _C.O,
              state: _C.yt,
              menu: _C.L,
              phase: _C.P && _C.P.phase,
              bet: _C.P && _C.P.bet,
              worth: _C.ht,
              bank: _C.Q,
              leverHit: !!(_C.P && _C.P.leverHit),
              land: _C.P && _C.P.land,
              pending: _C.P && _C.P.pending,
              result: _C.P && _C.P.result,
            }
          );
        },
        goto(r) {
          return (
            r === "slot"
              ? _C.Sp()
              : r === "plinko"
                ? _C.nf()
                : r === "roulette"
                  ? _C.lf()
                  : r === "howto"
                    ? _C.L1(_C.L === "title" || _C.L === "howto" ? _C.ff || "main" : _C.L || "main")
                    : r === "row"
                      ? (_C.mi(), (_C.P = null), (_C.L = "row"))
                      : (_C.mi(), (_C.P = null), (_C.L = r)),
            _C.L && _C.ft(),
            _C.L
          );
        },
        setBet: (r) => _C.im(r),
        drop: () => _C.P1(),
        aim(r) {
          if (_C.et) {
            const p = (_C.P && _C.P.xmin) || 14,
              M = (_C.P && _C.P.xmax) || _C.S - 14;
            _C.et.x = _C.et.tx = _C.at(r, p, M);
          }
          return _C.et && +_C.et.x;
        },
        worth: () => _C.ht,
        setWorth(r) {
          return ((_C.ht = r), _C.Ee(), _C.ht);
        },
        bank: () => _C.Q,
        setRunBank(r) {
          return ((_C.Q = r), _C.Q);
        },
        info() {
          return {
            menu: _C.L,
            worth: _C.ht,
            bank: _C.Q,
            bet: _C.P && _C.P.bet,
            phase: _C.P && _C.P.phase,
            game: _C.P && _C.P.game,
            ball: _C.Bt && {
              x: +_C.Bt.position.x.toFixed(2),
              y: +_C.Bt.position.y.toFixed(2),
              vx: +_C.Bt.velocity.x.toFixed(3),
              vy: +_C.Bt.velocity.y.toFixed(3),
            },
            reels: _C.P && _C.P.reels,
            pending: _C.P && _C.P.pending,
            land: _C.P && _C.P.land,
            muls: _C.St.muls.slice(),
            result: _C.P && _C.P.result,
            chips: _C.P && _C.P.chips ? { ..._C.P.chips } : null,
            msg: _C.Co && _C.Co.txt,
            hand: _C.et && { x: _C.et.x, tx: _C.et.tx },
            xmin: _C.P && _C.P.xmin,
            xmax: _C.P && _C.P.xmax,
            escrow: _C.P && _C.P.escrow,
            paid: _C.P && _C.P.paid,
            spin: _C.P && _C.P.spin && { t: _C.P.spin.t, land: _C.P.spin.land, idx: _C.P.spin.idx },
            leverHit: !!(_C.P && _C.P.leverHit),
          };
        },
        how() {
          (_C.L !== "howto" && _C.ft(), _C.L !== "howto" && (_C.L1(_C.L === "title" ? "title" : "main"), _C.ft()));
          const r = (_C.w.howLabs || []).map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, lines: p.lines.slice() }));
          return {
            menu: _C.L,
            from: _C.ff,
            labs: r,
            debt: _C.w.howDebt || null,
            hand: _C.w.howHand || null,
            ball: _C.w.howBall || null,
            pane: _C.w.howPane || null,
            cup: _C.w.howCup || null,
            back: _C.w.back || null,
            howtoBtn: _C.w.howto || null,
          };
        },
        closeHow: () => (_C.Vm(), _C.L && _C.ft(), _C.L),
        slotRoll: _C.O2,
        slotPayout: _C.C2,
        slotSim: _C.Gk,
        slotRtpExact: _C.fm,
        slotFinish: _C.Mp,
        SLOT_STOPS: _C.gi,
        SLOT_PAY: _C.Xs,
        ROW_BETS: _C.Us,
        plinkoSimAt: _C.dm,
        plinkoSimAll: _C.$k,
        setMuls(r) {
          return (r && r.length === _C.St.n && (_C.St.muls = r.slice()), _C.St.muls.slice());
        },
        rouAdd: _C.xm,
        rouClear: _C.gm,
        rouSpin: _C.mm,
        rouFinish: _C.Lp,
        rouSettle: _C.ar,
        rouSim: _C.tS,
        rouColor: _C.js,
        ROU_ORDER: _C.Wn,
        ROU_RED: [..._C.lm],
        seed: (r) => {
          _C.Wk(r);
        },
        PK: _C.St,
      },
      gt = {
        ...un,
        screen() {
          const r = _C.It.getBoundingClientRect();
          return {
            W: _C.S,
            VH: _C.X,
            baseW: _C.fu,
            baseH: _C.uu,
            wide: typeof _C.ja == "function" && _C.ja(),
            onWheel: typeof _C.rr == "function" && _C.rr(),
            portraitPrompt: _C.L === "roulette" && !_C.ja() && !_C.rr(),
            css: { x: r.x, y: r.y, w: r.width, h: r.height },
            fs: !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement),
            spots: (_C.w.spots || []).map((p) => ({
              key: p.key,
              x: +p.x.toFixed(2),
              y: +p.y.toFixed(2),
              w: +p.w.toFixed(2),
              h: +p.h.toFixed(2),
              lab: p.lab,
            })),
            spin: _C.P && _C.P.spin && { t: _C.P.spin.t, land: _C.P.spin.land, idx: _C.P.spin.idx, from: _C.P.spin.from, to: _C.P.spin.to },
            ang: _C.P && _C.P.ang,
            layout: _C.w.rou || null,
            result: _C.w.rouResult || null,
            wheel: _C.w.rouWheel
              ? { cx: +_C.w.rouWheel.cx.toFixed(2), cy: +_C.w.rouWheel.cy.toFixed(2), ang: _C.w.rouWheel.ang }
              : null,
            view: (_C.w.rou && _C.w.rou.view) || (_C.rr() ? "wheel" : _C.ja() ? "table" : "prompt"),
          };
        },
        how() {
          const r = un.how();
          return (
            (r.moveTip = _C.w.howMoveTip || null),
            (r.hand = _C.w.howHand || r.hand),
            (r.ball = _C.w.howBall || r.ball),
            r
          );
        },
        goto(r) {
          return (_C.L === "roulette" && r !== "roulette" && typeof _C.sr == "function" && _C.sr(), un.goto(r));
        },
        playTest(r) {
          return (
            typeof _C.sr == "function" && _C.sr(),
            (_C.L = null),
            (_C.lt = 10),
            (_C.pa = { balls: 0, inv: [], boost: null }),
            (_C.He = !1),
            (_C.K = null),
            (_C.vt = 0),
            (_C.rn = !1),
            (_C.B = {
              name: "TEST",
              lvl: 11,
              debt: 50,
              balls: 5,
              ball: { weight: 1 },
              noWater: !0,
              water: { resistance: 0 },
              layerGap: 3,
              world: { fall: 400, waterDepth: 200 },
              layers: [{ T: 1, S: 0.5 }],
              cups: [{ x: 144, scale: 1, value: 10 }],
              bumpers: [],
              objs:
                r === "conveyor"
                  ? [{ k: "conveyor", x: 144, y: 180, len: 72, belt: 1.6 }]
                  : r === "conveyors"
                    ? [
                        { k: "conveyor", x: 80, y: 160, len: 64, belt: 1.6 },
                        { k: "conveyor", x: 200, y: 200, len: 64, belt: -1.8 },
                        { k: "conveyor", x: 144, y: 240, len: 80, belt: 2 },
                        { k: "conveyor", x: 144, y: 280, len: 70, belt: -1.4 },
                      ]
                    : r === "paddle"
                      ? [{ k: "paddle", x: 144, y: 180, len: 72, mv: { ax: "x", A: 90, P: 3, ph: 0 } }]
                      : [],
            }),
            _C.da(),
            _C.zt(),
            { kind: r, objs: _C.Tt.map((M) => ({ k: M.k, x: M.x, y: M.y, len: M.len })), name: _C.B.name }
          );
        },
        profile(r) {
          r = r || 180;
          const p = new Float64Array(r);
          for (let V = 0; V < r; V++) {
            const J = performance.now();
            (_C.L ? (typeof _C.ba == "function" && _C.ba() && _C.E1(), _C.ft()) : (_C.qn(), _C.zt()), (p[V] = performance.now() - J));
          }
          const M = Array.from(p).sort((V, J) => V - J),
            F = M.reduce((V, J) => V + J, 0);
          return {
            n: r,
            mean: +(F / r).toFixed(3),
            p50: +M[r >> 1].toFixed(3),
            p95: +M[Math.min(r - 1, (r * 0.95) | 0)].toFixed(3),
            max: +M[r - 1].toFixed(3),
            min: +M[0].toFixed(3),
          };
        },
      },
      Pt = {
        ...gt,
        backs() {
          const r = _C.L === "avatar" || _C.L === "title";
          return {
            menu: _C.L,
            playFlow: r,
            topLeft: r ? _C.w.playBack || _C.qx() : null,
            back: _C.w.back || null,
            playBackDrawn: !!(r && _C.w.playBack),
          };
        },
        spinDur: () => _C.K0,
        holdMs: () => _C.Wp,
        tilt: () => ({ far: _C.cf, box: _C.ir ? { bx: _C.ir.bx, by: _C.ir.by, bw: _C.ir.bw, bh: _C.ir.bh } : null }),
        drag: () => (_C.Jt ? { key: _C.Jt.key, amt: _C.Jt.amt, x: +_C.Jt.x.toFixed(2), y: +_C.Jt.y.toFixed(2) } : null),
        spotAt: (r) => _C.zr(r),
        chipHit: (r) => _C.hm(r),
        unwarp: (r) => ({ x: +_C.Kp(r.x, r.y).toFixed(3), y: r.y }),
        warp: (r) => ({ x: +_C.fr(r.x, r.y).toFixed(3), y: r.y }),
        keyNums: _C.wm,
        join: _C.bi,
        pickUp(r) {
          if (!_C.P || !_C.P.chips || !_C.P.chips[r]) return !1;
          const p = (_C.w.spots || []).find((V) => V.key === r),
            M = p ? _C.Ep(p) : { x: 0, y: 0 },
            F = _C.Rp(M.x, M.y);
          return _C.Pp(r, F.x, F.y, null);
        },
        dropAt(r) {
          return _C.Op(r || { x: 0, y: 0 });
        },
        cancelDrag: () => (_C.af(), !_C.Jt),
        screen() {
          const r = gt.screen();
          return (
            (r.inside = (_C.w.spots || [])
              .filter((p) => p.inside)
              .map((p) => ({
                key: p.key,
                x: +p.x.toFixed(2),
                y: +p.y.toFixed(2),
                w: +p.w.toFixed(2),
                h: +p.h.toFixed(2),
              }))),
            (r.drag = _C.Jt && { key: _C.Jt.key, amt: _C.Jt.amt }),
            (r.spinDur = _C.K0),
            (r.tilt = _C.cf),
            (r.wheelNums = 38),
            r
          );
        },
        openPackLab: _C.dp,
        closePackLab: _C.Ug,
        startLabPack: _C.Kg,
        labAddPick: _C.Gg,
        labFillCards: _C.Vg,
        labSnap: _C.hk,
        packLabList: _C.qc,
        lab() {
          const r = typeof _C.qc == "function" ? _C.qc() : [];
          return {
            menu: _C.L,
            page: _C.Ie && _C.Ie.page,
            picks: ((_C.Ie && _C.Ie.picks) || []).map((p) => ({ id: p.id, holo: !!p.holo, name: p.name, r: p.r })),
            n: r.length,
            cards: _C.Ka.length,
            open: _C.ye && {
              lab: !!_C.ye.lab,
              phase: _C.ye.phase,
              added: !!_C.ye.added,
              cards: _C.ye.cards.map((p) => ({ id: p.id, holo: !!p.holo, r: p.r, name: p.name, face: !!p.face })),
            },
            gallery: (_C.w.cards || []).map((p) => ({ id: p.id, holo: !!p.holo, x: p.x, y: p.y, w: p.w, h: p.h })),
            btns: {
              open: _C.w.labOpen || null,
              back: _C.w.back || null,
              prev: _C.w.labPrev || null,
              next: _C.w.labNext || null,
              clear: _C.w.labClear || null,
              pick: _C.w.labPick || null,
            },
          };
        },
        labPage(r) {
          return (_C.Ie && (_C.Ie.page = r | 0), _C.L === "packLab" && _C.Xg(), _C.Ie && _C.Ie.page);
        },
        labClear() {
          return (_C.Ie && (_C.Ie.picks = []), { n: 0 });
        },
        hudBal() {
          return (_C.L ? _C.ft() : _C.zt(), _C.w.balHud || null);
        },
      },
      Qt = {
        ...Pt,
        cancelBall(r, p) {
          typeof _C.Xd == "function" && _C.Xd(r, p);
        },
        clash(r, p) {
          if (!_C.xe) return null;
          const M = (_C.B && _C.B.ball && _C.B.ball.weight) || 1,
            F = _C.on.polygon(r, p, _C.uo.sides, _C.Et, {
              density: _C.Vi * Math.max(0.25, Math.abs(M)),
              friction: _C.uo.friction,
              frictionStatic: _C.uo.frictionStatic,
              restitution: 0.2,
              frictionAir: _C.uo.frictionAir,
              label: "ball",
            });
          (_C.ot.setVelocity(F, { x: 0, y: 0 }),
            _C.ot.setAngularVelocity(F, 0),
            (F.lh = {}),
            (F.wet = !1),
            (F.restT = 0),
            (F.settleT = 0),
            (F.no = ++_C.t1),
            _C.Wt.push(F),
            _C.jt.add(_C.xe, F));
          const V = { x: r, y: p, vx: 0, vy: 0, r: _C.pe.gooR, f: _C.O };
          return (
            _C.E && (_C.E.goo || (_C.E.goo = []), _C.E.goo.push(V)),
            _C.Wf(V),
            _C.E && (_C.E.goo = _C.E.goo.filter((J) => !J.dead)),
            {
              ballGone: !!F.dissolved || !_C.Wt.includes(F),
              gooDead: !!V.dead,
              cancels: (_C.R.gooCancel || []).length,
              poofs: _C.At.filter((J) => J.t === "poof").length,
              why: F.eatenWhy || null,
            }
          );
        },
        cancels: () => (_C.R.gooCancel || []).slice(),
        openGambleLab: _C.D2,
        closeGambleLab: _C.Dp,
        labResetBank: _C.Am,
        labSetSlot: _C.oS,
        labSetPocket: _C.lS,
        labSetPlinko: _C.aS,
        labClearForce: _C.Rm,
        labCycleSlot: _C.Tm,
        labCyclePocket: _C.Hp,
        labCyclePlinko: _C.Bp,
        labAutoSlots: _C.Em,
        labAutoRoulette: _C.Pm,
        labAutoPlinko: _C.Om,
        labWorthSnap: _C.iS,
        gamble() {
          return {
            menu: _C.L,
            rowLab: !!_C.mn,
            labBank: _C.Dl,
            worth: _C.ht,
            force: { slot: (_C.Vt.slot || []).slice(), pocket: _C.Vt.pocket, plinko: _C.Vt.plinko },
            auto: _C.zo && { ..._C.zo, hits: _C.zo.hits ? { ..._C.zo.hits } : null, counts: _C.zo.counts ? _C.zo.counts.slice() : null },
            btns: {
              back: _C.w.back || null,
              slot: _C.w.slot || null,
              plinko: _C.w.plinko || null,
              roulette: _C.w.roulette || null,
              reset: _C.w.labReset || null,
            },
            title: "GAMBLE LAB",
          };
        },
        rouZoom: () => ({ z: _C.Dt.z, x: _C.Dt.x, y: _C.Dt.y, cx: _C.Dt.cx, cy: _C.Dt.cy, max: _C.H2, far: _C.cf }),
        rouSetZoom(r, p, M) {
          return ((_C.Dt.z = r), (_C.Dt.x = p || 0), (_C.Dt.y = M || 0), _C.Gp(), this.rouZoom());
        },
        rouResetZoom: _C.$s,
        rouPinchBy: _C.hS,
        rouPanBy: _C.pS,
        rouToTable: _C.Yp,
        rouWorldAt: _C.B2,
        wheel() {
          const r = _C.w.rouWheel || null;
          return r
            ? {
                cx: r.cx,
                cy: r.cy,
                r: r.r,
                rx0: r.rx0,
                ry0: r.ry0,
                rx1: r.rx1,
                ry1: r.ry1,
                flat: !!r.flat,
                ang: r.ang,
                ball: r.ball || null,
                nums: 38,
              }
            : (_C.L === "roulette" && typeof _C.F1 == "function" && _C.F1(), _C.w.rouWheel || null);
        },
        goGamble() {
          return (_C.D2(), _C.L === "gambleLab" && _C.Cm(), this.gamble());
        },
      },
      ke = {
        ...Qt,
        rouPickIdx: _C.Fp,
        rouArmSpin: _C.Ip,
        rouTraceSpin: _C.bm,
        rouTraceMany: _C.Jk,
        rouPickStats: _C.Qk,
        rouEase: _C.V0,
        rouCutPoly: _C.W2,
        rouPtInPoly: _C.Up,
        hqCardImg: _C.S2,
        cardHasBakedHolo: _C.jg,
        clipInfo() {
          return {
            state: _C.Ll,
            made: _C.Fg,
            ct: _C.yo ? _C.yo.currentTime : null,
            ready: _C.yo ? _C.yo.readyState : null,
            phase: _C.ye && _C.ye.phase,
            clip: !!(_C.ye && _C.ye.clip),
            skipped: !!(_C.ye && _C.ye.skipped),
          };
        },
        failVideo() {
          if (((_C.Ll = "failed"), _C.yo))
            try {
              (_C.yo.removeAttribute("src"), _C.yo.load());
            } catch {}
        },
        cardImg: _C.g1,
        cardImgStats() {
          return { made: _C.Rg, cached: _C.Ys.size, max: _C.Tg, total: Object.keys(_C.Ag).length };
        },
        cardMig() {
          return JSON.parse(JSON.stringify(_C.b1));
        },
        legacyKeyPresent() {
          try {
            return localStorage.getItem(_C.ip) != null;
          } catch {
            return !1;
          }
        },
        hqCards() {
          const r = (M) => (M && M.width ? { w: M.naturalWidth || M.width, h: M.naturalHeight || M.height } : null),
            p = (M) => {
              const F = _C.Kr(M);
              return {
                id: M,
                name: F && F.name,
                r: F && F.r,
                album: F && F.album,
                flavor: F && F.flavor,
                face: r(_C.S2(M, !1)),
                holo: r(_C.S2(M, !0)),
                baked: _C.jg(M),
              };
            };
          return {
            santa: p(1),
            hollywood: p(25),
            back: r(_C.j.cardBack),
            odds: { ..._C.N0 },
            n: _C.Ka.length,
            set: _C.Ka.map((M) => ({ id: M.id, name: M.name, r: M.r })),
          };
        },
        zeroSpots() {
          (_C.L !== "roulette" && _C.lf(), typeof _C.$s == "function" && _C.$s(), typeof _C.F1 == "function" && _C.F1());
          const r = _C.w.spots || [],
            p = r.find((V) => V.key === "n:00"),
            M = r.find((V) => V.key === "n:0"),
            F = (V) => {
              if (!V) return null;
              const J = V.poly || [],
                ct = J.reduce((bt, ce) => (!bt || ce.x < bt.x ? ce : bt), null),
                mt = { x: V.x + 2, y: V.y + 2 },
                Ft = { x: V.cx, y: V.cy };
              return {
                key: V.key,
                x: V.x,
                y: V.y,
                w: V.w,
                h: V.h,
                n: J.length,
                tip: ct,
                cut: ct && ct.x < V.x - 1,
                cornerInRect: mt.x >= V.x && mt.y >= V.y,
                cornerHit: !!(_C.zr(mt) && _C.zr(mt).key === V.key),
                cornerInPoly: !!(J.length && _C.Up(mt.x, mt.y, J)),
                bodyHit: !!(_C.zr(Ft) && _C.zr(Ft).key === V.key),
              };
            };
          return { z00: F(p), z0: F(M) };
        },
      };
    function ie(r, p, M, F) {
      F = F || {};
      const V = _C.It.getBoundingClientRect(),
        J = { clientX: V.left + (p / _C.S) * V.width, clientY: V.top + (M / _C.X) * V.height },
        ct = new PointerEvent(r, {
          bubbles: !0,
          cancelable: !0,
          pointerId: F.id || 1,
          pointerType: F.kind || "touch",
          isPrimary: (F.id || 1) === 1,
          clientX: J.clientX,
          clientY: J.clientY,
          buttons: r === "pointerup" || r === "pointercancel" ? 0 : 1,
        });
      return (_C.It.dispatchEvent(ct), { type: r, x: p, y: M, id: F.id || 1 });
    }
    const je = {
        ...ke,
        rouTableToScreen: _C.Rp,
        rouChipCenter: _C.Ep,
        rouFirePtr: ie,
        rouPocketNumRot: _C.Cp,
        rouClearHold: _C.jr,
        holdSlop: () => _C._p,
        chipHitR: () => _C.Hm,
        drag: () =>
          _C.Jt
            ? {
                key: _C.Jt.key,
                amt: _C.Jt.amt,
                x: +_C.Jt.x.toFixed(2),
                y: +_C.Jt.y.toFixed(2),
                hover: _C.Jt.hover || null,
                origin: _C.Jt.origin || null,
              }
            : null,
        hold: () => (_C.wo ? { key: _C.wo.key, x: _C.wo.x, y: _C.wo.y, id: _C.wo.id } : null),
        landingMark: () => Math.PI / 2,
        numRot: (r, p) => _C.Cp(r, p),
      },
      eo = {
        ...je,
        lsNs: () => _C.Oe,
        packStart: () => _C.Va,
        rowShut() {
          (_C.L !== "row" && (_C.L = "row"), typeof _C.Np == "function" && _C.Np());
          const r = (p) =>
            _C.w[p] && {
              x: _C.w[p].x,
              y: _C.w[p].y,
              w: _C.w[p].w,
              h: _C.w[p].h,
              lab: _C.w[p].lab || null,
              shut: !!_C.w[p].shut,
              tag: _C.w[p].tag || null,
            };
          return {
            menu: _C.L,
            slot: r("slot"),
            plinko: r("plinko"),
            roulette: r("roulette"),
            soon: _C.Co && _C.Co.txt,
            worth: _C.ht,
          };
        },
      },
      Mn = {
        ...eo,
        goLevel(r) {
          return (_C.nn((r | 0) - 1), _C.lt + 1);
        },
        doRedo: _C.Vr,
        redoInfo: _C.ma,
        goMain() {
          return ((_C.L = "main"), typeof _C.ft == "function" && _C.ft(), _C.L);
        },
        setBank(r) {
          return ((_C.Q = r), typeof _C.I5 == "function" && void 0, _C.Q);
        },
        setBallsLeft(r) {
          return ((_C.Kt = r | 0), typeof _C.xa == "function" && _C.xa(), _C.Kt);
        },
        setInv(r) {
          return ((_C.Me = Array.isArray(r) ? r.slice() : []), typeof _C.xa == "function" && _C.xa(), _C.Me.slice());
        },
        doDrop() {
          return (
            typeof _C.Fn == "function" && _C.Fn(),
            { state: _C.yt, ballsLeft: _C.Kt, flying: typeof _C.Pa == "function" ? _C.Pa() : 0 }
          );
        },
        redoCost: () => _C.Au,
        redoMax: () => _C.Pl,
        redoLeft: () => _C.Pn,
        setRedoLeft(r) {
          return ((_C.Pn = _C.at(r | 0, 0, _C.Pl)), _C.Pn);
        },
        checkLevel: () => _C.Ke + 1,
        bossesBeaten: () => _C.Vn,
        titleOf: () => _C.wc(),
        setCheck(r, p) {
          return (
            (_C.Ke = _C.at((r | 0) - 1, 0, _C.dn - 1)),
            p != null && (_C.Vn = Math.max(0, p | 0)),
            _C.vc(),
            _C.oi(),
            this.progress82()
          );
        },
        markBoss() {
          return (_C.H5(), this.progress82());
        },
        saveNow() {
          return (_C.oi(), this.progress82());
        },
        runKey: () => _C.m0,
        checkKey: () => _C.Yf,
        progress82() {
          return {
            level: _C.lt + 1,
            check: _C.Ke + 1,
            bosses: _C.Vn,
            title: _C.wc(),
            redoLeft: _C.Pn,
            redoMax: _C.Pl,
            redoCost: _C.Au,
            bank: _C.Q,
            worth: _C.ht,
            entryBank: _C.li,
            ballsLeft: _C.Kt,
            inv: [..._C.Me],
            extraBalls: _C.ci,
            nextBoost: _C.Ya,
            sel: _C.ae,
            carry: JSON.parse(JSON.stringify(_C.pa || {})),
            inPlay: !_C.L && !_C.Se,
            menu: _C.L,
            state: _C.yt,
            storedRun: localStorage.getItem(_C.m0),
            storedCheck: localStorage.getItem(_C.Yf),
          };
        },
        goProfile() {
          return ((_C.L = "profile"), typeof _C.ft == "function" && _C.ft(), this.profile());
        },
        profile() {
          return (
            _C.L !== "profile" && typeof _C.ft == "function" && ((_C.L = "profile"), _C.ft()),
            {
              menu: _C.L,
              rank: _C.w.rank || { n: _C.Vn, txt: "RANK " + _C.Vn },
              title: _C.w.title || { txt: _C.wc() },
              check: _C.w.check || { level: _C.Ke + 1, txt: "CHECKPOINT: LEVEL " + (_C.Ke + 1) },
              worth: _C.ht,
              perks: _C.w.perks || null,
              avatar: _C.w.avatar || null,
              back: _C.w.back || null,
            }
          );
        },
        goPet() {
          return ((_C.L = "pet"), typeof _C.ft == "function" && _C.ft(), this.place());
        },
        goHome() {
          return ((_C.L = "domicile"), typeof _C.ft == "function" && _C.ft(), this.place());
        },
        place() {
          return (
            (_C.L === "pet" || _C.L === "domicile") && typeof _C.ft == "function" && _C.ft(),
            {
              menu: _C.L,
              back: _C.w.back || null,
              lines: (_C.w.placeLines || []).slice(),
              title: _C.L === "pet" ? "PET SHOP" : _C.L === "domicile" ? "DOMICILE" : null,
            }
          );
        },
        startOverAtCheck() {
          return (_C.b2(), this.progress82());
        },
        acidHit(r, p) {
          return _C.g5(r, p);
        },
        destroys: () => (_C.R.gooDestroy || []).slice(),
        clashItem(r, p, M) {
          if (
            !(r === "acid" && typeof spawnAcid == "function" ? spawnAcid(p, M, 0, 0) : null) &&
            typeof dropItemAt == "function"
          ) {
            const J = _C.et && _C.et.x;
            _C.et && ((_C.et.x = p), (_C.et.tx = p));
          }
          return this._clashAt(p, M, "item", r);
        },
        _clashAt(r, p, M, F) {
          const V = { x: r, y: p, vx: 0, vy: 0, r: _C.pe.gooR, f: _C.O };
          if (M === "item") {
            let J = _C.On.find(
              (ct) => ct.item === (F || "grenade") && Math.hypot(ct.position.x - r, ct.position.y - p) < 40,
            );
            return (
              J ||
                ((J = _C.on.circle(r, p, 10, { label: "item" })),
                (J.item = F || "grenade"),
                (J.isItem = !0),
                (J.dropF = _C.O),
                _C.On.push(J),
                _C.jt.add(_C.xe, J),
                _C.ot.setPosition(J, { x: r, y: p })),
              _C.Wf(V),
              _C.E && (_C.E.goo || (_C.E.goo = []), _C.E.goo.push(V), (_C.E.goo = _C.E.goo.filter((ct) => !ct.dead))),
              {
                gooDead: !!V.dead,
                itemGone: !_C.On.includes(J) || !!J.cancelled,
                poofs: _C.At.filter((ct) => ct.t === "poof").length,
                destroys: (_C.R.gooDestroy || []).length,
                item: J && J.item,
              }
            );
          }
          return { gooDead: !!V.dead };
        },
      },
      oe = {
        ...Mn,
        home() {
          ((_C.Ae = null), (_C.L = "main"), _C.ft());
          const r = (p) =>
            _C.w[p] && {
              x: _C.w[p].x,
              y: _C.w[p].y,
              w: _C.w[p].w,
              h: _C.w[p].h,
              lab: _C.w[p].lab || null,
              shut: !!_C.w[p].shut,
              tag: _C.w[p].tag || null,
              rent: _C.w[p].rent || null,
              check: _C.w[p].check || null,
              level: _C.w[p].level || null,
              owned: !!_C.w[p].owned,
              slot: _C.w[p].slot || null,
              name: _C.w[p].name || null,
              cont: !!_C.w[p].cont,
            };
          return {
            menu: _C.L,
            hud: _C.w.hud ? { ..._C.w.hud } : null,
            worth: _C.w.worth ? { ..._C.w.worth, packBank: _C.ht } : null,
            rank: _C.w.rank || null,
            title: _C.w.title || null,
            check: _C.w.check || null,
            play: r("play"),
            profile: r("profile"),
            row: r("row"),
            pack: r("pack"),
            pet: r("pet"),
            domicile: r("domicile"),
            howto: r("howto"),
            outpost: r("outpost"),
            settings: r("settings"),
            dev: r("dev"),
            couch: r("couch"),
            owned: Object.assign({}, _C.wa),
            setOwned(p, M) {
              _C.wa[p] = !!M;
            },
          };
        },
        doorAnim() {
          return _C.Ae ? { on: !0, u: _C.Mb(), dur: _C.Ae.dur } : { on: !1, u: 0, dur: 0 };
        },
        startDoor() {
          return (_C.uy(), typeof _C.ft == "function" && _C.ft(), this.doorAnim());
        },
        skipDoor() {
          return (_C.Ae && _C.Tb(), typeof _C.ft == "function" && _C.ft(), { menu: _C.L });
        },
      },
      Io = {
        ...oe,
        frame: () => _C.O,
        menuUI: () => _C.w,
        worth: () => _C.ht,
        homeBtn() {
          const r = _C._5();
          return { x: r.x, y: r.y, w: r.w, h: r.h, lab: r.lab, shown: !1 };
        },
        openPause() {
          return (_C.Y5(), typeof _C.zt == "function" && _C.zt(), this.pause());
        },
        pause() {
          if (!_C.K || _C.K.kind !== "homePause") return null;
          const r = _C.vr(_C.K);
          return {
            kind: _C.K.kind,
            lines: r.L.map((p) => p[0]),
            btns: r.Bt.map((p) => ({ lab: p[0], act: p[1] })),
            physicsOff: !0,
          };
        },
        goHome() {
          return (
            _C.lh(),
            typeof _C.ft == "function" && _C.ft(),
            { menu: _C.L, homePaused: !!_C.Oa, level: _C.lt + 1, bank: _C.Q, ballsLeft: _C.Kt, redoLeft: _C.Pn, cont: _C.kc() }
          );
        },
        hasContinue: () => _C.kc(),
        continueRun() {
          return (
            _C.G5(),
            typeof _C.zt == "function" && _C.zt(),
            { menu: _C.L, level: _C.lt + 1, bank: _C.Q, ballsLeft: _C.Kt, redoLeft: _C.Pn }
          );
        },
        door() {
          const r = this.home();
          return r && r.play
            ? { lab: r.play.lab, check: r.play.check, level: r.play.level, cont: !!r.play.cont }
            : null;
        },
      },
      ia = {
        ...Io,
        homeFx(r) {
          return ((_C.ts = !!r), typeof _C.ft == "function" && _C.L && _C.ft(), _C.ts);
        },
        homeOwn(r, p) {
          return ((_C.wa[r] = !!p), { ..._C.wa });
        },
        homeLabels() {
          return ((_C.L = "main"), _C.ft(), (_C.w._labels || []).map((r) => ({ ...r })));
        },
        homeArt: () => JSON.parse(JSON.stringify(_C.X1)),
        homeSilReady() {
          return Object.keys(_C.X1).every((r) => !!_C.F8(_C.X1[r].img));
        },
      },
      yn = {
        ...ia,
        home() {
          _C.ro();
          const r = ia.home(),
            p = (M) =>
              _C.w[M] && {
                x: _C.w[M].x,
                y: _C.w[M].y,
                w: _C.w[M].w,
                h: _C.w[M].h,
                lab: _C.w[M].lab || null,
                owned: !!_C.w[M].owned,
                slot: _C.w[M].slot || null,
                dot: _C.w[M].dot || null,
              };
          return ((r.pc = p("pc")), (r.pack = p("pack")), (r.pet = p("pet")), (r.couch = p("couch")), r);
        },
        pc() {
          (_C.ro(), (_C.L = "pc"), _C.ft());
          const r = (p) => _C.w[p] && { x: _C.w[p].x, y: _C.w[p].y, w: _C.w[p].w, h: _C.w[p].h, lab: _C.w[p].lab || null };
          return {
            menu: _C.L,
            monitor: _C.w.monitor ? { ..._C.w.monitor } : null,
            profile: r("pcProfile"),
            rent: r("pcRent"),
            pet: r("pcPet"),
            packs: r("pcPacks"),
            row: r("pcRow"),
            settings: r("pcSet"),
            close: r("pcClose"),
            back: r("back"),
          };
        },
        packShop() {
          (_C.ro(), (_C.L = "pack"), (_C.ga = null), _C.ft());
          const r = (p) => _C.w[p] && { x: _C.w[p].x, y: _C.w[p].y, w: _C.w[p].w, h: _C.w[p].h, lab: _C.w[p].lab || null, can: _C.w[p].can };
          return {
            menu: _C.L,
            buy: r("buy"),
            open: r("open"),
            albums: r("albums"),
            back: r("back"),
            tag: _C.w.priceTag ? { ..._C.w.priceTag } : null,
            price: _C.Gr,
            worth: _C.ht,
            held: _C._e,
          };
        },
        card() {
          return _C.w.card
            ? {
                ..._C.w.card,
                open: _C.w.cardOpen ? { x: _C.w.cardOpen.x, y: _C.w.cardOpen.y, w: _C.w.cardOpen.w, h: _C.w.cardOpen.h } : null,
                close: _C.w.cardClose ? { x: _C.w.cardClose.x, y: _C.w.cardClose.y, w: _C.w.cardClose.w, h: _C.w.cardClose.h } : null,
              }
            : null;
        },
        cardKey: () => _C.io,
        menuReturn: () => _C.Le,
        modalInfo() {
          if (!_C.K) return null;
          const r = _C.vr(_C.K);
          return { kind: _C.K.kind, lines: r.L.map((p) => p[0]), btns: r.Bt.map((p) => ({ lab: p[0], act: p[1] })) };
        },
        panelHTML: () => _C.jo.innerHTML,
        panelOpen: () => _C.vl,
        side: () => _C.or().map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h })),
        stateOf: () => ({ menu: _C.L, modal: _C.K ? _C.K.kind : null, redoLeft: _C.Pn, tabL: _C.Do, level: _C.lt + 1, bank: _C.Q }),
        panelRects() {
          const r = {};
          for (const M of _C.jo.querySelectorAll(".tg")) (r.tg = r.tg || []).push(M.getBoundingClientRect().right);
          const p = [..._C.jo.querySelectorAll(".h")].map((M) => M.textContent);
          return {
            ...r,
            heads: p,
            vol: (_C.jo.querySelector("i") || {}).textContent,
            panel: _C.jo.getBoundingClientRect().toJSON(),
          };
        },
      },
      ko = {
        ...yn,
        plaque: () => (_C.w.plaque ? { ..._C.w.plaque } : null),
        ui: () => _C.w,
        toastInfo: () => (_C.Qs ? { txt: _C.Qs.txt, age: performance.now() - _C.Qs.t } : null),
        screen87(r) {
          return (
            _C.ro(),
            (_C.L = r),
            _C.ft(),
            { menu: _C.L, x: _C.w.back ? { ..._C.w.back } : null, sign: _C.w.sign ? { ..._C.w.sign } : null }
          );
        },
        leftTopTap: () => _C.oh({ x: 10, y: 10 }),
      },
      il = {
        ...ko,
        fx() {
          return _C.ee
            ? { on: !0, kind: _C.ee.kind, dir: _C.ee.dir, u: _C.ld(), dur: _C.ee.dur, from: _C.ee.from, to: _C.ee.to }
            : { on: !1, u: 1, dur: 0 };
        },
        skipFx() {
          return (_C.ee && _C.ad(), typeof _C.ft == "function" && _C.ft(), { menu: _C.L, fx: !!_C.ee });
        },
        glowBoxes: () => ({ pc: { ..._C.id }, cal: { ..._C.Rb }, cork: { ..._C.I8 }, door: { ..._C.py } }),
        panelFit() {
          const r = _C.jo.getBoundingClientRect();
          return {
            scroll: _C.jo.scrollHeight,
            client: _C.jo.clientHeight,
            open: _C.vl,
            w: r.width,
            h: r.height,
            overflow: _C.jo.scrollHeight > _C.jo.clientHeight + 1,
          };
        },
      },
      Li = {
        ...il,
        power(r) {
          return (r != null && (_C.so = !!r), typeof _C.ft == "function" && _C.L === "main" && _C.ft(), !!_C.so);
        },
        dots() {
          return (_C.L !== "main" && ((_C.L = "main"), _C.ft()), (_C.w._dots || []).map((r) => ({ ...r })));
        },
        openRestart() {
          return (_C.nr("restart"), typeof _C.zt == "function" && _C.zt(), this.modalInfo());
        },
        setRedo(r) {
          return ((_C.Pn = _C.at(r | 0, 0, _C.Pl)), _C.Pn);
        },
        setCheck(r, p) {
          return (
            (_C.Ke = _C.at((r | 0) - 1, 0, _C.dn - 1)),
            p != null && (_C.Vn = Math.max(0, p | 0)),
            _C.vc(),
            { check: _C.Ke + 1, bosses: _C.Vn }
          );
        },
        redoInfo: () => _C.ma(),
        entryBank: () => _C.li,
        check: () => _C.Ke + 1,
      },
      us = {
        ...Li,
        devMenu: () => (_C.s0(), _C.K && _C.K.kind),
        led: {
          open: () => (_C.rc(), _C.$.open),
          close: () => (_C.sc(), _C.$.open),
          state: () => ({
            open: _C.$.open,
            sel: _C.$.sel,
            tool: _C.$.tool,
            cat: _C.$.cat,
            sheet: _C.$.sheet,
            camY: _C.$.camY,
            n: _C.$.doc ? _C.$.doc.els.length : 0,
            undo: _C.$.undo.length,
            doc: _C.$.doc ? JSON.parse(JSON.stringify(_C.$.doc)) : null,
            fy: _C.$.doc ? _C.la(_C.$.doc) : null,
          }),
          place: (r, p, M) => _C.ew(r, p, M),
          move(r, p, M) {
            return (_C.lu(), _C.lw(r, p, M), _C.Aa(), _C.fn(), _C.Ul(r) && { ..._C.Ul(r) });
          },
          set: (r, p, M) => _C.au(r, p, M),
          setL: (r, p) => (_C.Of(r, p), _C.ss(_C.$.doc, r)),
          del: (r) => _C.nw(r),
          dup: (r) => _C.ow(r),
          undo: () => _C.Z4(),
          sel(r) {
            return ((_C.$.sel = r), _C.fn(), _C.$.sel);
          },
          tool(r) {
            return ((_C.$.tool = r || null), _C.fn(), _C.$.tool);
          },
          el: (r) => _C.Ul(r) && JSON.parse(JSON.stringify(_C.Ul(r))),
          exportStr: () => _C.Pf(),
          exportObj: () => _C.q4(_C.$.doc),
          importStr: (r) => _C.t5(r),
          cfg: () => _C.Rf(_C.$.doc),
          play: () => (_C.hw(), !!_C.kr),
          back: () => _C.n5(),
          playing: () => !!_C.kr,
          saveAs: (r) => _C.Bd(r),
          drafts: () => _C.Fi(),
          stored: () => localStorage.getItem(_C.Tf),
          toast: () => _C.$.msg,
          flushSave: () => (_C.Aa(!0), !0),
          view() {
            const r = _C.su();
            return { left: r.r.left, top: r.r.top, w: r.r.width, h: r.r.height, s: r.s, vh: r.vh, camY: _C.$.camY };
          },
          shapes: (r) => _C.ru(_C.Ul(r), _C.$.doc),
          types: () => Object.keys(_C.Ma),
          chips: () => JSON.parse(JSON.stringify(_C.Od)),
          fields: (r) => JSON.parse(JSON.stringify(_C.Ma[r])),
          reset() {
            return (
              (_C.$.doc = _C.Fd(_C.Cd())),
              (_C.$.undo = []),
              (_C.$.sel = null),
              (_C.$.tool = null),
              (_C.$.sheet = null),
              (_C.$.camY = 0),
              _C.Aa(!0),
              _C.fn(),
              _C.$.doc.els.length
            );
          },
        },
      },
      ds = {
        ...us,
        glass: () => ({ ..._C.Ai }),
        pcArt: () => ({ x: 0, y: 24, w: 288, h: 488 }),
        openConfirm() {
          return (_C.nr("newgame"), typeof _C.zt == "function" && _C.zt(), this.modalInfo());
        },
        openCard(r) {
          return (_C.ro(), (_C.L = "main"), (_C.io = r || "shelf"), typeof _C.ft == "function" && _C.ft(), this.card());
        },
        popFit() {
          const r = document.getElementById("wrap").getBoundingClientRect(),
            p = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height },
            M = (J) => {
              const ct = J.left + J.width / 2,
                mt = J.top + J.height / 2;
              return {
                dx: +(ct - p.x).toFixed(2),
                dy: +(mt - p.y).toFixed(2),
                w: +J.width.toFixed(2),
                h: +J.height.toFixed(2),
                cx: +ct.toFixed(2),
                cy: +mt.toFixed(2),
              };
            },
            F = (J) => {
              const ct = document.getElementById("c").getBoundingClientRect();
              return M({
                left: ct.left + (J.x / _C.S) * ct.width,
                top: ct.top + (J.y / _C.X) * ct.height,
                width: (J.w / _C.S) * ct.width,
                height: (J.h / _C.X) * ct.height,
              });
            },
            V = { wrap: p };
          if (
            (_C.vl && (V.tune = M(_C.jo.getBoundingClientRect())),
            _C.K && _C.vo && (V.modal = F(_C.vo)),
            _C.io && _C.w.card && (V.card = F(_C.w.card)),
            _C.He && (V.shop = F(_C.h2)),
            _C.Jl && _C.Ky && (V.desc = F(_C.Ky)),
            _C.gn && !_C.He && !_C.K && _C.Vy && (V.end = F(_C.Vy)),
            _C.Ut && _C.w.flavorBox && (V.flavor = F(_C.w.flavorBox)),
            _C.$.open && _C.Ne)
          ) {
            const J = _C.Ne.querySelector(".sh"),
              ct = J && (J.querySelector(".box") || J);
            ct && J.style.display && J.style.display !== "none" && (V.sheet = M(ct.getBoundingClientRect()));
            const mt = _C.Ne.querySelector(".msg");
            mt && mt.style.display === "block" && (V.ledMsg = M(mt.getBoundingClientRect()));
          }
          return V;
        },
        pcHot() {
          this.pc();
          const r = (p) => _C.w[p] && { x: _C.w[p].x, y: _C.w[p].y, w: _C.w[p].w, h: _C.w[p].h, lab: _C.w[p].lab || null };
          return {
            glass: { ..._C.Ai },
            art: { x: 0, y: 24, w: 288, h: 488 },
            profile: r("pcProfile"),
            rent: r("pcRent"),
            pet: r("pcPet"),
            packs: r("pcPacks"),
            row: r("pcRow"),
            settings: r("pcSet"),
            close: r("pcClose"),
            back: r("back"),
            worth: _C.w.worth ? { ..._C.w.worth } : null,
            monitor: _C.w.monitor ? { ..._C.w.monitor } : null,
          };
        },
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? 1400 : r === "pc" ? 360 : r === "cal" ? 400 : 420),
      },
      Sr = {
        ...ds,
        pcArt: () => ({ x: 0, y: 0, w: 288, h: 512 }),
        flk: () => ({ fx: { ..._C.ol }, seg: _C.yy.map((r) => r.slice()), glass: { ..._C.Ai } }),
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? _C.ol.total : r === "pc" ? 360 : r === "cal" ? 400 : 420),
        pcHot() {
          const r = ds.pcHot.call(this);
          return ((r.art = { x: 0, y: 0, w: 288, h: 512 }), r);
        },
      },
      cc = {
        ...Sr,
        fmtN: _C.Pu,
        cashAmt: _C.Rt,
        worthAmt: _C.vn,
        WC: _C.De,
        WCOL: _C.Bn,
        CASH: _C.Go,
        worthGlyph: () => _C.Yo[_C.De],
        profileArt() {
          const r = _C.j.home_profile;
          return {
            has: !!(r && r.complete && r.naturalWidth),
            w: r && r.naturalWidth,
            h: r && r.naturalHeight,
            back: _C.w.back || null,
          };
        },
        hudLine(r, p) {
          const M = _C.Rt(r) + "/" + _C.Rt(p) + " DEBT",
            F = _C.wt(M, 2);
          return { str: M, w: F, limit: _C.S - 96, fits: F <= _C.S - 96, cash: _C.Go, worth: _C.Bn };
        },
      },
      hs = {
        ...cc,
        worthGlyph: () => _C.Yo[_C.De],
        worthCoin: () => {
          const r = _C.w && _C.w.worth;
          return {
            homeOnly: !0,
            size: _C.ix(),
            shown: !!(r && r.coin),
            box: (r && r.coinBox) || null,
            amt: (r && r.amt) || null,
            lab: (r && r.lab) || null,
          };
        },
        irisFx: () => ({ ..._C.yr }),
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? _C.ol.total : _C.yr.total),
        fx() {
          return _C.ee
            ? {
                on: !0,
                kind: _C.ee.kind,
                dir: _C.ee.dir,
                u: _C.ld(),
                dur: _C.ee.dur,
                from: _C.ee.from,
                to: _C.ee.to,
                flick: !!_C.ee.flick,
                focus: _C.ee.focus || null,
              }
            : { on: !1, u: 1, dur: 0, flick: !1 };
        },
        goMain() {
          return (_C.a1(), _C.zt(), _C.L && _C.ft(), { menu: _C.L, bank: _C.Q, packBank: _C.ht, level: _C.lt + 1 });
        },
        skipFx() {
          return (
            _C.Ae && _C.Tb(),
            _C.ee && _C.ad(),
            _C.L !== "pc" && _C.S0(),
            typeof _C.ft == "function" && _C.L ? _C.ft() : typeof _C.zt == "function" && _C.zt(),
            { menu: _C.L, fx: !!_C.ee, door: !!_C.Ae }
          );
        },
        pcStartup() {
          const r = _C.Ki;
          return {
            on: !!r,
            fan: !!(r && r.fan),
            nodes: r && r.nodes ? r.nodes.length : 0,
            timings: {
              click: 0,
              static: _C.ol.flick / 1e3,
              beep: _C.ol.total / 1e3,
              staticDur: Math.max(0.7, (_C.ol.total - _C.ol.flick) / 1e3),
              beepDur: 0.22,
              clickHz: 160,
              beepHz: 1e3,
              hum: [60, 120, 180, 240],
            },
            humHasPhone: !0,
            muted: !_C.Ot.sound,
          };
        },
        setSound(r) {
          return ((_C.Ot.sound = !!r), _C.Gi(), _C.Ot.sound || _C.S0(), { on: !!_C.Ot.sound, vol: _C.Ot.vol });
        },
      },
      Ze = {
        ...hs,
        earlyRentPrice: _C.jp,
        RENT_W: _C.z0,
        ELEC_W: _C.H1,
        RENT_FIRST: _C._S,
        ELEC_FIRST: _C.GS,
        rentState: () => {
          const r = _C.N1();
          return {
            missed: r.missed.map(_C.we),
            upcoming: _C.we(r.upcoming),
            upPaid: r.upPaid,
            early: r.early,
            dueToday: r.dueToday,
            arrears: r.arrears,
            lateFee: r.lateFee,
            current: r.current,
            currentKind: r.currentKind,
            total: r.total,
            amount: _C.z0,
          };
        },
        elecState: () => {
          const r = _C.xf();
          return {
            missed: r.missed.map(_C.we),
            upcoming: _C.we(r.upcoming),
            upPaid: r.upPaid,
            dueToday: r.dueToday,
            overdue: r.overdue,
            owe: r.owe,
            amount: _C.H1,
            power: _C.so,
          };
        },
        setDate: _C.JS,
        today: () => _C.we(_C.xo()),
        payRent: _C.Zp,
        payElec: _C.ty,
        openBills: _C.nb,
        resetEverything: _C.ob,
        power: () => _C.so,
        syncPower: _C.Fo,
        windowBox: () => ({ ..._C.Un }),
        furnitureShown() {
          return ["desk", "shelf", "couch", "box"].map((r) => {
            const p = _C.X1[r],
              M = _C.j[p.img];
            return {
              nm: r,
              img: p.img,
              has: !!(M && M.complete && M.naturalWidth),
              x: p.x / 2,
              y: p.y / 2,
              w: p.w / 2,
              h: p.h / 2,
            };
          });
        },
        fx() {
          return _C.ee
            ? {
                on: !0,
                kind: _C.ee.kind,
                dir: _C.ee.dir,
                u: _C.ld(),
                dur: _C.ee.dur,
                from: _C.ee.from,
                to: _C.ee.to,
                flick: !!_C.ee.flick,
                focus: _C.ee.focus || null,
                focusIn: _C.ee.focusIn || null,
              }
            : { on: !1, u: 1, dur: 0, flick: !1 };
        },
        profileArt() {
          const r = _C.j.home_profile,
            p = _C.w && _C.w.back;
          return {
            has: !!(r && r.complete && r.naturalWidth),
            w: r && (r.naturalWidth || r.width),
            h: r && (r.naturalHeight || r.height),
            back: p ? { x: p.x, y: p.y, w: p.w, h: p.h } : { x: 1, y: 1, w: 48, h: 28 },
          };
        },
        windowArt() {
          const r = _C.j.home_window;
          return {
            has: !!(r && r.complete && r.naturalWidth),
            w: r && (r.naturalWidth || r.width),
            h: r && (r.naturalHeight || r.height),
            back: { x: 244, y: 6, w: 40, h: 36 },
          };
        },
        home() {
          const r = hs.home ? hs.home() : {};
          return ((r.window = { ..._C.Un, lab: "WINDOW" }), (r.power = _C.so), r);
        },
      },
      ps = {
        ...Ze,
        PACK_START: _C.Va,
        WCOL: _C.Bn,
        CASH: _C.Go,
        ICY: _C.tt,
        GOLDT: _C.jn,
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.Ee());
        },
        irisFx: () => ({ ..._C.yr }),
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? _C.ol.total : _C.yr.total),
        flk: () => ({ fx: { ..._C.ol }, seg: _C.yy.map((r) => r.slice()), glass: { ..._C.Ai } }),
        windowGlow: () => !1,
        shelfOwned: () => _C.gr("binder"),
        setShelfOwned(r) {
          return ((_C.wa.binder = !!r), _C.O8(), _C.gr("binder"));
        },
        loadHomeOwned: () => _C.kb(),
        calFlip: () => ({ embedded: !0, src: "https://freesound.org/people/AardsReal/sounds/842183/", license: "CC0" }),
        corkKeepsSynth: !0,
        devMenu() {
          return (_C.s0(), _C.K && _C.K.kind);
        },
        modalBtns: () => (_C.pl || []).map((r) => ({ act: r.act, lab: r.lab, x: r.x, y: r.y, w: r.w, h: r.h })),
        tap(r) {
          const p = typeof r == "string" ? _C.w[r] : r;
          if (!p) return !1;
          const M = { x: p.x + (p.w || 0) / 2, y: p.y + (p.h || 0) / 2 };
          return (_C.od(M), _C.vd(M), !0);
        },
      },
      So = {
        ...ps,
        setClock: _C.t8,
        clock: () => _C.Q2(),
        isDay: () => _C.pr(),
        dayHour: _C.cb,
        nightHour: _C.fb,
        setPower: _C.n8,
        roomLight() {
          const r = _C.pr(),
            p = !!_C.so;
          return { day: r, power: p, bulb: p, dots: p, daylight: r, spill: r, dark: !p && !r };
        },
        calDow: () => _C.j2.slice(),
        calGrid: () => ({ gx: _C.hr.slice(), gy5: _C.W1.slice() }),
        calMonth: _C.rb,
        calLayout() {
          const r = _C.xo();
          return _C.rb(r.getFullYear(), r.getMonth());
        },
        tinkSpec: () => ({ lo: 1750, span: 1750, gain: 0.028 }),
        windowDay: () => ({
          generated: !(_C.j && _C.j.home_window_day) && !_C.$2,
          custom: !!((_C.j && _C.j.home_window_day) || _C.$2),
          fromUser: !!(_C.j && _C.j.home_window_day),
          art: !1,
          w: _C.j.home_window_day && (_C.j.home_window_day.naturalWidth || _C.j.home_window_day.width),
          h: _C.j.home_window_day && (_C.j.home_window_day.naturalHeight || _C.j.home_window_day.height),
        }),
        dayWindow: () => null,
      },
      ra = {
        ...So,
        daylightSpec: null,
        dateBills: _C.X2,
        openDateBills: _C.qp,
        billPop() {
          if (!_C.K || _C.K.kind !== "bills") return null;
          typeof _C.ft == "function" && _C.L ? _C.ft() : typeof _C.qa == "function" && _C.qa();
          const { L: r, Bt: p } = _C.vr(_C.K);
          return { iso: _C.K.iso, warn: _C.K.warn || null, lines: r.map((M) => M[0]), btns: p.map((M) => M[1]) };
        },
        payRent: (r) => _C.Zp(r),
        payElec: (r) => _C.ty(r),
        irisTap: () => _C.U1 && { ..._C.U1 },
        noteTap: (r) => _C.od(r),
        exitTap: () => _C.bb(),
        liveLv11: () => _C.$A(),
        ledSaveAs: (r) => _C.Bd(r),
        ledLoadNamed: (r) => _C.fw(r),
        ledDrafts: () => _C.Fi(),
        ledStored: () => localStorage.getItem(_C.Tf),
        ledFlush: () => (_C.Aa(!0), localStorage.getItem(_C.Tf)),
        ledReload() {
          return (
            (_C.$.doc = null),
            _C.rc(),
            {
              name: _C.$.doc && _C.$.doc.name,
              els: _C.$.doc && _C.$.doc.els && _C.$.doc.els.length,
              stored: !!localStorage.getItem(_C.Tf),
            }
          );
        },
        ledOpen: () => _C.rc(),
        ledClose: () => _C.sc(),
        ledExportAll: (r) => _C.uw(r || { download: !1 }),
        ledImportAll: (r, p) => _C.e5(r, p || { load: !1 }),
        ledClearDrafts: () => _C.yT(),
        ledParseBundle: (r) => _C.dw(r),
        goFurn: () => _C.BS(),
        goPet: () => _C.NS(),
        openFurnMenu: () => _C.HS(),
        furnHits: () => ({
          sign: _C.w && _C.w.sign && { ..._C.w.sign },
          back: _C.w && _C.w.back && { ..._C.w.back },
          art: !!(_C.j && _C.j.home_furn),
          w: _C.j.home_furn && (_C.j.home_furn.naturalWidth || _C.j.home_furn.width),
          h: _C.j.home_furn && (_C.j.home_furn.naturalHeight || _C.j.home_furn.height),
        }),
        furnMenu() {
          if (!_C.K || _C.K.kind !== "furnshop") return null;
          typeof _C.ft == "function" && _C.L ? _C.ft() : typeof _C.qa == "function" && _C.qa();
          const { L: r, Bt: p } = _C.vr(_C.K),
            M = _C.vo && { x: _C.vo.x, y: _C.vo.y, w: _C.vo.w, h: _C.vo.h };
          return {
            kind: _C.K.kind,
            warn: _C.K.warn || null,
            lines: r.map((F) => F[0]),
            cols: r.map((F) => F[2]),
            btns: p.map((F) => F[1]),
            btnLabels: p.map((F) => F[0]),
            box: M,
            centered: !!(M && Math.abs(M.x + M.w / 2 - _C.S / 2) < 2 && Math.abs(M.y + M.h / 2 - _C.X / 2) < 2),
            items: _C.Xm.map((F) => ({ ...F, amt: _C.vn(F.price) })),
            hits: (_C.pl || [])
              .filter((F) => F.act)
              .map((F) => ({ act: F.act, x: F.x, y: F.y, w: F.w, h: F.h, lab: F.lab || F.label || F[0] })),
          };
        },
      },
      Di = {
        ...ra,
        pcHot() {
          (_C.L !== "pc" || !_C.w.pcApps) &&
            (_C.ro(), (_C.L = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.ft == "function" && _C.ft());
          const r = (M) =>
              _C.w[M] && {
                x: _C.w[M].x,
                y: _C.w[M].y,
                w: _C.w[M].w,
                h: _C.w[M].h,
                lab: _C.w[M].lab || null,
                soon: !!_C.w[M].soon,
                id: _C.w[M].id || null,
              },
            p = (_C.w.pcApps || (typeof pcLayout == "function" ? pcLayout() : [])).map((M) =>
              Object.assign({}, r(M.key), { id: M.id, lab: M.lab, soon: !!M.soon, key: M.key }),
            );
          return {
            glass: { ..._C.Ai },
            art: { x: 0, y: 0, w: 288, h: 512 },
            desktop: !0,
            profile: r("pcProfile"),
            rent: r("pcRent"),
            pet: r("pcPet"),
            packs: r("pcPacks"),
            row: r("pcRow"),
            settings: r("pcSet"),
            close: r("pcClose"),
            back: r("back"),
            worth: _C.w.worth ? { ..._C.w.worth } : null,
            monitor: _C.w.monitor ? { ..._C.w.monitor } : null,
            play: r("pcPlay"),
            albums: r("pcAlbums"),
            furn: r("pcFurn"),
            pay: r("pcPay"),
            quests: r("pcQuests"),
            board: r("pcBoard"),
            dev: r("pcDev"),
            designer: r("pcLed"),
            apps: p,
          };
        },
        pc() {
          return (
            _C.ro(),
            (_C.L = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            this.pcHot()
          );
        },
        comingPop() {
          if (!_C.K || _C.K.kind !== "coming") return null;
          typeof _C.ft == "function" && _C.L ? _C.ft() : typeof _C.qa == "function" && _C.qa();
          const { L: r, Bt: p } = _C.vr(_C.K),
            M = _C.vo && { x: _C.vo.x, y: _C.vo.y, w: _C.vo.w, h: _C.vo.h };
          return {
            kind: _C.K.kind,
            title: _C.K.title,
            lines: r.map((F) => F[0]),
            btns: p.map((F) => F[1]),
            btnLabels: p.map((F) => F[0]),
            box: M,
            centered: !!(M && Math.abs(M.x + M.w / 2 - _C.S / 2) < 2 && Math.abs(M.y + M.h / 2 - _C.X / 2) < 2),
          };
        },
        ledIsOpen: () => !!(typeof _C.$ < "u" && _C.$ && _C.$.open),
        openComing: (r) => _C.Zg(r),
        setShade(r) {
          return _C.$m(!!r);
        },
        shadeDown: () => _C.Zs(),
        setMoveIn(r) {
          return _C.jS(r);
        },
        moveIn: () => _C.qs(),
        firstRentPrice: (r) => _C.Qm(r ? _C.e0(r) : _C.wi()),
        firstRentDays: (r) => _C.Jm(r ? _C.e0(r) : _C.wi()),
        rentDueBase: (r) => _C.pf(r),
        elecFreeDates: () => _C.qm(),
        elecIsFree: (r) => _C.yf(r),
        payPastBills: () => _C.$S(),
        noteLevelPlayed(r) {
          return _C.Jr(!!r);
        },
        addPayQuest(r) {
          return (_C.t0(), (_C.Pe.quests = (_C.Pe.quests || 0) + (r ?? 1)), _C.B1(), _C.vi());
        },
        payStub() {
          return (_C.t0(), _C.vi());
        },
        payCollect: () => _C.eb(),
        paycheck() {
          return (
            _C.t0(),
            _C.ro(),
            (_C.L = "paycheck"),
            (_C.Le = _C.Le || "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            _C.vi()
          );
        },
        window() {
          return (_C.ro(), (_C.L = "main"), (_C.K = null), typeof _C.ft == "function" && _C.ft(), { menu: _C.L, down: _C.Zs() });
        },
        ledRange(r) {
          r = r || {};
          const p = (typeof _C.$ < "u" && _C.$ && _C.$.doc) || { len: 400, els: [] },
            M = typeof _C.ru == "function" ? _C.ru(r, p) : [],
            F = r.mv || r.move;
          if (!F || !(F.A > 0) || !M || !M.length) return { path: !1, ghosts: [], shapes: (M && M.length) || 0 };
          let V = "y";
          r._t === "pane" ? (V = "y") : (r.move || F.ax !== "y") && (V = "x");
          const J = [-1, 1].map((ct) => ({
            x: V === "x" ? (r.x || 0) + ct * F.A : r.x || 0,
            y: V === "y" ? (r.y || 0) + ct * F.A : r.y || 0,
            ax: V,
            A: F.A,
          }));
          return { path: !0, ax: V, A: F.A, ghosts: J, shapes: M.length };
        },
        roomLight() {
          const r = _C.pr(),
            p = _C.Zs(),
            M = !!_C.so,
            F = r && !p;
          return { day: r, shade: p, power: M, bulb: M, dots: M, daylight: F, spill: F, dark: !M && !F, nightLike: !F };
        },
      },
      ys = {
        ...Di,
        pcHot() {
          _C.L !== "pc" &&
            (_C.ro(), (_C.L = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.ft == "function" && _C.ft());
          const r = (p) => _C.w[p] && { x: _C.w[p].x, y: _C.w[p].y, w: _C.w[p].w, h: _C.w[p].h, lab: _C.w[p].lab || null };
          return {
            glass: { ..._C.Ai },
            art: { x: 0, y: 0, w: 288, h: 512 },
            shopOs: !0,
            desktop: !1,
            pay: r("pcPay"),
            bills: r("pcBills"),
            stores: r("pcStores"),
            trader: r("pcTrader"),
            data: r("pcData"),
            other: r("pcOther"),
            close: r("pcClose"),
            back: r("back"),
            worth: _C.w.worth ? { ..._C.w.worth } : null,
            monitor: _C.w.monitor ? { ..._C.w.monitor } : null,
          };
        },
        pc() {
          return (
            _C.ro(),
            (_C.L = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            this.pcHot()
          );
        },
        pcArt() {
          return { x: 0, y: 0, w: 288, h: 512, has: !!(_C.j && _C.j.home_pc) };
        },
        glass: () => ({ ..._C.Ai }),
        calMarks() {
          return (
            typeof _C.ny == "function" && _C.L === "domicile" && _C.ny(),
            (_C.w.calCells || []).map((r) => ({
              day: r.day,
              iso: r.iso,
              mark: r.mark || null,
              colr: r.colr || null,
              past: !!r.past,
              isToday: !!r.isToday,
              hasX: !!r.hasX,
              markY: r.markY,
              x: r.x,
              y: r.y,
              w: r.w,
              h: r.h,
            }))
          );
        },
        calDateMark: (r) => _C.sb(r),
        gameNow: () => _C.gf(),
        timeState: () => _C.td(),
        setPhoneNow(r) {
          return ((_C.q2 = r == null ? null : +r), this.timeState());
        },
        blockTimeApi(r) {
          return ((_C.Z2 = !!r), this.timeState());
        },
        setTimeApi(r) {
          return ((_C.G1 = r == null ? null : +r), this.timeState());
        },
        syncGameTime: () => _C.ay(),
        setLastGameMs(r) {
          return ((_C.el = +r || 0), _C.V1(), this.timeState());
        },
        calOpen() {
          return (
            _C.ro(),
            (_C.L = "domicile"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            this.calMarks()
          );
        },
        ledOpenFrom(r) {
          return ((_C.Ff = r || "pc"), _C.rc(), !!(typeof _C.$ < "u" && _C.$ && _C.$.open));
        },
      },
      f0 = {
        ...ys,
        pcHot() {
          _C.L !== "pc" &&
            (_C.ro(), (_C.L = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.ft == "function" && _C.ft());
          const r = (p) => _C.w[p] && { x: _C.w[p].x, y: _C.w[p].y, w: _C.w[p].w, h: _C.w[p].h, lab: _C.w[p].lab || null };
          return {
            glass: { ..._C.Ai },
            art: { x: _C.es.x, y: _C.es.y, w: _C.es.w, h: _C.es.h },
            shopOs: !0,
            desktop: !1,
            letterbox: !0,
            pay: r("pcPay"),
            bills: r("pcBills"),
            stores: r("pcStores"),
            trader: r("pcTrader"),
            data: r("pcData"),
            other: r("pcOther"),
            close: r("pcClose"),
            back: r("back"),
            worth: _C.w.worth ? { ..._C.w.worth } : null,
            monitor: _C.w.monitor ? { ..._C.w.monitor } : null,
          };
        },
        pc() {
          return (
            _C.ro(),
            (_C.L = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            this.pcHot()
          );
        },
        pcArt() {
          return { x: _C.es.x, y: _C.es.y, w: _C.es.w, h: _C.es.h, has: !!(_C.j && _C.j.home_pc) };
        },
      },
      u0 = {
        ...f0,
        setCol(r) {
          return ((_C.hn = r || []), typeof _C.Ee == "function" && _C.Ee(), [..._C.w1()]);
        },
        ownAll() {
          return ((_C.hn = (_C.Ka || []).map((r) => ({ id: r.id, holo: !1 }))), typeof _C.Ee == "function" && _C.Ee(), [..._C.w1()]);
        },
        albums() {
          return (_C.x1 || []).map((r) => ({
            id: r.id,
            name: r.name,
            cards: (r.cards || []).slice(),
            n: (r.cards || []).length,
          }));
        },
        albumsOpen() {
          return (
            _C.ro(),
            (_C.L = "albums"),
            (_C.Il = null),
            (_C.Nn = 0),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.ft == "function" && _C.ft(),
            this.stateOf()
          );
        },
        albumOpen(r) {
          return (
            _C.ro(),
            (_C.Il = r || (_C.x1[0] || {}).id),
            (_C.Nn = 0),
            (_C.L = "albumView"),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.ft == "function" && _C.ft(),
            this.albumState()
          );
        },
        albumTurn: (r) => _C.tf(r),
        albumState() {
          const r = typeof albumCardList == "function" ? albumCardList() : [];
          return {
            menu: _C.L,
            albumSel: _C.Il,
            spread: _C.Nn | 0,
            pages: typeof _C.xp == "function" ? _C.xp() : 1,
            pop: _C.Ut
              ? {
                  id: (_C.Ut.card && _C.Ut.card.id) != null ? _C.Ut.card.id : _C.Ut.id,
                  holo: !!((_C.Ut.card && _C.Ut.card.holo) || _C.Ut.holo),
                }
              : null,
            art: _C.w.binder ? { x: _C.w.binder.x, y: _C.w.binder.y, w: _C.w.binder.w, h: _C.w.binder.h } : null,
            sleeves: (_C.w.cards || []).map((p) => ({
              x: p.x,
              y: p.y,
              w: p.w,
              h: p.h,
              id: p.id || null,
              has: !!p.has,
              holo: !!p.holo,
              n: p.n || 0,
              rot: p.rot || 0,
            })),
            back: _C.w.back ? { ..._C.w.back } : null,
            prev: _C.w.prev ? { ..._C.w.prev } : null,
            next: _C.w.next ? { ..._C.w.next } : null,
            labelsRot: 90,
            noScreenRotate: !0,
          };
        },
      },
      Y = {
        ...u0,
        albumsOpen() {
          return (
            _C.ro(),
            (_C.L = "albums"),
            (_C.Il = null),
            (_C.Nn = 0),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.ft == "function" && _C.ft(),
            this.albumState()
          );
        },
        albumOpen(r) {
          return (
            _C.ro(),
            _C.Ck(r || (_C.x1[0] || {}).id),
            (_C.L = "albums"),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.ft == "function" && _C.ft(),
            this.albumState()
          );
        },
        albumTurn: (r) => _C.tf(r),
        albumState() {
          const r = _C.R2(),
            p = r[Math.min(_C.Nn | 0, r.length - 1)];
          return {
            menu: _C.L,
            albumSel: _C.Il,
            sec: p.sec.id,
            name: p.sec.name,
            secPage: p.p,
            secPages: p.n,
            spread: _C.Nn | 0,
            pages: r.length,
            secs: _C.yp().map((M) => ({
              id: M.id,
              n: M.prog.n,
              total: M.prog.total,
              pages: Math.max(1, Math.ceil(M.list.length / 4)),
            })),
            pop: _C.Ut && _C.Ut.card ? { id: _C.Ut.card.id, holo: !!_C.Ut.card.holo } : null,
            art: _C.w.binder ? { ..._C.w.binder } : null,
            sleeves: (_C.w.cards || []).map((M) => ({
              x: M.x,
              y: M.y,
              w: M.w,
              h: M.h,
              id: M.id == null ? null : M.id,
              has: !!M.has,
              holo: !!M.holo,
              n: M.n || 0,
              rot: M.rot || 0,
              sleeve: M.sleeve ? { ...M.sleeve } : null,
            })),
            back: _C.w.back ? { ..._C.w.back } : null,
            prev: _C.w.prev ? { ..._C.w.prev } : null,
            next: _C.w.next ? { ..._C.w.next } : null,
            labelsRot: 90,
            noScreenRotate: !0,
          };
        },
        billsOpen() {
          return (
            _C.ro(),
            (_C.L = "pcbills"),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            (_C.w.billShown || []).map((r) => ({ ...r }))
          );
        },
        dataOpen() {
          return (
            _C.ro(),
            (_C.L = "pcdata"),
            (_C.K = null),
            typeof _C.ft == "function" && _C.ft(),
            { menu: _C.L, rows: (_C.w.dataRows || []).map((r) => ({ ...r })) }
          );
        },
        runKey: () => _C.m0,
        checkKey: () => _C.Yf,
      },
      Z = {
        ...Y,
        led: {
          ...Y.led,
          asking: () => {
            const r = _C.Ne && _C.Ne.querySelector(".dlg");
            return r && r.style.display === "flex"
              ? {
                  text: r.querySelector(".t").textContent,
                  input: !!r.querySelector(".dv"),
                  btns: [...r.querySelectorAll("[data-a]")].map((p) => p.textContent),
                }
              : null;
          },
          newBlank: () => _C.rw(),
          saveUI: (r) => (_C.cw(r), _C.Fi()),
          delDraft: (r) => _C.sw(r),
          bankPlay: () => _C.Ed,
          setL: (r, p) => (_C.Of(r, p), _C.ss(_C.$.doc, r)),
        },
        pcBack: () => (_C.w.back ? { ..._C.w.back } : null),
        pcClose: () => (_C.w.pcClose ? { ..._C.w.pcClose } : null),
        glyphs: () => ({ dollar: _C.Yo.$, won: _C.Yo[_C.De] }),
      };
    window.GAME = {
      ready: !0,
      v122Trader: {
        open() {
          _C.ro();
          _C.L = "pctrader";
          _C.Ut = null;
          _C.zt();
          return _C.L;
        },
        state() {
          return {
            slots: _C.v122Tr.slots.slice(),
            filter: _C.v122Tr.filter,
            page: _C.v122Tr.page,
            wildOpen: _C.v122Tr.wildOpen,
            wildPick: _C.v122Tr.wildPick,
            anim: _C.v122Tr.anim
              ? {
                  wildSeq: _C.v122Tr.anim.wildSeq || null,
                  wildBorn: !!_C.v122Tr.anim.wildBorn,
                  el: Math.round(performance.now() - _C.v122Tr.anim.t0),
                  out: _C.v122Tr.anim.out,
                  isWild: _C.v122Tr.anim.isWild,
                  isNew: _C.v122Tr.anim.isNew,
                  nowTotal: _C.v122Tr.anim.nowTotal,
                  holoPct: _C.v122Tr.anim.holoPct,
                }
              : null,
            dupes: _C.v122TotalDupes(),
            uniq: _C.up(),
          };
        },
        counts(id) {
          return _C.v122CardCounts(id);
        },
        allCounts() {
          return Object.fromEntries(_C.v122AllCounts().entries());
        },
        addCard: _C.v122AddCard,
      },
      v120: _C.LS(),
      v120l10: _C.XA(),
      v119j: {
        walkTo(r, p, M) {
          const F = _C.Zn[r];
          return F
            ? ((F.st = "walk"), (F.tx = p), (F.tz = M), (F.ph = 0), (F.sp = 0), (F.until = performance.now() + 6e4), !0)
            : !1;
        },
        pose: (r) => (_C.Zn[r] ? _C.Oy(_C.Zn[r]) : null),
        room: () => {
          const r = _C.wr();
          return {
            walls: r.walls,
            ceilH: r.ceilH,
            id: r.id,
            yF: r.yF,
            yN: r.yN,
            sF: r.sF,
            zMin: r.zMin,
            zMax: r.zMax,
            floor: r.floor,
            surfs: r.surfs.map((p) => ({ id: p.id, foot: p.foot, H: p.H })),
            occ: r.occ,
          };
        },
        cats: () => {
          const r = _C.wr();
          return _C.Zn.map((p) => ({
            x: p.x,
            z: p.z,
            h: p.h,
            st: p.st,
            surf: p.surf || null,
            s: r.s(p.z),
            fy: p.z - p.h * r.s(p.z),
            vx: p.vx,
            vz: p.vz,
            vh: p.vh,
            landed: p.landed || 0,
            thrown: p.thrown || null,
            inFloor: !!_C.ls(r, p.x, p.z, p.h),
          }));
        },
        setCats(r) {
          return ((_C.Zn = r.map((p) => _C.pd(p))), _C.$1(), _C.Zn.length);
        },
        ui: () => ({ cats: _C.w.cats || [], occ: _C.w.catOcc || [] }),
        drop: (r, p) => _C.l4(_C.wr(), r, p, 0),
        meowN: () => _C.Ly.slice(),
        stats: () => (_C.R.v119j || []).slice(-40),
        scaleAt: (r) => _C.wr().s(r),
        meow: (r, p) => (_C.le(), (_C.Sf = 0), _C.nc(r, p)),
        shade: () => _C.gd(),
        sq: () => _C.Zn.map((r) => r.sqT || 0),
        throwOpts: (r) => _C.jb(r),
      },
      v119h: {
        cupsI: () =>
          _C.Nt.map((r) => ({
            k: r.k,
            bowl: !!r.bowl,
            jack: !!r.jackCup,
            value: r.value,
            scale: r.sw / 62.5,
            bodyW: (r.mx1 || 0) - (r.mx0 || 0),
            mx0: r.mx0,
            mx1: r.mx1,
            mugy: r.mugy,
            top: r.top,
            sh: r.sh,
            sw: r.sw,
            FY: _C.xt,
            x: r.body ? r.body.position.x : null,
          })),
        tw: (r, p, M) => _C.wt(r, p, M),
        hud(r) {
          _C.Ao = !r;
        },
        cam(r) {
          return ((_C.vt = r), (_C.If = r), _C.zt(), _C.vt);
        },
        camMax: () => _C.wn(),
        fy: () => _C.xt,
      },
      v119g: {
        devs: () =>
          _C.Tt.filter((r) => r.k === "slot" || r.k === "wheel")
            .map((r) => ({
              k: r.k,
              x: r.x,
              y: r.y,
              uses: r.uses || 0,
              broken: r.brokeT != null,
              pend: !!r.breakPend,
              busy: !!r.busy,
              q: r.q || 0,
            }))
            .concat(
              _C.Nt.filter((r) => r.jackCup).map((r) => ({
                k: "jackcup",
                uses: r.uses || 0,
                broken: r.brokeT != null,
                x: r.body ? (r.body.bounds.min.x + r.body.bounds.max.x) / 2 : null,
                y: r.body ? r.body.bounds.min.y : null,
              })),
            ),
        devStats: () => ({ brk: _C.R.devBreak || [], dead: _C.R.devDead || [], sfxN: _C.Xf }),
        mon: () =>
          _C.E && {
            hx: _C.E.hx,
            hy: _C.E.hy,
            dead: !!_C.E.dead,
            lost: !!_C.E.lost,
            intro: _C.E.intro || null,
            vuln: !!_C.To(),
            handHP: _C.E.handHP,
            t: _C.E.t.map((r) => ({
              dead: !!r.dead,
              x: r.bodies[0] ? Math.round(r.bodies[0].position.x) : null,
              tx: r.bodies.length ? Math.round(r.bodies[r.bodies.length - 1].position.x) : null,
            })),
          },
        cfg: () =>
          _C.B && {
            name: _C.B.name,
            debt: _C.B.debt,
            balls: _C.B.balls,
            boss: !!_C.B.boss,
            lvl: _C.B.lvl,
            waterDepth: _C.B.waterDepth,
            fall: _C.B.fall,
          },
        cur: () => _C.lt,
        payDebt: () => _C.er(),
        setBank(r) {
          return ((_C.Q = r), _C.Q);
        },
        bank: () => _C.Q,
        packBank: () => _C.ht,
        modal: () => _C.K && _C.K.kind,
        act: (r) => _C.ta(r),
        redo: () => _C.ma(),
        state: () => _C.yt,
        ballsLeft: () => _C.Kt,
        skipIntro: () => _C.sa(),
      },
      v119e: {
        toHome() {
          return (_C.ro(), (_C.Ae = null), (_C.L = "main"), (_C.io = null), (_C.K = null), (_C.Le = null), (_C.Ut = null), _C.L);
        },
        payRentAll() {
          let r = 0;
          for (const p of _C.N1().missed) _C.z2("rent", _C.we(p)) && r++;
          return r;
        },
        homes: () => JSON.parse(JSON.stringify(_C.zn)),
        setHomes(r) {
          return ((_C.zn = Object.assign({ own: {}, cur: "original" }, r)), _C.ky(), _C.zn);
        },
        evicted: () => _C.Pi,
        recheckEvict() {
          return ((_C.Pi = _C.ud()), _C.Pi);
        },
        evictCheck: () => _C.ud(),
        egg: () => (_C.be ? JSON.parse(JSON.stringify(_C.be)) : null),
        setEgg(r) {
          return (
            (_C.be = r ? Object.assign(_C.be || { hp: 100, hpT: Date.now(), bad: !1, hatched: !1, dead: !1 }, r) : null),
            _C.be && !isFinite(_C.be.hatchAt) && (_C.be.hatchAt = _C.be.t0 + _C.My),
            _C.be && !isFinite(_C.be.hpT) && (_C.be.hpT = Date.now()),
            _C.vf(),
            _C.be
          );
        },
        eggSync() {
          return (_C.kf(), _C.be);
        },
        eggBad(r) {
          return ((_C.dd = r), r);
        },
        hatch: () =>
          _C.Gl
            ? {
                playing: !!_C.Gl.playing,
                muted: !!_C.Gl.muted,
                state: _C.na,
                t: _C.Oi ? _C.Oi.currentTime : 0,
                dur: _C.Oi ? _C.Oi.duration : 0,
              }
            : null,
        hatchState: () => _C.na,
        cats: () =>
          _C.Zn.map((r) => ({
            x: r.x,
            y: r.y,
            st: r.st,
            vx: r.vx,
            vy: r.vy,
            landed: r.landed || 0,
            thrown: r.thrown || null,
          })),
        setCats(r) {
          return ((_C.Zn = r.map((p) => Object.assign(_C.pd(p), p.st ? { st: p.st } : {}))), _C.$1(), _C.Zn.length);
        },
        floor: () => _C.rM(),
        box: () => _C.Ey(),
        ps: () => (_C.Vl ? { sel: _C.Vl.sel, phase: _C.Vl.phase, groups: _C.Vl.groups.length, queue: _C.Vl.queue } : null),
        ui: () => _C.w,
        stats: () => ({ v119e: _C.R.v119e || [], unstack: _C.R.unstack || 0 }),
        unstack: _C.Vf,
        eggPop: () => !!_C.mr,
        eggMsg: () => (_C.Rn ? _C.Rn.txt : null),
        reshowMsg() {
          return (_C.Rn && (_C.Rn.t = performance.now()), !!_C.Rn);
        },
      },
      v119: {
        info: () => ({
          page: _C.ne,
          scroll: _C.Ei[_C.ne],
          max: _C.ne === "about" || _C.ne === "faq" ? _C.j1(_C.ne) : null,
          lines: (_C.w.pawsInfo || []).map((r) => r.s),
        }),
        hum: () =>
          _C.Ki
            ? {
                gain: _C.Ki.gain.gain.value,
                t0: _C.Ki.t0,
                fanT: _C.Ki.fanT,
                now: _C.ut ? _C.ut.currentTime : null,
                nodes: _C.Ki.nodes.length,
              }
            : null,
        scroll: () => ({
          s: _C._n[_C.Q0(_C.L)],
          max: _C.bcMax(_C.Q0(_C.L), _C.ne),
          pull: _C.w.webPull || null,
          cartIcon: _C.w.webCartIcon || null,
          bannerX: _C.bonyBannerScrollX,
          bannerMax: _C.BC_BAN.max,
          bannerRect: _C.BC_BAN.rect,
          bannerTrack: _C.BC_BAN.track,
        }),
        web: () => ({
          site: _C.Q0(_C.L),
          page: _C.ne,
          cart: JSON.parse(JSON.stringify(_C.va)),
          qty: _C.Ri,
          own: { ..._C.ll },
          msg: _C.Yl && _C.Yl.txt,
          btns: (_C.w.webBtns || []).map((r) => ({ ...r })),
        }),
        held: () => _C._e,
        worth: () => _C.ht,
      },
      v117: {
        blog: (r) => ((_C.fl = r ? [] : null), 1),
        bdump: () => _C.fl,
        paid: (r, p) => {
          _C.lo = { from: 1, debt: r, f: _C.O, t: performance.now(), carry: null };
        },
        side: () => _C.or().map((r) => ({ ...r })),
        tune: () => _C.vl,
      },
      v116: {
        goal: () => _C.s2(),
        bannerOn: () => _C.c2(),
        payState: () => _C._a(),
        paidOn: () => !!(_C.lo && performance.now() - _C.lo.t < _C.a2 + _C.$h),
        hudMsgOn: () => !!(_C.kn && _C.kn.t != null && performance.now() - _C.kn.t < _C.o2),
        setMsg: (r) => {
          _C.kn = { txt: r, f: _C.O, t: performance.now() };
        },
        bonus: (r) => {
          _C.Je = { txt: r, v: null, f: _C.O, t: performance.now() };
        },
        bonusOn: () => !!(_C.Je && performance.now() - _C.Je.t < _C.i2 + _C.r2),
        skyOn: () => !!_C.kt,
        playSky: () => _C.Eh(),
        skipSky: (r) => _C.P0(r),
        enterDev: (r) => _C.Ci(r),
        devAct: (r, p) => _C.c0(r, p),
        debt: () => _C.Xt().debt,
        bank: () => _C.Q,
        payDebt: (r) => _C.er(r),
        modalAct: (r) => _C.ta(r),
        setBank: (r) => {
          _C.Q = r;
        },
        end: () => _C.jh(),
        state: () => _C.yt,
        setCam: (r) => {
          ((_C.vt = r), (_C.rn = !0), (_C.Ol = _C.O + 1e5), (_C.Vo = 0));
        },
        cam: () => ({
          camY: _C.vt,
          camMax: _C.wn(),
          mmMin: _C.Sa,
          camManual: _C.rn,
          ptr: _C.nt ? Object.keys(_C.nt).join() : null,
          tr: _C.a.getTransform().toString(),
          ga: _C.a.globalAlpha,
        }),
        mmBtn: () => ({ ..._C.kd(), min: _C.Sa }),
        setMM: (r) => {
          _C.Sa = !!r;
        },
        tapPay: _C.Xc,
        payState: () => _C._a(),
        canPay: () => _C.Na(),
        dev: () => ({ devMode: _C.Se, devMap: _C.Ue }),
        endUI: () => _C.Ba.map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h })),
        modalUI: () => _C.pl.map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h })),
        level: () => _C.lt,
      },
      v115: { hudfx: _C.ri, ui: () => _C.w, glowK: _C.ep },
      v114: {
        payLabel: () => _C.w.payLabel || null,
        wall: () => ({ dy: _C.C4 }),
        red: _C.Rs,
        setDebt: (r) => ((_C.B.debt = r), _C.Xt().debt),
        debt: () => _C.Xt().debt,
        bank: () => _C.Q,
        dots: () => (_C.w._dots || []).map((r) => ({ ...r })),
        casinoRou: () => _C.w.casinoRou || null,
      },
      v113: {
        st: () => ({
          sel: _C.ae,
          state: _C.yt,
          bank: _C.Q,
          ballsLeft: _C.Kt,
          inv: [..._C.Me],
          pick: _C.En ? { ..._C.En } : null,
          menu: _C.L,
          shopOpen: _C.He,
          hudWake: _C.Af,
          alpha: _C.w.moneyHud ? _C.w.moneyHud.alpha : null,
          frame: _C.O,
          balls: _C.Wt.length,
          drops: (_C.R.drops || []).length,
          hudWakes: (_C.R.hudWake || []).length,
        }),
        ui: () => ({
          money: _C.w.moneyHud,
          redo: _C.w.redoHud,
          slot: _C.w.hotSlot,
          picker: _C.w.picker,
          tiles: _C.w.pickTiles,
          corgi: _C.w.corgi,
        }),
        give: (r, p) => {
          for (let M = 0; M < (p || 1); M++) _C.Me.push(r);
          return _C.Me.length;
        },
        setInv: (r) => ((_C.Me.length = 0), r.forEach((p) => _C.Me.push(p)), _C.Me.length),
        setSel: (r) => ((_C.ae = r), _C.ae),
        fix: () => (_C.xa(), _C.ae),
        setBank: (r) => ((_C.Q = r), _C.Q),
        sleepHud: () => {
          _C.Af = performance.now() - 5e3;
        },
        light: (r) => (_C.Cb(!!r), _C.ml),
        side: () => _C.or(),
        card: () => _C.io,
        closeCard: () => {
          _C.io = null;
        },
        HUDP: _C.Za,
        toScreen: (r, p) => {
          const M = _C.It.getBoundingClientRect();
          return { x: M.left + (r / _C.S) * M.width, y: M.top + (p / _C.X) * M.height };
        },
      },
      v112: {
        openPanel: _C.ac,
        closePanel: _C.ue,
        fontOk: () => _C.xh,
        txlog: (r) => {
          _C.Rc = r ? [] : null;
        },
        txdump: () => _C.Rc,
        txCache: () => _C.Ec.size,
        fontPx: _C.ii,
        defRole: _C.jf,
        textW: _C.wt,
      },
      v104: Z,
      v103: Y,
      v102: u0,
      v101: f0,
      v100: ys,
      v99: Di,
      v98: ra,
      v97: So,
      v96: ps,
      v95: Ze,
      v94: hs,
      v93: cc,
      v92: Sr,
      v91: ds,
      v90: us,
      v89: Li,
      v88: il,
      v87: ko,
      v86: yn,
      v85: ia,
      v84: Io,
      v83: oe,
      v82: Mn,
      v81: eo,
      v80: je,
      v79: ke,
      v78: Qt,
      v77: Pt,
      v76: gt,
      v75: un,
      v74: to,
      v73: sn,
      v72: qe,
      v71: rt,
      v70: pt,
      v69: st,
      v68: Mt,
      v67: _t,
      v66: se,
      v65: Qe,
      v64: it,
      v63: q,
      v62: z,
      v61: D,
      v60: I,
      v59: H,
      v58: C,
      v57: T,
      v56: A,
      v55: v,
      v54: k,
      v53: g,
      v52: b,
      v51: m,
      v50: x,
      v44: y,
      v44dbg: { hip: _C._h },
      v43: h,
      v36: c,
      v37: s,
      v38: f,
      v39: u,
      v40: d,
      v30: o,
      v31: i,
      v35: {
        bowlDepth: _C.Jd,
        BOWL_D: _C.bu,
        sky: () => ({ names: _C.E0, sun: _C.Fa.map((r) => (r.sun == null ? null : r.sun)) }),
        wheel: () => ({ R: _C.oo.R, cy: _C.oo.cy }),
        mm: () => ({ min: _C.Sa, btn: _C.kd(), map: { x: _C.Be.x, y: _C.Be.y, w: _C.Be.w, h: _C.Be.h } }),
      },
      v34: {
        sky: () => ({
          phase: _C.Ji,
          want: _C.Fl(),
          tr: _C.kt ? { fp: _C.kt.fp, tp: _C.kt.tp, t: +((_C.Jn - _C.kt.f0) / _C.kt.dur).toFixed(3) } : null,
          shoot: _C.Fs ? { ..._C.Fs } : null,
          shootNext: _C.Yu,
          vf: _C.Jn,
          ov: _C.Cs,
          canv: _C.La ? [_C.La.width, _C.La.height] : null,
        }),
        setSky(r) {
          ((_C.Cs = r), _C.Gu(!1));
        },
        playTR: () => _C.Eh(),
        skip: () => _C.P0(),
        forceShoot() {
          _C.Yu = _C.Jn;
        },
        phaseOf: _C.px,
        rings: () => _C.O0.length,
        laser: () => ({
          owned: _C.Qn,
          entry: _C.di,
          lvl: _C.Mx,
          p: _C.Nc(),
          th: _C.re.th,
          om: _C.re.om,
          still: _C.re.still,
          tip: _C.re.tip && { ..._C.re.tip },
          end: _C.re.end && { ..._C.re.end },
          hit: _C.re.hit,
          thr: _C.Nc().passMaxPx,
        }),
        setLaser(r) {
          ((_C.Qn = !!r), (_C.di = _C.Qn), _C.Is());
        },
        kickLaser(r) {
          ((_C.re.om = r), (_C.re.still = 0));
        },
        cast: (r, p, M, F) => _C.Tx(r, p, M, F, 1e9),
        thick: (r, p, M) => _C.Ss({ T: r, S: p }, M),
        tex: (r, p) => _C.Oh(r, p),
        again: () => _C.IA(),
        restartLv: () => _C.Cv(),
        newGame: () => _C.r1(),
        openShop: () => _C.Ws(),
        shopUI: () => JSON.parse(JSON.stringify(_C.Lr)),
      },
      v33: {
        set: () => ({ ..._C.Ot, cam: _C.No }),
        sfxN: () => _C.Xf,
        shake: () => _C.q5,
        setShake(r) {
          _C.me = r;
        },
        modal: () => _C.K && _C.K.kind,
        ac: () => (_C.ut ? { state: _C.ut.state, gain: _C.$l.gain.value } : null),
      },
      panes: () => _C.$t.map((r) => ({ y: r.y, h: r.h, S: r.S })),
      grains: () =>
        _C.Kn.map((r) => ({
          id: r.id,
          x: +r.x.toFixed(2),
          y: +r.y.toFixed(2),
          vx: +r.vx.toFixed(3),
          vy: +r.vy.toFixed(3),
          water: !!r.water,
          settled: !!r.settled,
          stuck: !!r.stuck,
          budget: r.budget,
        })),
      setSel: (r) => (_C.ya(r) > 0 && (_C.ae = r), _C.ae),
      carry: () => JSON.parse(JSON.stringify(_C.pa)),
      kick: (r, p, M, F) => {
        const V = _C.Wt.find((J) => J.no === r);
        return V ? (F && ((V.x2F = _C.O), (V.x2Rest = 0)), _C.ot.setVelocity(V, { x: p, y: M }), !0) : !1;
      },
      setBalls: (r) => ((_C.Kt = r), _C.xa(), _C.Kt),
      forceGoal: () => {
        _C.s2();
      },
      l3: () => ({
        seed: _C.B.genSeed || null,
        gen: _C.B.gen || null,
        targets: (_C.B.cups || []).map((r) => ({
          kind: r.kind || "cup",
          x: r.x,
          value: r.value,
          S: r.S,
          T: r.T,
          W: r.W,
          w: r.w,
          d: r.d,
          scale: r.scale,
        })),
        bumpers: _C.ca.map((r) => ({
          kind: r.kind,
          x: r.x,
          y: r.y,
          r: r.r,
          len: r.len,
          ang: r.ang,
          gone: !!r.gone,
          left: r.af == null ? 1 : +r.af.toFixed(3),
        })),
        layers: _C.B.layers.map((r) => ({ T: r.T, S: r.S, hits: _C.Zd(r, 1) })),
        noWater: !!_C.B.noWater,
        WY: _C.Ct,
        FY: _C.xt,
        goal: _C.Xt().goal,
      }),
      genL3: (r) => _C.i5(r),
      validateL3: (r) => _C.du(r),
      setL3Seed: (r) => ((_C.Wi = r >>> 0 || 1), _C.Xt().random && ((_C.B = _C.Ro(_C.lt)), _C.da()), r >>> 0),
      bowlInfo: () =>
        _C.Nt.map((r) => ({
          bowl: !!r.bowl,
          top: r.top,
          min0: r.min0,
          min1: r.min1,
          HP: r.HP,
          dead: r.dead,
          wallsOK: r.wallsOK,
          pays: _C.Kc(r),
          side0: r.side0 || null,
          ang: r.body ? +_C.Wr(r).toFixed(3) : null,
          W: r.W,
        })),
      payUI: () => ({
        state: _C._a(),
        glow: _C._a() === "glow",
        debt: _C.jl() ? null : _C.Xt().debt,
        bank: _C.Q,
        banner: _C.c2(),
        paidBanner: !!(_C.lo && _C.O - _C.lo.f < _C.Tv),
        modal: _C.K && _C.K.kind,
        level: _C.lt + 1,
        frame: _C.O,
      }),
      tapPay: () => _C.Xc(),
      goalUI: () => ({
        banner: _C.c2(),
        bannerAge: _C.Wa ? _C.O - _C.Wa.f : null,
        glow: _C.Rv(),
        pay: _C._a(),
        reached: !!_C.Ce[_C.lt].reached,
        modal: _C.K && _C.K.kind,
        state: _C.yt,
        frame: _C.O,
      }),
      x2: () => ({ ..._C.g0 }),
      canKeep: () => _C.s1(),
      entryBank: () => _C.li,
      restart: (r) => _C.ta(r || "restart"),
      hudBtns: () => {
        const r = {};
        for (const p of _C.or()) r[p.act] = { x: p.x, y: p.y, w: p.w, h: p.h };
        return r;
      },
      layout: () => ({ layout: "tabs", tabL: _C.Do, tabR: _C.Ho, tabLK: +_C.Bo.toFixed(2), tabRK: +_C.Ea.toFixed(2), flash: _C.bg() }),
      setTabs: (r, p) => (
        r != null && (_C.Do = !!r),
        p != null && (_C.Ho = !!p),
        (_C.Bo = _C.Do ? 1 : 0),
        (_C.Ea = _C.Ho ? 1 : 0),
        { tabL: _C.Do, tabR: _C.Ho }
      ),
      setLayout: (r) => (_C.R5(r), _C.T5),
      charges: () =>
        _C.Wt.map((r) => ({
          no: r.no,
          charged: _C.Uc(r),
          x: +r.position.x.toFixed(1),
          y: +r.position.y.toFixed(1),
          v: +r.speed.toFixed(3),
        })),
      segInfo: () => _C.Fe.map((r) => ({ p: r.pane, x0: r.x0, x1: r.x1, d: +r.damage.toFixed(3), alive: r.alive })),
      menu: () => _C.L,
      menuUI: () => JSON.parse(JSON.stringify(_C.w)),
      skin: () => _C.xl,
      setSkin: (r) => (_C.B0(r), _C.xl),
      skinPixels: () => {
        const r = document.createElement("canvas"),
          p = _C.j.hand_held;
        ((r.width = p.width), (r.height = p.height));
        const M = r.getContext("2d");
        M.drawImage(p, 0, 0);
        const F = M.getImageData(118, 200, 1, 1).data;
        return [F[0], F[1], F[2]];
      },
      level: () => _C.lt + 1,
      goLevel: (r) => (_C.nn(r - 1), _C.lt + 1),
      progress: () => ({
        level: _C.lt + 1,
        goal: _C.Xt().goal,
        debt: _C.Xt().debt,
        prog: JSON.parse(JSON.stringify(_C.Ce)),
        bank: _C.Q,
        canPay: _C.Na(),
        nextShown: _C.Ev(),
        modal: _C.K && _C.K.kind,
        ui: _C.pl.map((r) => ({ ...r })),
        endUI: _C.Ba.map((r) => ({ ...r })),
        next: { ..._C.xA },
        stored: { bank: localStorage.getItem(_C.P5), level: localStorage.getItem(_C.O5), prog: localStorage.getItem(_C.C5) },
      }),
      modalAct: _C.ta,
      tapNext: _C.Pv,
      payDebt: _C.er,
      resetProgress: _C.r1,
      levels: () =>
        _C.Tr.map((r) => ({
          name: r.name,
          goal: r.goal,
          debt: r.debt,
          balls: r.balls,
          cups: r.cups.map((p) => ({ value: p.value, scale: p.scale, move: p.move || null })),
          layers: r.layers.map((p) => ({ ...p, HP: _C.vu(p) })),
        })),
      cupLog: () => ({
        cupHits: _C.R.cupHits || [],
        cupCues: _C.R.cupCues || [],
        objHits: _C.R.objHits || [],
        broken: _C.R.broken || [],
        gchips: _C.At.filter((x) => x.t === "gchip").length,
      }),
      cupTrack: () =>
        _C.Nt.map((r) => ({
          x: r.body ? +r.body.position.x.toFixed(2) : null,
          vx: r.body ? +r.body.velocity.x.toFixed(3) : 0,
          a: r.body ? +_C.Wr(r).toFixed(3) : null,
          mv: r.mv,
          bx0: r.bx0,
          dead: r.dead,
          hitsTaken: r.hitsTaken || 0,
          maxHits: r.maxHits || 3,
          crackStage: r.crackStage || 0,
          bowl: !!r.bowl,
        })),
      capInfo: () =>
        _C.Nt.map((r) =>
          r.body
            ? r.body.parts
                .filter((p) => p.circleRadius)
                .map((p) => ({ x: +p.position.x.toFixed(2), y: +p.position.y.toFixed(2), r: p.circleRadius }))
            : [],
        ),
      settle: () => _C.As,
      sim(r) {
        for (let p = 0; p < r; p++) _C.qn();
        return (_C.zt(), _C.O);
      },
      dropAt(r, p) {
        ((_C.et.x = _C.et.tx = r), (_C.et.vx = p || 0), _C.Fn());
      },
      rimInfo() {
        const r = _C.Wt[_C.Wt.length - 1];
        return r
          ? {
              x: +r.position.x.toFixed(1),
              y: +r.position.y.toFixed(1),
              speed: +r.speed.toFixed(3),
              av: +r.angularVelocity.toFixed(4),
              restT: r.restT,
              settleT: r.settleT,
              state: _C.yt,
              dropT: _C.O - _C.$i,
              caps: _C.Nt.map((p) => p.caps),
              cups: _C.Nt.map((p) => {
                if (!p.body) return null;
                const M = _C.Nr(p, r.position.x, r.position.y);
                return {
                  lx: +M.x.toFixed(1),
                  ly: +M.y.toFixed(1),
                  top: p.top,
                  mx0: p.mx0,
                  min0: p.min0,
                  min1: p.min1,
                  mx1: p.mx1,
                };
              }),
            }
          : null;
      },
      addStatic(r, p, M, F, V) {
        const J = _C.on.rectangle(r, p, M, F, { isStatic: !0, angle: V || 0, friction: 0.6, label: "ramp" });
        return (_C.jt.add(_C.xe, J), J.id);
      },
      handles: () =>
        _C.Nt.map((r, p) => {
          const M = _C.Ql[p];
          let F = 0;
          for (let J = 0; J < M.d.length; J++) M.d[J] && M.x0 + ((J % M.cols) + 0.5) * M.cw >= r.mx1 && F++;
          const V = (r.W * _C.Zf()) / r.area0;
          return {
            cells0: r.hcells0,
            cells: F,
            cellA: +(M.cw * M.ch).toFixed(2),
            massBody: +(V * r.area0).toFixed(3),
            massHandle: +(V * r.hcells0 * M.cw * M.ch).toFixed(3),
            mass: r.body ? +r.body.mass.toFixed(3) : 0,
            mx1: r.mx1,
            hx1: r.hx1,
            top: r.top,
            FY: _C.xt,
          };
        }),
      geom: () => ({ H: _C.no, WY: _C.Ct, FY: _C.xt, VH: _C.X, cups: _C.Nt.map((r) => ({ top: r.top, mugy: r.mugy })) }),
      cupRows: (r) => {
        const p = _C.Ql[r],
          M = [];
        for (let F = 0; F < p.rows; F++) {
          let V = "";
          for (let J = 0; J < p.cols; J++) V += p.d[F * p.cols + J] ? "#" : ".";
          M.push(V);
        }
        return { x0: p.x0, y0: p.y0, cw: p.cw, ch: p.ch, rows: M };
      },
      setCamMode(r) {
        ((_C.No = r), r === "never" && ((_C.Wo = null), (_C.Cl = !1)));
      },
      openShop: _C.Ws,
      closeShop: _C.u1,
      buy: _C.yg,
      setBank(r) {
        _C.Q = r;
      },
      spawnAcid(r, p, M, F) {
        for (let V = 0; V < M; V++)
          _C.Kn.push({
            bx: r,
            x: r + (_C._() * 2 - 1) * 6,
            y: p + (_C._() * 2 - 1) * 3,
            vx: (_C._() * 2 - 1) * 0.8,
            vy: F || 0,
            budget: _C.$e.cells,
            life: _C.$e.life,
            dir: _C._() < 0.5 ? -1 : 1,
            water: !1,
          });
      },
      carve(r, p, M, F, V, J) {
        const ct = r === "floor" ? _C.ji : r === "cup" ? _C.Ql[p] : _C.Jo[p];
        let mt = 0;
        for (let Ft = 0; Ft < ct.d.length; Ft++) {
          const bt = Ft % ct.cols,
            ce = (Ft / ct.cols) | 0,
            Ve = ct.x0 + (bt + 0.5) * ct.cw,
            Mo = ct.y0 + (ce + 0.5) * ct.ch;
          ct.d[Ft] && Ve > M && Ve < V && Mo > F && Mo < J && (_C.f1(ct, Ft), mt++);
        }
        return (ct.kind === "pane" ? _C.Sh(p) : _C.Wu(ct), mt);
      },
      acidDump: () =>
        _C.Kn.slice(0, 6).map((r) => ({
          x: +r.x.toFixed(1),
          y: +r.y.toFixed(1),
          vy: +r.vy.toFixed(2),
          b: r.budget,
          f: r.fade,
          w: r.water,
        })),
      projs: () =>
        _C.On.map((r) => ({
          item: r.item,
          x: +r.position.x.toFixed(2),
          y: +r.position.y.toFixed(2),
          vy: +r.velocity.y.toFixed(3),
          a: +r.angle.toFixed(3),
          mass: +r.mass.toFixed(3),
          ballMass: r.ballMass,
          f: _C.O - r.dropF,
        })),
      gHold: () => ({ ..._C.h1, meta: !!_C.Zo }),
      heldSprite: () =>
        _C.yt !== "aim"
          ? "open-empty"
          : (_C.xa(),
            _C.ae === "grenade"
              ? _C.fe.handGrenadeArt
                ? "art"
                : _C.fe.fist
                  ? "fist"
                  : _C.fe.handGrenade
                    ? "grip"
                    : "open"
              : _C.ae === "acid"
                ? "open+balloon"
                : "ball-hand"),
      select: _C.c1,
      hotRect: _C.F4,
      counts: () => ({ ball: _C.ya("ball"), grenade: _C.ya("grenade"), acid: _C.ya("acid") }),
      gripPx: () => (_C.fe.handGrenade ? 1 : 0),
      holes() {
        return _C.Jo.map((r, p) => {
          const M = [];
          if (_C.$t[p].S <= 0) return M;
          let F = 0;
          for (; F < r.cols;)
            if (_C.Bu(r, F)) F++;
            else {
              const V = F;
              for (; F < r.cols && !_C.Bu(r, F);) F++;
              M.push({ x0: V * r.cw, x1: F * r.cw, w: (F - V) * r.cw });
            }
          return M;
        });
      },
      acidState: () => ({
        n: _C.Kn.length,
        settled: _C.Kn.filter((r) => r.settled).length,
        water: _C.Kn.filter((r) => r.water).length,
      }),
      masks() {
        return {
          panes: _C.Jo.map((r) => r.eaten),
          cups: _C.Ql.map((r) => r.eaten),
          floor: _C.ji.eaten,
          cupBodies: _C.Ql.map((r) => r.bodies.length),
        };
      },
      perf: () => ({ ..._C.Fc }),
      lockCam(r) {
        _C.If = r;
      },
      hud(r) {
        ((_C.Ao = !r), (_C.oa.style.display = r ? "" : "none"));
      },
      setConfig(r) {
        ((_C.B = JSON.parse(JSON.stringify(r))), _C.da());
      },
      openPanel: _C.ac,
      closePanel: _C.ue,
      config: () => _C.B,
      layers: () =>
        _C.$t.map((r) => ({ T: r.T, S: r.S, HP: r.HP, hits: _C.Zd(r, _C.B.ball.weight), yImg: r.y * 2, hImg: r.h * 2 })),
      setHandX(r) {
        _C.et.x = _C.et.tx = r;
      },
      drop: _C.Fn,
      retry: _C.N4,
      hideHint() {
        ((_C.Hu = !0), (_C.Lc = 0));
      },
      fuse: () => _C.A5,
      explodeAt: (r, p) => _C.u2(r, p, null),
      blast: () => ({ ..._C._i }),
      movers: () => ({
        balls: _C.Wt.map((r) => ({
          no: r.no,
          x: +r.position.x.toFixed(1),
          y: +r.position.y.toFixed(1),
          left: +(r.af != null ? r.af : 1).toFixed(3),
          sc: +(r.sc || 1).toFixed(3),
          mass: +r.mass.toFixed(3),
          pits: r.pits ? r.pits.length : 0,
          scored: !!r.scored,
          restT: r.restT,
        })),
        proj: _C.On.map((r) => ({ item: r.item, left: +(r.af != null ? r.af : 1).toFixed(3), mass: +r.mass.toFixed(3) })),
        chunks: _C.ha.length,
        stuck: _C.Kn.filter((r) => r.stuck).length,
        dissolved: _C.R.dissolved || [],
        eaten: _C.R.acidMove || 0,
      }),
      testBalloon(r, p, M, F, V) {
        return _C.yt !== "aim"
          ? !1
          : (_C.Me.push("acid"),
            (_C.ae = "acid"),
            _C.Fn(),
            _C.ot.setPosition(_C.ge, { x: r, y: p }),
            _C.ot.setVelocity(_C.ge, { x: M, y: F }),
            (_C.ge.noWater = !!V),
            !0);
      },
      balloon: () =>
        _C.On.filter((r) => r.item === "acid").map((r) => ({
          x: +r.position.x.toFixed(2),
          y: +r.position.y.toFixed(2),
          vy: +r.velocity.y.toFixed(3),
          f: _C.O,
        })),
      brokenAlpha: () => _C.Nt.map((r) => +_C.Kx(r).toFixed(3)),
      cups: () =>
        _C.Nt.map((r, p) => ({
          i: p,
          W: r.W,
          S: r.S,
          T: r.T,
          HP: r.HP,
          damage: +r.damage.toFixed(2),
          mass: r.body ? +r.body.mass.toFixed(3) : 0,
          ballMass: +_C.Zf().toFixed(3),
          x: r.body ? +r.body.position.x.toFixed(1) : null,
          y: r.body ? +r.body.position.y.toFixed(1) : null,
          angle: r.body ? +_C.Wr(r).toFixed(3) : null,
          dead: r.dead,
          gone: r.gone,
          wallsOK: r.wallsOK,
          wallL: r.wallL,
          wallR: r.wallR,
          gap: r.gap,
          pays: _C.Kc(r),
          cells: _C.Ql[p].d.reduce((M, F) => M + F, 0),
          speed: r.body ? +r.body.speed.toFixed(3) : 0,
        })),
      chunks: () => _C.ha.length,
      waterState: () => {
        let r = 0;
        for (let p = 0; p < _C.ho; p++) r = Math.max(r, Math.abs(_C.ql[p]));
        return { rip: +r.toFixed(2), bubbles: _C.bo.length };
      },
      info() {
        return {
          flying: _C.Pa(),
          camFollow: _C.Cl,
          camMode: _C.No,
          state: _C.yt,
          seed: _C.k0,
          frame: _C.O,
          shards: _C.ul.length,
          segs: _C.Fe.map((r) => ({ p: r.pane, x0: Math.round(r.x0), x1: Math.round(r.x1), d: +r.damage.toFixed(2) })),
          ball: _C.ge ? { x: +_C.ge.position.x.toFixed(1), y: +_C.ge.position.y.toFixed(1), v: +_C.ge.speed.toFixed(2) } : null,
          shardYs: _C.ul.map((r) => Math.round(r.position.y)),
          stats: _C.R,
          ballsLeft: _C.Kt,
          balls: _C.Wt.map((r) => ({ x: +r.position.x.toFixed(1), y: +r.position.y.toFixed(1), inMug: !!r.inMug })),
          ballMass: _C.ge ? +_C.ge.mass.toFixed(3) : null,
          hand: { x: _C.et.x, tx: _C.et.tx },
          respawnF: _C.R0,
          camY: _C.vt,
          camManual: _C.rn,
          camMode: _C.No,
          snapping: !!_C.Wo,
          shopOpen: _C.He,
          stock: { ..._C.si },
          inv: [..._C.Me],
          sel: _C.ae,
          extraBalls: _C.ci,
          acid: _C.Kn.length,
          acidWater: _C.Kn.filter((r) => r.water).length,
          acidBubblesLive: _C.bo.filter((r) => r.acid).length,
          proj: _C.On.length,
          lastSnap: _C.rx,
          dropFrame: _C.$i,
          H: _C.no,
          WY: _C.Ct,
          FY: _C.xt,
          MTOP: _C.rh,
          bank: _C.Q,
          earned: _C.Ca,
          cupScores: _C.Cu,
          cups: _C.Nt.map((r) => ({ x0: r.mx0, x1: r.mx1, in0: r.min0, in1: r.min1, top: r.top, value: r.value })),
          scores: _C.R.scores || [],
          ccd: _C.R.ccd || 0,
          handState: _C.yt === "aim" ? "holding" : "empty",
        };
      },
    };
  });

try {
    setTimeout(function () {
      try {
        _C.le();
        _C.v122yLoad();
      } catch (e) {}
    }, 0);
  } catch (e) {}
})();
