// Main loop boot init, rAF ticker & pointer/touch/key input helpers
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _P = (_C._mlParts = _C._mlParts || []);
  _P.push(function (_M) {

((_C.sh.width = 576), (_C.sh.height = _C.j.band_base.height), (_C.t6.imageSmoothingEnabled = !1), _C.buildItemSprites());
    {
      const r = _C.activeSkin;
      for (const p of _C.Oo) _C.setBallSkin(p.id);
      _C.setBallSkin(r);
    }
    const t = _C.loadSavedRun();
    if (
      (t
        ? ((_C.B = _C.getLevelConfig(_C.levelIndex, !1)), _C.rebuildLevelPhysics(), _C.restoreSaveSnapshot(t), (_C.b0 = t), t.homePaused ? ((_C.Oa = !0), (_C.currentScreen = "main")) : t.inPlay && (_C.currentScreen = null))
        : _C.rebuildLevelPhysics(),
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
      document.visibilityState === "hidden" && _C.flushAllSaves();
    }),
      window.addEventListener("pagehide", _C.flushAllSaves));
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
      (_C.He || _C.K || _C.En || (_C.currentScreen && !(typeof _C.ba == "function" && _C.ba())) || _C.$x) && (n = 0);
      const M = performance.now();
      for (; n >= 1e3 / 60 && p < 4;) (typeof _C.ba == "function" && _C.ba() ? _C.E1() : _C.stepPhysicsFrame(), (n -= 1e3 / 60), p++);
      p === 4 && (n = 0);
      const F = performance.now();
      _C.renderDtbFrame();
      const V = performance.now();
      (p && (_C.Fc.step = _C.Fc.step * 0.95 + ((F - M) / p) * 0.05),
        (_C.Fc.render = _C.Fc.render * 0.95 + (V - F) * 0.05),
        _C.Fc.n++,
        requestAnimationFrame(l));
    }
    requestAnimationFrame(l);
    _M.o = {
        objs: () =>
          _C.boardObjects.map((r) => ({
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
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        genSeed: () => _C.ks,
        info: () => ({
          level: _C.levelIndex + 1,
          complexity: _C.K5(),
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          seed: _C.B.genSeed,
          H: _C.no,
          FY: _C.xt,
          bank: _C.runBank,
          earned: _C.levelEarned,
          ballsLeft: _C.ballsLeft,
          inv: [..._C.Me],
          sel: _C.ae,
          state: _C.dropState,
          frame: _C.simFrame,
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
          _C.activeBalls.map((r) => ({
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
            (_C.dropState = "aim"),
            V.heavy
              ? (_C.Me.push("heavy"), (_C.ae = "heavy"))
              : V.feather
                ? (_C.Me.push("feather"), (_C.ae = "feather"))
                : (_C.ballsLeft++, (_C.ae = "ball")),
            _C.dropCurrentBall());
          const J = _C.ge;
          return (
            _C.ot.setPosition(J, { x: r, y: p }),
            _C.ot.setVelocity(J, { x: M || 0, y: F || 0 }),
            V.x2 && ((J.x2F = _C.simFrame), (J.x2Rest = 0)),
            J.no
          );
        },
        hitObj(r, p) {
          const M = _C.boardObjects[r];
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
          return ((_C.B.objs = r), p && (_C.B.bumpers = p), _C.Kl(), _C.rebuildLevelPhysics(), _C.boardObjects.length);
        },
        objR: (r) => {
          const p = _C.boardObjects[r];
          return p && p.body ? { min: p.body.bounds.min, max: p.body.bounds.max } : null;
        },
      };
    _M.i = {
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
          balls: _C.ballsLeft,
          bank: _C.runBank,
          stock: { ..._C.si },
        }),
        wheel: (r) => {
          const p = _C.boardObjects.filter((M) => M.k === "wheel")[r || 0];
          return p ? { x: p.x, y: p.y, busy: !!p.busy, res: p.res, q: p.q || 0, ang: +_C.Ix(p, _C.simFrame).toFixed(3) } : null;
        },
        canv: () => ({ bgT: _C.po ? [_C.po.width, _C.po.height] : null }),
        wheelLog: () => _C.R.wheel || [],
        popShop: () => _C.R.popShop || 0,
        endUI: () => _C.Ba.map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h, label: r.label })),
      };
    _M.c = {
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
          const J = _C.activeBalls[r];
          return J ? (_C.ot.setPosition(J, { x: p, y: M }), _C.ot.setVelocity(J, { x: F || 0, y: V || 0 }), !0) : !1;
        },
        moveShard: (r, p, M) => {
          const F = _C.ul[r];
          return F ? (_C.ot.setPosition(F, { x: p, y: M }), _C.ot.setVelocity(F, { x: 0, y: 0 }), !0) : !1;
        },
        balls: () =>
          _C.activeBalls.map((r) => ({
            x: +r.position.x.toFixed(1),
            y: +r.position.y.toFixed(1),
            vy: +r.velocity.y.toFixed(2),
            af: r.af == null ? 1 : +r.af.toFixed(3),
            goo: r.gooF != null ? _C.simFrame - r.gooF : null,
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
      };
    _M.s = {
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
            ? (_C.breakGlassPane(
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
      };
    _M.f = {
        SHOT: _C.Yc,
        STICKY: _C.ua,
        SPEED: _C.C0,
        FEATHER: _C.Eo,
        SKY_TR: _C.Ia,
        SKY_TR_F: _C._u,
        POOL: _C.qi,
        HOT: _C.pi,
        objs: () =>
          _C.boardObjects.map((r) => ({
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
          _C.activeBalls.map((r) => ({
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
            stick: r.stick ? { k: r.stick.o.k, age: _C.simFrame - r.stick.f } : null,
            coat: r.gooCoat ? _C.simFrame - r.gooCoat.f : null,
            af: r.af == null ? 1 : +r.af.toFixed(3),
            sc: +(r.sc || 1).toFixed(3),
            pool: r.poolF0 != null ? _C.simFrame - r.poolF0 : null,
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
        frame: () => _C.simFrame,
      };
    _M.u = {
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
          _C.boardObjects.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(1),
            y: +r.y.toFixed(1),
            float: !!r.float,
            gone: r.gone,
            on: r.k === "geyser" ? _C.Qu(r) : void 0,
          })),
        geyser: () => _C.R.geyser || 0,
      };
    _M.d = {
        wind: () => _C.Bs,
        cfgWind: () => _C.B.wind || null,
        panes: () => _C.$t.map((r) => ({ boss: !!r.boss, jack: r.jack, paid: !!r.bossPaid, y: r.y, h: r.h })),
        objs: () =>
          _C.boardObjects.map((r) => ({
            k: r.k,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            gone: r.gone,
            dmg: r.dmg,
            cr: r.cr.length,
            len: r.len,
          })),
        cups: () =>
          _C.boardCups.map((r) => ({ x: r.body ? +r.body.position.x.toFixed(2) : null, mv: r.mv ? r.mv.A : 0, bowl: !!r.bowl })),
        setFrame: (r) => {
          _C.simFrame = r;
        },
        FL: _C.qo,
        floatPush: (r, p) => {
          for (const M of _C.boardObjects) M.float && M.body && _C.ot.setVelocity(M.body, { x: r, y: p });
        },
        cupInfo: () =>
          _C.boardCups.map((r) => ({
            top: r.top,
            min0: r.min0,
            min1: r.min1,
            pays: r.body ? _C.Kc(r) : !1,
            ang: r.body ? +_C.Wr(r).toFixed(3) : null,
            bx: r.body ? +r.body.position.x.toFixed(1) : null,
          })),
        ballCup: () =>
          _C.activeBalls.map((r) => ({
            x: +r.position.x.toFixed(1),
            y: +r.position.y.toFixed(1),
            cup: r.cup,
            scored: !!r.scored,
            inG: !!r.inFloatG,
          })),
        floatOverlap: () => {
          const r = [];
          for (const p of _C.boardObjects) {
            if (!p.float || !p.body || p.gone) continue;
            const M = p.body.parts.slice(1);
            for (const F of _C.boardCups)
              if (F.body)
                for (const V of F.body.parts.slice(F.body.parts.length > 1 ? 1 : 0))
                  for (const J of M) {
                    const ct = Matter.Collision.collides(J, V);
                    ct && ct.collided && r.push({ cup: _C.boardCups.indexOf(F), depth: +ct.depth.toFixed(2) });
                  }
          }
          return r;
        },
        floatg: () =>
          _C.boardObjects.filter((r) => r.float && !r.gone && r.body).map((r) => ({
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
          return p ? (_C.breakGlassPane(p, (p.x0 + p.x1) / 2, { label: "test" }, { x: 0, y: 6 }, "test"), !0) : !1;
        },
      };
    _M.h = {
        JACK: _C.mc,
        WIND: _C.vs,
        SHOTG: _C.ln,
        GEY: _C.Rl,
        geyser: () =>
          _C.boardObjects.filter((r) => r.k === "geyser" && !r.gone).map((r) => ({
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
        cupAng: () => _C.boardCups.map((r) => (r.body ? +_C.Wr(r).toFixed(3) : null)),
      };
    _M.y = {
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
        fanOn: (r) => _C.Ih(_C.boardObjects[r]),
        skipIntro: _C.sa,
        intro: () => _C.E && _C.E.intro,
        startIntro: _C.gc,
        acid: () => _C.Kn.filter((r) => r.up).map((r) => ({ x: r.x, y: r.y, vy: r.vy })),
        splat: (r, p, M) => _C.y0({ x: r, y: p, r: _C.pe.gooR }, _C.boardObjects[M]),
        objAng: () => _C.boardObjects.map((r) => +(r.ang || 0).toFixed(3)),
        devMenu: _C.s0,
        devAct: _C.c0,
        enterDev: _C.Ci,
        monDie: _C.Bi,
        monLose: _C.Nf,
        hand: () => _C.et,
        modal: () => _C.K && _C.K.kind,
        modalAct: _C.handleModalAction,
        bossCfg: _C.pc,
        l1Design: _C.s5,
        FY: () => _C.xt,
        H: () => _C.no,
        hip: _C._h,
        setFrame: (r) => {
          _C.simFrame = r;
        },
      };
    _M.x = {
        menu: () => _C.currentScreen,
        setMenu: (r) => {
          _C.currentScreen = r;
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
      };
    _M.g = {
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
          _C.boardObjects.filter((r) => r.k === "worm").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            pair: r.pair,
            gone: !!r.gone,
          })),
        tick: (r) => {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, ballsLeft: _C.ballsLeft, state: _C.dropState };
        },
      };
    _M.b = {
        wzone: () => _C.Da,
        cfgWzone: () => (_C.B && _C.B.wzone) || null,
        ballsLeft: () => _C.ballsLeft,
        ballHudF: () => _C.zc,
        pops: () => _C.de.slice(-8).map((r) => ({ txt: r.txt, f: r.f, big: !!r.big })),
        gooDirect: () => _C.R.gooDirect || [],
        gooSplat: () => _C.R.gooSplat || [],
        flyGoo(r, p, M, F, V) {
          const J = { x: r, y: p, vx: M, vy: F, r: _C.pe.gooR },
            ct = [];
          for (
            let mt = 0;
            mt < (V || 1) && (_C.m5(J, _C.simFrame), ct.push({ x: +J.x.toFixed(2), y: +J.y.toFixed(2), dead: !!J.dead }), !J.dead);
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, ballsLeft: _C.ballsLeft, state: _C.dropState };
        },
      };
    _M.m = {
        placeBarrier: _C.W4,
        BAR: _C.Ns,
        PUP: _C.Jh,
        nextBoost: () => _C.Ya,
        setBoost: (r) => {
          _C.Ya = r;
        },
        buyPack: _C.Ng,
        startPackOpen: _C.openOwnedPack,
        closePackOpen: _C.Yg,
        packBank: () => _C.ht,
        setPackBank: (r) => {
          ((_C.ht = r), _C.scheduleEconomySave());
        },
        packHeld: () => _C._e,
        setPackHeld: (r) => {
          ((_C._e = r), _C.scheduleEconomySave());
        },
        packCol: () => _C.hn,
        packOpenedN: () => _C.lr,
        resetHoloFirst: () => {
          ((_C.lr = 0), _C.scheduleEconomySave());
        },
        rollPackCards: _C.fp,
        PACK_PRICE: _C.Gr,
        PACK_START: _C.Va,
        gooDirect: () => _C.R.gooDirect || [],
      };
    _M.k = {
        drop: () => _C.dropCurrentBall(),
        dropItem: (r) => _C.useSpecialItem(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.dropState,
        pups: () =>
          _C.boardObjects.filter((r) => r.k === "pup" || r.k === "gold" || r.k === "splitter" || r.k === "star").map((r) => ({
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
          _C.activeBalls.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, ballsLeft: _C.ballsLeft, state: _C.dropState };
        },
      };
    _M.v = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        designLv: _C.Ra,
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          balls: _C.B.balls,
          ballsLeft: _C.ballsLeft,
          FY: _C.xt,
          H: _C.no,
          lengthK: _C.B.lengthK || null,
          wzone: _C.B.wzone || null,
          designN: _C.B.designN || null,
          noWater: !!_C.B.noWater,
          state: _C.dropState,
          camMax: _C.wn(),
        }),
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.dropState,
        balls: () =>
          _C.activeBalls.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vy: +r.velocity.y.toFixed(3),
          })),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, ballsLeft: _C.ballsLeft, state: _C.dropState };
        },
      };
    _M.A = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          balls: _C.B.balls,
          ballsLeft: _C.ballsLeft,
          FY: _C.xt,
          H: _C.no,
          lengthK: _C.B.lengthK || null,
          wzone: _C.B.wzone || null,
          designN: _C.B.designN || null,
          liveFix: !!_C.B.liveFix,
          noWater: !!_C.B.noWater,
          state: _C.dropState,
        }),
        hud() {
          const r = _C.Ce[_C.levelIndex] || { earned: 0 },
            p = r.earned || 0,
            M = _C.Xt().goal,
            F = !_C.B.boss && p >= M;
          return {
            bank: _C.runBank,
            debt: _C.Xt().debt,
            have: p,
            goal: M,
            str: _C.formatDollars(p) + "/" + _C.formatDollars(M),
            haveCol: F ? "green" : "red",
            met: F,
            sBig: 2,
            sHave: 1.35,
            boss: !!_C.B.boss,
          };
        },
        setEarned(r) {
          (_C.Ce[_C.levelIndex] || (_C.Ce[_C.levelIndex] = {}), (_C.Ce[_C.levelIndex].earned = r), r >= _C.Xt().goal && (_C.Ce[_C.levelIndex].reached = !0));
        },
        starKind: () => _C.vh,
        resetStarKind() {
          _C.vh = null;
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        state: () => _C.dropState,
        balls: () =>
          _C.activeBalls.filter((r) => !r.dissolved && !r.acidGone).map((r) => ({
            x: +r.position.x.toFixed(2),
            y: +r.position.y.toFixed(2),
            vy: +r.velocity.y.toFixed(3),
          })),
        objs: () =>
          _C.boardObjects.filter((r) => !r.gone).map((r) => ({
            k: r.k,
            typ: r.typ || null,
            x: +r.x.toFixed(2),
            y: +(+r.y || 0).toFixed(2),
          })),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, ballsLeft: _C.ballsLeft, state: _C.dropState };
        },
      };
    _M.T = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          bank: _C.runBank,
          balls: _C.B.balls,
          FY: _C.xt,
          lengthK: _C.B.lengthK || null,
        }),
        hud() {
          const r = !_C.B.boss && _C.runBank >= _C.Xt().goal;
          return {
            bank: _C.runBank,
            debt: _C.Xt().debt,
            goal: _C.Xt().goal,
            str: _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(_C.Xt().goal),
            balCol: _C.B.boss ? null : r ? "green" : "red",
            goalCol: _C.B.boss ? null : "green",
            met: r,
            gold: _C.formatDollars(_C.runBank),
            sBig: 2,
            sGold: 1.5,
            sLv: 1.5,
            lvTxt: (_C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1)) + " C" + String(_C.K5().toFixed(1)).replace(".", "\xB7"),
            boss: !!_C.B.boss,
          };
        },
        setBank(r) {
          _C.runBank = r;
        },
        setEarned(r) {
          (_C.Ce[_C.levelIndex] || (_C.Ce[_C.levelIndex] = {}), (_C.Ce[_C.levelIndex].earned = r));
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
      };
    _M.C = {
        loadLive(r) {
          ((_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          bank: _C.runBank,
          payDebt: _C.Xt().debt,
          FY: _C.xt,
          WY: _C.Ct,
          noWater: !!_C.B.noWater,
          cupPass: !!_C.B.cupPass,
          lengthK: _C.B.lengthK || null,
          boss: !!_C.B.boss,
        }),
        hud() {
          const r = !_C.B.boss && _C.runBank >= _C.ih(),
            p = _C.co(),
            M = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            F = !_C.jl() && p != null ? "DEBT " + _C.formatDollars(p) : "",
            V = M + (F ? "  " + F : "");
          return {
            bank: _C.runBank,
            debt: p,
            goal: _C.ih(),
            str: _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(_C.ih()),
            balCol: _C.B.boss ? null : r ? "green" : "red",
            goalCol: _C.B.boss ? null : "green",
            met: r,
            gold: _C.formatDollars(_C.runBank),
            sBig: 2,
            sGold: 1.5,
            sLv: _C.wt(V, 2) <= 200 ? 2 : 1.5,
            lvTxt: M,
            debtTxt: F,
            mid: V,
            hasCplx: /C\d/.test(V),
            boss: !!_C.B.boss,
            pay: _C.formatDollars(p),
          };
        },
        setBank(r) {
          _C.runBank = r;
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
          _C.boardObjects.filter((r) => r.k === "shot").map((r) => ({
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
          _C.boardCups.map((r) => ({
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, state: _C.dropState };
        },
      };
    _M.H = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        designLv: _C.Ra,
        liveLv: _C.p0,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          goal: _C.Xt().goal,
          debt: _C.Xt().debt,
          goalIsDebt: _C.Xt().goal === _C.Xt().debt,
          bank: _C.runBank,
          FY: _C.xt,
          WY: _C.Ct,
          boss: !!_C.B.boss,
          payState: _C._a(),
        }),
        hud() {
          const r = _C.co(),
            p = !_C.B.boss && _C.runBank >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1);
          return {
            bank: _C.runBank,
            debt: r,
            goal: r,
            str: _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(r),
            balCol: _C.B.boss ? null : p ? "green" : "red",
            debtCol: "red",
            met: p,
            gold: _C.formatDollars(_C.runBank),
            sBig: 2,
            sGold: 1.5,
            sLv: 2,
            lvTxt: M,
            mid: M,
            hasDebtLabel: !1,
            boss: !!_C.B.boss,
            pay: _C.formatDollars(r),
          };
        },
        setBank(r) {
          ((_C.runBank = r), _C.Ce[_C.levelIndex] && _C.runBank >= _C.co() && ((_C.Ce[_C.levelIndex].reached = !0), (_C.Ce[_C.levelIndex].stayed = !0)));
        },
        payState: _C._a,
        payDebt: _C.payLevelDebt,
        SHOT_BONUS: _C.hi,
        SHOTG: _C.ln,
        VES: _C.Hi,
        shots: () =>
          _C.boardObjects.filter((r) => r.k === "shot").map((r) => ({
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
          _C.boardCups.map(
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
          _C.boardObjects.filter((r) => r.k === "vessel" && !r.gone).map((r) => ({
            v: r.v,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
          })),
        bonuses: () => (_C.R.shotBonus || []).slice(),
        pops: () => _C.de.slice(-12).map((r) => ({ txt: r.txt, f: r.f })),
        bonusMsg: () => _C.Je && { txt: _C.Je.txt, v: _C.Je.v, f: _C.Je.f },
        bank: () => _C.runBank,
        earned: () => _C.levelEarned,
        reached: () => !!(_C.Ce[_C.levelIndex] && _C.Ce[_C.levelIndex].reached),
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
            _C.activeBalls.push(F),
            _C.jt.add(_C.xe, F),
            _C.El.push({ b: F, f: _C.simFrame, item: null, done: !1 }),
            (_C.dropState = "falling"),
            { x: F.position.x, y: F.position.y, no: F.no }
          );
        },
        nestShotInBowl() {
          const r = _C.boardObjects.find((Ve) => Ve.k === "shot" && !Ve.gone),
            p = _C.boardCups.find((Ve) => Ve.bowl && Ve.body) || _C.boardCups.find((Ve) => Ve.body);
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
          let bt = _C.activeBalls.find((Ve) => !Ve.dissolved);
          bt || (bt = null);
          const ce = bt ? null : this.spawnBall(J, ct);
          return (
            (bt = _C.activeBalls.find((Ve) => !Ve.dissolved)),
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, state: _C.dropState, bank: _C.runBank, reached: !!(_C.Ce[_C.levelIndex] && _C.Ce[_C.levelIndex].reached) };
        },
      };
    _M.I = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          debt: _C.Xt().debt,
          bank: _C.runBank,
          FY: _C.xt,
          boss: !!_C.B.boss,
          BOSS_EVERY: _C.yu,
          devReq: _C.te,
          reqNames: _C.Hn.map((r) => r.name),
        }),
        hud() {
          const r = _C.co(),
            p = !_C.B.boss && _C.runBank >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            F = _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(r) + " DEBT";
          let V = 2;
          return (
            _C.wt(F, V) > _C.S - 96 && (V = 1.5),
            {
              bank: _C.runBank,
              debt: r,
              str: F,
              balCol: _C.B.boss ? null : p ? "green" : "red",
              debtCol: "red",
              met: p,
              gold: _C.formatDollars(_C.runBank),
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
          _C.runBank = r;
        },
        plats: () =>
          _C.boardObjects.filter((r) => r.k === "paddle" || r.k === "slab").map((r) => ({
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
          const r = _C.boardCups.filter((p) => p.body && !p.dead).map((p, M) => ({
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
          for (const p of _C.boardObjects)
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
            J = _C.boardObjects.filter((mt) => mt.k === "paddle" && mt.mv && !mt.gone);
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
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2) }),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, state: _C.dropState, camY: _C.vt };
        },
      };
    _M.D = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq: (r) => {
          _C.$o(r);
        },
        liveLv: _C.p0,
        designLv: _C.Ra,
        bossCfg: _C.pc,
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        info: () => ({
          level: _C.levelIndex + 1,
          name: _C.Xt().name,
          cfgName: _C.B && _C.B.name,
          debt: _C.co(),
          cfgDebt: _C.B && _C.B.debt,
          goal: _C.Xt().goal,
          bank: _C.runBank,
          FY: _C.xt,
          boss: !!_C.B.boss,
          BOSS_EVERY: _C.yu,
          devReq: _C.te,
          reqNames: _C.Hn.map((r) => r.name),
          lvl: _C.B && _C.B.lvl,
          genN: _C.B && _C.B.genSeed,
          modal: _C.K && _C.K.kind,
          state: _C.dropState,
        }),
        hud() {
          const r = _C.co(),
            p = _C.runBank >= r,
            M = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            F = _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(r) + " DEBT";
          let V = 2;
          return (
            _C.wt(F, V) > _C.S - 96 && (V = 1.5),
            {
              bank: _C.runBank,
              debt: r,
              str: F,
              balCol: _C.B.boss && _C.E && _C.E.intro ? null : p ? "green" : "red",
              debtCol: "red",
              met: p,
              gold: _C.formatDollars(_C.runBank),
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
          ((_C.runBank = r), _C.Ce[_C.levelIndex] && _C.runBank >= _C.co() && ((_C.Ce[_C.levelIndex].reached = !0), (_C.Ce[_C.levelIndex].stayed = !0)));
        },
        skipIntro: _C.sa,
        monDie: (r) => _C.Bi(r || "test"),
        modalAct: _C.handleModalAction,
        payDebt: _C.payLevelDebt,
        canPay: () => _C.Na(),
        payState: () => _C._a(),
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2) }),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return {
            frame: _C.simFrame,
            state: _C.dropState,
            camY: _C.vt,
            modal: _C.K && _C.K.kind,
            level: _C.levelIndex + 1,
            boss: !!_C.B.boss,
            dead: !!(_C.E && _C.E.dead),
          };
        },
      };
  });
})();
