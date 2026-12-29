// window.GAME public bridge API & main-loop _C.e6 boot trigger
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _P = (_C._mlParts = _C._mlParts || []);
  _P.push(function (_M) {

window.GAME = {
      ready: !0,
      v122Trader: {
        open() {
          _C.clearHoverState();
          _C.currentScreen = "pctrader";
          _C.Ut = null;
          _C.renderDtbFrame();
          return _C.currentScreen;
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
        ui: () => ({ cats: _C.uiHitboxes.cats || [], occ: _C.uiHitboxes.catOcc || [] }),
        drop: (r, p) => _C.l4(_C.wr(), r, p, 0),
        meowN: () => _C.Ly.slice(),
        stats: () => (_C.R.v119j || []).slice(-40),
        scaleAt: (r) => _C.wr().s(r),
        meow: (r, p) => (_C.ensureAudioContext(), (_C.Sf = 0), _C.nc(r, p)),
        shade: () => _C.gd(),
        sq: () => _C.Zn.map((r) => r.sqT || 0),
        throwOpts: (r) => _C.jb(r),
      },
      v119h: {
        cupsI: () =>
          _C.boardCups.map((r) => ({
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
          return ((_C.vt = r), (_C.If = r), _C.renderDtbFrame(), _C.vt);
        },
        camMax: () => _C.wn(),
        fy: () => _C.xt,
      },
      v119g: {
        devs: () =>
          _C.boardObjects.filter((r) => r.k === "slot" || r.k === "wheel")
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
              _C.boardCups.filter((r) => r.jackCup).map((r) => ({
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
        cur: () => _C.levelIndex,
        payDebt: () => _C.payLevelDebt(),
        setBank(r) {
          return ((_C.runBank = r), _C.runBank);
        },
        bank: () => _C.runBank,
        packBank: () => _C.ht,
        modal: () => _C.K && _C.K.kind,
        act: (r) => _C.handleModalAction(r),
        redo: () => _C.ma(),
        state: () => _C.dropState,
        ballsLeft: () => _C.ballsLeft,
        skipIntro: () => _C.sa(),
      },
      v119e: {
        toHome() {
          return (_C.clearHoverState(), (_C.Ae = null), (_C.currentScreen = "main"), (_C.io = null), (_C.K = null), (_C.Le = null), (_C.Ut = null), _C.currentScreen);
        },
        payRentAll() {
          let r = 0;
          for (const p of _C.N1().missed) _C.payBillByKind("rent", _C.we(p)) && r++;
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
        ui: () => _C.uiHitboxes,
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
          lines: (_C.uiHitboxes.pawsInfo || []).map((r) => r.s),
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
          s: _C._n[_C.Q0(_C.currentScreen)],
          max: _C.bcMax(_C.Q0(_C.currentScreen), _C.ne),
          pull: _C.uiHitboxes.webPull || null,
          cartIcon: _C.uiHitboxes.webCartIcon || null,
          bannerX: _C.bonyBannerScrollX,
          bannerMax: _C.BC_BAN.max,
          bannerRect: _C.BC_BAN.rect,
          bannerTrack: _C.BC_BAN.track,
        }),
        web: () => ({
          site: _C.Q0(_C.currentScreen),
          page: _C.ne,
          cart: JSON.parse(JSON.stringify(_C.va)),
          qty: _C.Ri,
          own: { ..._C.ll },
          msg: _C.Yl && _C.Yl.txt,
          btns: (_C.uiHitboxes.webBtns || []).map((r) => ({ ...r })),
        }),
        held: () => _C._e,
        worth: () => _C.ht,
      },
      v117: {
        blog: (r) => ((_C.fl = r ? [] : null), 1),
        bdump: () => _C.fl,
        paid: (r, p) => {
          _C.lo = { from: 1, debt: r, f: _C.simFrame, t: performance.now(), carry: null };
        },
        side: () => _C.getHudButtons().map((r) => ({ ...r })),
        tune: () => _C.vl,
      },
      v116: {
        goal: () => _C.s2(),
        bannerOn: () => _C.c2(),
        payState: () => _C._a(),
        paidOn: () => !!(_C.lo && performance.now() - _C.lo.t < _C.a2 + _C.$h),
        hudMsgOn: () => !!(_C.kn && _C.kn.t != null && performance.now() - _C.kn.t < _C.o2),
        setMsg: (r) => {
          _C.kn = { txt: r, f: _C.simFrame, t: performance.now() };
        },
        bonus: (r) => {
          _C.Je = { txt: r, v: null, f: _C.simFrame, t: performance.now() };
        },
        bonusOn: () => !!(_C.Je && performance.now() - _C.Je.t < _C.i2 + _C.r2),
        skyOn: () => !!_C.kt,
        playSky: () => _C.Eh(),
        skipSky: (r) => _C.P0(r),
        enterDev: (r) => _C.Ci(r),
        devAct: (r, p) => _C.c0(r, p),
        debt: () => _C.Xt().debt,
        bank: () => _C.runBank,
        payDebt: (r) => _C.payLevelDebt(r),
        modalAct: (r) => _C.handleModalAction(r),
        setBank: (r) => {
          _C.runBank = r;
        },
        end: () => _C.jh(),
        state: () => _C.dropState,
        setCam: (r) => {
          ((_C.vt = r), (_C.rn = !0), (_C.Ol = _C.simFrame + 1e5), (_C.Vo = 0));
        },
        cam: () => ({
          camY: _C.vt,
          camMax: _C.wn(),
          mmMin: _C.Sa,
          camManual: _C.rn,
          ptr: _C.nt ? Object.keys(_C.nt).join() : null,
          tr: _C.ctx2d.getTransform().toString(),
          ga: _C.ctx2d.globalAlpha,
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
        level: () => _C.levelIndex,
      },
      v115: { hudfx: _C.ri, ui: () => _C.uiHitboxes, glowK: _C.ep },
      v114: {
        payLabel: () => _C.uiHitboxes.payLabel || null,
        wall: () => ({ dy: _C.C4 }),
        red: _C.Rs,
        setDebt: (r) => ((_C.B.debt = r), _C.Xt().debt),
        debt: () => _C.Xt().debt,
        bank: () => _C.runBank,
        dots: () => (_C.uiHitboxes._dots || []).map((r) => ({ ...r })),
        casinoRou: () => _C.uiHitboxes.casinoRou || null,
      },
      v113: {
        st: () => ({
          sel: _C.ae,
          state: _C.dropState,
          bank: _C.runBank,
          ballsLeft: _C.ballsLeft,
          inv: [..._C.Me],
          pick: _C.En ? { ..._C.En } : null,
          menu: _C.currentScreen,
          shopOpen: _C.He,
          hudWake: _C.Af,
          alpha: _C.uiHitboxes.moneyHud ? _C.uiHitboxes.moneyHud.alpha : null,
          frame: _C.simFrame,
          balls: _C.activeBalls.length,
          drops: (_C.R.drops || []).length,
          hudWakes: (_C.R.hudWake || []).length,
        }),
        ui: () => ({
          money: _C.uiHitboxes.moneyHud,
          redo: _C.uiHitboxes.redoHud,
          slot: _C.uiHitboxes.hotSlot,
          picker: _C.uiHitboxes.picker,
          tiles: _C.uiHitboxes.pickTiles,
          corgi: _C.uiHitboxes.corgi,
        }),
        give: (r, p) => {
          for (let M = 0; M < (p || 1); M++) _C.Me.push(r);
          return _C.Me.length;
        },
        setInv: (r) => ((_C.Me.length = 0), r.forEach((p) => _C.Me.push(p)), _C.Me.length),
        setSel: (r) => ((_C.ae = r), _C.ae),
        fix: () => (_C.xa(), _C.ae),
        setBank: (r) => ((_C.runBank = r), _C.runBank),
        sleepHud: () => {
          _C.Af = performance.now() - 5e3;
        },
        light: (r) => (_C.Cb(!!r), _C.ml),
        side: () => _C.getHudButtons(),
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
      v104: _M.Z,
      v103: _M.Y,
      v102: _M.u0,
      v101: _M.f0,
      v100: _M.ys,
      v99: _M.Di,
      v98: _M.ra,
      v97: _M.So,
      v96: _M.ps,
      v95: _M.Ze,
      v94: _M.hs,
      v93: _M.cc,
      v92: _M.Sr,
      v91: _M.ds,
      v90: _M.us,
      v89: _M.Li,
      v88: _M.il,
      v87: _M.ko,
      v86: _M.yn,
      v85: _M.ia,
      v84: _M.Io,
      v83: _M.oe,
      v82: _M.Mn,
      v81: _M.eo,
      v80: _M.je,
      v79: _M.ke,
      v78: _M.Qt,
      v77: _M.Pt,
      v76: _M.gt,
      v75: _M.un,
      v74: _M.to,
      v73: _M.sn,
      v72: _M.qe,
      v71: _M.rt,
      v70: _M.pt,
      v69: _M.st,
      v68: _M.Mt,
      v67: _M._t,
      v66: _M.se,
      v65: _M.Qe,
      v64: _M.it,
      v63: _M.q,
      v62: _M.z,
      v61: _M.D,
      v60: _M.I,
      v59: _M.H,
      v58: _M.C,
      v57: _M.T,
      v56: _M.A,
      v55: _M.v,
      v54: _M.k,
      v53: _M.g,
      v52: _M.b,
      v51: _M.m,
      v50: _M.x,
      v44: _M.y,
      v44dbg: { hip: _C._h },
      v43: _M.h,
      v36: _M.c,
      v37: _M.s,
      v38: _M.f,
      v39: _M.u,
      v40: _M.d,
      v30: _M.o,
      v31: _M.i,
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
        openShop: () => _C.openItemShop(),
        shopUI: () => JSON.parse(JSON.stringify(_C.Lr)),
      },
      v33: {
        set: () => ({ ..._C.Ot, cam: _C.cameraMode }),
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
        const V = _C.activeBalls.find((J) => J.no === r);
        return V ? (F && ((V.x2F = _C.simFrame), (V.x2Rest = 0)), _C.ot.setVelocity(V, { x: p, y: M }), !0) : !1;
      },
      setBalls: (r) => ((_C.ballsLeft = r), _C.xa(), _C.ballsLeft),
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
      setL3Seed: (r) => ((_C.Wi = r >>> 0 || 1), _C.Xt().random && ((_C.B = _C.getLevelConfig(_C.levelIndex)), _C.rebuildLevelPhysics()), r >>> 0),
      bowlInfo: () =>
        _C.boardCups.map((r) => ({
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
        bank: _C.runBank,
        banner: _C.c2(),
        paidBanner: !!(_C.lo && _C.simFrame - _C.lo.f < _C.Tv),
        modal: _C.K && _C.K.kind,
        level: _C.levelIndex + 1,
        frame: _C.simFrame,
      }),
      tapPay: () => _C.Xc(),
      goalUI: () => ({
        banner: _C.c2(),
        bannerAge: _C.Wa ? _C.simFrame - _C.Wa.f : null,
        glow: _C.Rv(),
        pay: _C._a(),
        reached: !!_C.Ce[_C.levelIndex].reached,
        modal: _C.K && _C.K.kind,
        state: _C.dropState,
        frame: _C.simFrame,
      }),
      x2: () => ({ ..._C.g0 }),
      canKeep: () => _C.s1(),
      entryBank: () => _C.li,
      restart: (r) => _C.handleModalAction(r || "restart"),
      hudBtns: () => {
        const r = {};
        for (const p of _C.getHudButtons()) r[p.act] = { x: p.x, y: p.y, w: p.w, h: p.h };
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
        _C.activeBalls.map((r) => ({
          no: r.no,
          charged: _C.Uc(r),
          x: +r.position.x.toFixed(1),
          y: +r.position.y.toFixed(1),
          v: +r.speed.toFixed(3),
        })),
      segInfo: () => _C.Fe.map((r) => ({ p: r.pane, x0: r.x0, x1: r.x1, d: +r.damage.toFixed(3), alive: r.alive })),
      menu: () => _C.currentScreen,
      menuUI: () => JSON.parse(JSON.stringify(_C.uiHitboxes)),
      skin: () => _C.activeSkin,
      setSkin: (r) => (_C.setBallSkin(r), _C.activeSkin),
      skinPixels: () => {
        const r = document.createElement("canvas"),
          p = _C.j.hand_held;
        ((r.width = p.width), (r.height = p.height));
        const M = r.getContext("2d");
        M.drawImage(p, 0, 0);
        const F = M.getImageData(118, 200, 1, 1).data;
        return [F[0], F[1], F[2]];
      },
      level: () => _C.levelIndex + 1,
      goLevel: (r) => (_C.startLevel(r - 1), _C.levelIndex + 1),
      progress: () => ({
        level: _C.levelIndex + 1,
        goal: _C.Xt().goal,
        debt: _C.Xt().debt,
        prog: JSON.parse(JSON.stringify(_C.Ce)),
        bank: _C.runBank,
        canPay: _C.Na(),
        nextShown: _C.Ev(),
        modal: _C.K && _C.K.kind,
        ui: _C.pl.map((r) => ({ ...r })),
        endUI: _C.Ba.map((r) => ({ ...r })),
        next: { ..._C.xA },
        stored: { bank: localStorage.getItem(_C.P5), level: localStorage.getItem(_C.O5), prog: localStorage.getItem(_C.C5) },
      }),
      modalAct: _C.handleModalAction,
      tapNext: _C.tapNextLevel,
      payDebt: _C.payLevelDebt,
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
        _C.boardCups.map((r) => ({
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
        _C.boardCups.map((r) =>
          r.body
            ? r.body.parts
                .filter((p) => p.circleRadius)
                .map((p) => ({ x: +p.position.x.toFixed(2), y: +p.position.y.toFixed(2), r: p.circleRadius }))
            : [],
        ),
      settle: () => _C.As,
      sim(r) {
        for (let p = 0; p < r; p++) _C.stepPhysicsFrame();
        return (_C.renderDtbFrame(), _C.simFrame);
      },
      dropAt(r, p) {
        ((_C.et.x = _C.et.tx = r), (_C.et.vx = p || 0), _C.dropCurrentBall());
      },
      rimInfo() {
        const r = _C.activeBalls[_C.activeBalls.length - 1];
        return r
          ? {
              x: +r.position.x.toFixed(1),
              y: +r.position.y.toFixed(1),
              speed: +r.speed.toFixed(3),
              av: +r.angularVelocity.toFixed(4),
              restT: r.restT,
              settleT: r.settleT,
              state: _C.dropState,
              dropT: _C.simFrame - _C.$i,
              caps: _C.boardCups.map((p) => p.caps),
              cups: _C.boardCups.map((p) => {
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
        _C.boardCups.map((r, p) => {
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
      geom: () => ({ H: _C.no, WY: _C.Ct, FY: _C.xt, VH: _C.X, cups: _C.boardCups.map((r) => ({ top: r.top, mugy: r.mugy })) }),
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
        ((_C.cameraMode = r), r === "never" && ((_C.Wo = null), (_C.Cl = !1)));
      },
      openShop: _C.openItemShop,
      closeShop: _C.u1,
      buy: _C.buyShopItem,
      setBank(r) {
        _C.runBank = r;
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
          ct.d[Ft] && Ve > M && Ve < V && Mo > F && Mo < J && (_C.erodeGlassCell(ct, Ft), mt++);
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
          f: _C.simFrame - r.dropF,
        })),
      gHold: () => ({ ..._C.h1, meta: !!_C.Zo }),
      heldSprite: () =>
        _C.dropState !== "aim"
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
        ((_C.B = JSON.parse(JSON.stringify(r))), _C.rebuildLevelPhysics());
      },
      openPanel: _C.ac,
      closePanel: _C.ue,
      config: () => _C.B,
      layers: () =>
        _C.$t.map((r) => ({ T: r.T, S: r.S, HP: r.HP, hits: _C.Zd(r, _C.B.ball.weight), yImg: r.y * 2, hImg: r.h * 2 })),
      setHandX(r) {
        _C.et.x = _C.et.tx = r;
      },
      drop: _C.dropCurrentBall,
      retry: _C.N4,
      hideHint() {
        ((_C.Hu = !0), (_C.Lc = 0));
      },
      fuse: () => _C.A5,
      explodeAt: (r, p) => _C.detonateGrenade(r, p, null),
      blast: () => ({ ..._C._i }),
      movers: () => ({
        balls: _C.activeBalls.map((r) => ({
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
        return _C.dropState !== "aim"
          ? !1
          : (_C.Me.push("acid"),
            (_C.ae = "acid"),
            _C.dropCurrentBall(),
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
          f: _C.simFrame,
        })),
      brokenAlpha: () => _C.boardCups.map((r) => +_C.Kx(r).toFixed(3)),
      cups: () =>
        _C.boardCups.map((r, p) => ({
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
          camMode: _C.cameraMode,
          state: _C.dropState,
          seed: _C.k0,
          frame: _C.simFrame,
          shards: _C.ul.length,
          segs: _C.Fe.map((r) => ({ p: r.pane, x0: Math.round(r.x0), x1: Math.round(r.x1), d: +r.damage.toFixed(2) })),
          ball: _C.ge ? { x: +_C.ge.position.x.toFixed(1), y: +_C.ge.position.y.toFixed(1), v: +_C.ge.speed.toFixed(2) } : null,
          shardYs: _C.ul.map((r) => Math.round(r.position.y)),
          stats: _C.R,
          ballsLeft: _C.ballsLeft,
          balls: _C.activeBalls.map((r) => ({ x: +r.position.x.toFixed(1), y: +r.position.y.toFixed(1), inMug: !!r.inMug })),
          ballMass: _C.ge ? +_C.ge.mass.toFixed(3) : null,
          hand: { x: _C.et.x, tx: _C.et.tx },
          respawnF: _C.R0,
          camY: _C.vt,
          camManual: _C.rn,
          camMode: _C.cameraMode,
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
          bank: _C.runBank,
          earned: _C.levelEarned,
          cupScores: _C.Cu,
          cups: _C.boardCups.map((r) => ({ x0: r.mx0, x1: r.mx1, in0: r.min0, in1: r.min1, top: r.top, value: r.value })),
          scores: _C.R.scores || [],
          ccd: _C.R.ccd || 0,
          handState: _C.dropState === "aim" ? "holding" : "empty",
        };
      },
    };
  });
  _C.e6(() => {
    const _M = {};
    for (const part of _C._mlParts) part(_M);
  });
  try {
    setTimeout(function () {
      try { _C.ensureAudioContext(); _C.v122yLoad(); } catch (e) {}
    }, 0);
  } catch (e) {}
})();
