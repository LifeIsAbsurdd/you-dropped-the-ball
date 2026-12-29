// Main loop frame draw, HUD overlays & event bindings
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _P = (_C._mlParts = _C._mlParts || []);
  _P.push(function (_M) {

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
    _M.je = {
        ..._M.ke,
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
      };
    _M.eo = {
        ..._M.je,
        lsNs: () => _C.Oe,
        packStart: () => _C.Va,
        rowShut() {
          (_C.currentScreen !== "row" && (_C.currentScreen = "row"), typeof _C.Np == "function" && _C.Np());
          const r = (p) =>
            _C.uiHitboxes[p] && {
              x: _C.uiHitboxes[p].x,
              y: _C.uiHitboxes[p].y,
              w: _C.uiHitboxes[p].w,
              h: _C.uiHitboxes[p].h,
              lab: _C.uiHitboxes[p].lab || null,
              shut: !!_C.uiHitboxes[p].shut,
              tag: _C.uiHitboxes[p].tag || null,
            };
          return {
            menu: _C.currentScreen,
            slot: r("slot"),
            plinko: r("plinko"),
            roulette: r("roulette"),
            soon: _C.Co && _C.Co.txt,
            worth: _C.ht,
          };
        },
      };
    _M.Mn = {
        ..._M.eo,
        goLevel(r) {
          return (_C.startLevel((r | 0) - 1), _C.levelIndex + 1);
        },
        doRedo: _C.useRedo,
        redoInfo: _C.ma,
        goMain() {
          return ((_C.currentScreen = "main"), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), _C.currentScreen);
        },
        setBank(r) {
          return ((_C.runBank = r), typeof _C.I5 == "function" && void 0, _C.runBank);
        },
        setBallsLeft(r) {
          return ((_C.ballsLeft = r | 0), typeof _C.xa == "function" && _C.xa(), _C.ballsLeft);
        },
        setInv(r) {
          return ((_C.Me = Array.isArray(r) ? r.slice() : []), typeof _C.xa == "function" && _C.xa(), _C.Me.slice());
        },
        doDrop() {
          return (
            typeof _C.dropCurrentBall == "function" && _C.dropCurrentBall(),
            { state: _C.dropState, ballsLeft: _C.ballsLeft, flying: typeof _C.Pa == "function" ? _C.Pa() : 0 }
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
        titleOf: () => _C.getCurrentBossTier(),
        setCheck(r, p) {
          return (
            (_C.Ke = _C.at((r | 0) - 1, 0, _C.dn - 1)),
            p != null && (_C.Vn = Math.max(0, p | 0)),
            _C.saveCheckpoint(),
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
        runKey: () => _C.SAVE_KEY_RUN,
        checkKey: () => _C.SAVE_KEY_CHECKPOINT,
        progress82() {
          return {
            level: _C.levelIndex + 1,
            check: _C.Ke + 1,
            bosses: _C.Vn,
            title: _C.getCurrentBossTier(),
            redoLeft: _C.Pn,
            redoMax: _C.Pl,
            redoCost: _C.Au,
            bank: _C.runBank,
            worth: _C.ht,
            entryBank: _C.li,
            ballsLeft: _C.ballsLeft,
            inv: [..._C.Me],
            extraBalls: _C.ci,
            nextBoost: _C.Ya,
            sel: _C.ae,
            carry: JSON.parse(JSON.stringify(_C.pa || {})),
            inPlay: !_C.currentScreen && !_C.Se,
            menu: _C.currentScreen,
            state: _C.dropState,
            storedRun: localStorage.getItem(_C.SAVE_KEY_RUN),
            storedCheck: localStorage.getItem(_C.SAVE_KEY_CHECKPOINT),
          };
        },
        goProfile() {
          return ((_C.currentScreen = "profile"), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), this.profile());
        },
        profile() {
          return (
            _C.currentScreen !== "profile" && typeof _C.renderMenuFrame == "function" && ((_C.currentScreen = "profile"), _C.renderMenuFrame()),
            {
              menu: _C.currentScreen,
              rank: _C.uiHitboxes.rank || { n: _C.Vn, txt: "RANK " + _C.Vn },
              title: _C.uiHitboxes.title || { txt: _C.getCurrentBossTier() },
              check: _C.uiHitboxes.check || { level: _C.Ke + 1, txt: "CHECKPOINT: LEVEL " + (_C.Ke + 1) },
              worth: _C.ht,
              perks: _C.uiHitboxes.perks || null,
              avatar: _C.uiHitboxes.avatar || null,
              back: _C.uiHitboxes.back || null,
            }
          );
        },
        goPet() {
          return ((_C.currentScreen = "pet"), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), this.place());
        },
        goHome() {
          return ((_C.currentScreen = "domicile"), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), this.place());
        },
        place() {
          return (
            (_C.currentScreen === "pet" || _C.currentScreen === "domicile") && typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            {
              menu: _C.currentScreen,
              back: _C.uiHitboxes.back || null,
              lines: (_C.uiHitboxes.placeLines || []).slice(),
              title: _C.currentScreen === "pet" ? "PET SHOP" : _C.currentScreen === "domicile" ? "DOMICILE" : null,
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
          const V = { x: r, y: p, vx: 0, vy: 0, r: _C.pe.gooR, f: _C.simFrame };
          if (M === "item") {
            let J = _C.On.find(
              (ct) => ct.item === (F || "grenade") && Math.hypot(ct.position.x - r, ct.position.y - p) < 40,
            );
            return (
              J ||
                ((J = _C.on.circle(r, p, 10, { label: "item" })),
                (J.item = F || "grenade"),
                (J.isItem = !0),
                (J.dropF = _C.simFrame),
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
      };
    _M.oe = {
        ..._M.Mn,
        home() {
          ((_C.Ae = null), (_C.currentScreen = "main"), _C.renderMenuFrame());
          const r = (p) =>
            _C.uiHitboxes[p] && {
              x: _C.uiHitboxes[p].x,
              y: _C.uiHitboxes[p].y,
              w: _C.uiHitboxes[p].w,
              h: _C.uiHitboxes[p].h,
              lab: _C.uiHitboxes[p].lab || null,
              shut: !!_C.uiHitboxes[p].shut,
              tag: _C.uiHitboxes[p].tag || null,
              rent: _C.uiHitboxes[p].rent || null,
              check: _C.uiHitboxes[p].check || null,
              level: _C.uiHitboxes[p].level || null,
              owned: !!_C.uiHitboxes[p].owned,
              slot: _C.uiHitboxes[p].slot || null,
              name: _C.uiHitboxes[p].name || null,
              cont: !!_C.uiHitboxes[p].cont,
            };
          return {
            menu: _C.currentScreen,
            hud: _C.uiHitboxes.hud ? { ..._C.uiHitboxes.hud } : null,
            worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth, packBank: _C.ht } : null,
            rank: _C.uiHitboxes.rank || null,
            title: _C.uiHitboxes.title || null,
            check: _C.uiHitboxes.check || null,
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
          return (_C.uy(), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), this.doorAnim());
        },
        skipDoor() {
          return (_C.Ae && _C.Tb(), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), { menu: _C.currentScreen });
        },
      };
    _M.Io = {
        ..._M.oe,
        frame: () => _C.simFrame,
        menuUI: () => _C.uiHitboxes,
        worth: () => _C.ht,
        homeBtn() {
          const r = _C._5();
          return { x: r.x, y: r.y, w: r.w, h: r.h, lab: r.lab, shown: !1 };
        },
        openPause() {
          return (_C.Y5(), typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(), this.pause());
        },
        pause() {
          if (!_C.K || _C.K.kind !== "homePause") return null;
          const r = _C.buildModalLayout(_C.K);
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
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            { menu: _C.currentScreen, homePaused: !!_C.Oa, level: _C.levelIndex + 1, bank: _C.runBank, ballsLeft: _C.ballsLeft, redoLeft: _C.Pn, cont: _C.isHomePaused() }
          );
        },
        hasContinue: () => _C.isHomePaused(),
        continueRun() {
          return (
            _C.G5(),
            typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(),
            { menu: _C.currentScreen, level: _C.levelIndex + 1, bank: _C.runBank, ballsLeft: _C.ballsLeft, redoLeft: _C.Pn }
          );
        },
        door() {
          const r = this.home();
          return r && r.play
            ? { lab: r.play.lab, check: r.play.check, level: r.play.level, cont: !!r.play.cont }
            : null;
        },
      };
    _M.ia = {
        ..._M.Io,
        homeFx(r) {
          return ((_C.ts = !!r), typeof _C.renderMenuFrame == "function" && _C.currentScreen && _C.renderMenuFrame(), _C.ts);
        },
        homeOwn(r, p) {
          return ((_C.wa[r] = !!p), { ..._C.wa });
        },
        homeLabels() {
          return ((_C.currentScreen = "main"), _C.renderMenuFrame(), (_C.uiHitboxes._labels || []).map((r) => ({ ...r })));
        },
        homeArt: () => JSON.parse(JSON.stringify(_C.X1)),
        homeSilReady() {
          return Object.keys(_C.X1).every((r) => !!_C.F8(_C.X1[r].img));
        },
      };
    _M.yn = {
        ..._M.ia,
        home() {
          _C.clearHoverState();
          const r = _M.ia.home(),
            p = (M) =>
              _C.uiHitboxes[M] && {
                x: _C.uiHitboxes[M].x,
                y: _C.uiHitboxes[M].y,
                w: _C.uiHitboxes[M].w,
                h: _C.uiHitboxes[M].h,
                lab: _C.uiHitboxes[M].lab || null,
                owned: !!_C.uiHitboxes[M].owned,
                slot: _C.uiHitboxes[M].slot || null,
                dot: _C.uiHitboxes[M].dot || null,
              };
          return ((r.pc = p("pc")), (r.pack = p("pack")), (r.pet = p("pet")), (r.couch = p("couch")), r);
        },
        pc() {
          (_C.clearHoverState(), (_C.currentScreen = "pc"), _C.renderMenuFrame());
          const r = (p) => _C.uiHitboxes[p] && { x: _C.uiHitboxes[p].x, y: _C.uiHitboxes[p].y, w: _C.uiHitboxes[p].w, h: _C.uiHitboxes[p].h, lab: _C.uiHitboxes[p].lab || null };
          return {
            menu: _C.currentScreen,
            monitor: _C.uiHitboxes.monitor ? { ..._C.uiHitboxes.monitor } : null,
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
          (_C.clearHoverState(), (_C.currentScreen = "pack"), (_C.ga = null), _C.renderMenuFrame());
          const r = (p) => _C.uiHitboxes[p] && { x: _C.uiHitboxes[p].x, y: _C.uiHitboxes[p].y, w: _C.uiHitboxes[p].w, h: _C.uiHitboxes[p].h, lab: _C.uiHitboxes[p].lab || null, can: _C.uiHitboxes[p].can };
          return {
            menu: _C.currentScreen,
            buy: r("buy"),
            open: r("open"),
            albums: r("albums"),
            back: r("back"),
            tag: _C.uiHitboxes.priceTag ? { ..._C.uiHitboxes.priceTag } : null,
            price: _C.Gr,
            worth: _C.ht,
            held: _C._e,
          };
        },
        card() {
          return _C.uiHitboxes.card
            ? {
                ..._C.uiHitboxes.card,
                open: _C.uiHitboxes.cardOpen ? { x: _C.uiHitboxes.cardOpen.x, y: _C.uiHitboxes.cardOpen.y, w: _C.uiHitboxes.cardOpen.w, h: _C.uiHitboxes.cardOpen.h } : null,
                close: _C.uiHitboxes.cardClose ? { x: _C.uiHitboxes.cardClose.x, y: _C.uiHitboxes.cardClose.y, w: _C.uiHitboxes.cardClose.w, h: _C.uiHitboxes.cardClose.h } : null,
              }
            : null;
        },
        cardKey: () => _C.io,
        menuReturn: () => _C.Le,
        modalInfo() {
          if (!_C.K) return null;
          const r = _C.buildModalLayout(_C.K);
          return { kind: _C.K.kind, lines: r.L.map((p) => p[0]), btns: r.Bt.map((p) => ({ lab: p[0], act: p[1] })) };
        },
        panelHTML: () => _C.jo.innerHTML,
        panelOpen: () => _C.vl,
        side: () => _C.getHudButtons().map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h })),
        stateOf: () => ({ menu: _C.currentScreen, modal: _C.K ? _C.K.kind : null, redoLeft: _C.Pn, tabL: _C.Do, level: _C.levelIndex + 1, bank: _C.runBank }),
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
      };
    _M.ko = {
        ..._M.yn,
        plaque: () => (_C.uiHitboxes.plaque ? { ..._C.uiHitboxes.plaque } : null),
        ui: () => _C.uiHitboxes,
        toastInfo: () => (_C.Qs ? { txt: _C.Qs.txt, age: performance.now() - _C.Qs.t } : null),
        screen87(r) {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = r),
            _C.renderMenuFrame(),
            { menu: _C.currentScreen, x: _C.uiHitboxes.back ? { ..._C.uiHitboxes.back } : null, sign: _C.uiHitboxes.sign ? { ..._C.uiHitboxes.sign } : null }
          );
        },
        leftTopTap: () => _C.oh({ x: 10, y: 10 }),
      };
    _M.il = {
        ..._M.ko,
        fx() {
          return _C.ee
            ? { on: !0, kind: _C.ee.kind, dir: _C.ee.dir, u: _C.ld(), dur: _C.ee.dur, from: _C.ee.from, to: _C.ee.to }
            : { on: !1, u: 1, dur: 0 };
        },
        skipFx() {
          return (_C.ee && _C.ad(), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), { menu: _C.currentScreen, fx: !!_C.ee });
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
      };
    _M.Li = {
        ..._M.il,
        power(r) {
          return (r != null && (_C.so = !!r), typeof _C.renderMenuFrame == "function" && _C.currentScreen === "main" && _C.renderMenuFrame(), !!_C.so);
        },
        dots() {
          return (_C.currentScreen !== "main" && ((_C.currentScreen = "main"), _C.renderMenuFrame()), (_C.uiHitboxes._dots || []).map((r) => ({ ...r })));
        },
        openRestart() {
          return (_C.nr("restart"), typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(), this.modalInfo());
        },
        setRedo(r) {
          return ((_C.Pn = _C.at(r | 0, 0, _C.Pl)), _C.Pn);
        },
        setCheck(r, p) {
          return (
            (_C.Ke = _C.at((r | 0) - 1, 0, _C.dn - 1)),
            p != null && (_C.Vn = Math.max(0, p | 0)),
            _C.saveCheckpoint(),
            { check: _C.Ke + 1, bosses: _C.Vn }
          );
        },
        redoInfo: () => _C.ma(),
        entryBank: () => _C.li,
        check: () => _C.Ke + 1,
      };
    _M.us = {
        ..._M.Li,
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
      };
    _M.ds = {
        ..._M.us,
        glass: () => ({ ..._C.Ai }),
        pcArt: () => ({ x: 0, y: 24, w: 288, h: 488 }),
        openConfirm() {
          return (_C.nr("newgame"), typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(), this.modalInfo());
        },
        openCard(r) {
          return (_C.clearHoverState(), (_C.currentScreen = "main"), (_C.io = r || "shelf"), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), this.card());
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
            _C.io && _C.uiHitboxes.card && (V.card = F(_C.uiHitboxes.card)),
            _C.He && (V.shop = F(_C.h2)),
            _C.Jl && _C.Ky && (V.desc = F(_C.Ky)),
            _C.gn && !_C.He && !_C.K && _C.Vy && (V.end = F(_C.Vy)),
            _C.Ut && _C.uiHitboxes.flavorBox && (V.flavor = F(_C.uiHitboxes.flavorBox)),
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
          const r = (p) => _C.uiHitboxes[p] && { x: _C.uiHitboxes[p].x, y: _C.uiHitboxes[p].y, w: _C.uiHitboxes[p].w, h: _C.uiHitboxes[p].h, lab: _C.uiHitboxes[p].lab || null };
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
            worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth } : null,
            monitor: _C.uiHitboxes.monitor ? { ..._C.uiHitboxes.monitor } : null,
          };
        },
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? 1400 : r === "pc" ? 360 : r === "cal" ? 400 : 420),
      };
    _M.Sr = {
        ..._M.ds,
        pcArt: () => ({ x: 0, y: 0, w: 288, h: 512 }),
        flk: () => ({ fx: { ..._C.ol }, seg: _C.yy.map((r) => r.slice()), glass: { ..._C.Ai } }),
        fxDur: (r, p) => (r === "pc" && (p || "in") === "in" ? _C.ol.total : r === "pc" ? 360 : r === "cal" ? 400 : 420),
        pcHot() {
          const r = _M.ds.pcHot.call(this);
          return ((r.art = { x: 0, y: 0, w: 288, h: 512 }), r);
        },
      };
    _M.cc = {
        ..._M.Sr,
        fmtN: _C.Pu,
        cashAmt: _C.formatDollars,
        worthAmt: _C.formatWorth,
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
            back: _C.uiHitboxes.back || null,
          };
        },
        hudLine(r, p) {
          const M = _C.formatDollars(r) + "/" + _C.formatDollars(p) + " DEBT",
            F = _C.wt(M, 2);
          return { str: M, w: F, limit: _C.S - 96, fits: F <= _C.S - 96, cash: _C.Go, worth: _C.Bn };
        },
      };
    _M.hs = {
        ..._M.cc,
        worthGlyph: () => _C.Yo[_C.De],
        worthCoin: () => {
          const r = _C.uiHitboxes && _C.uiHitboxes.worth;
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
          return (_C.a1(), _C.renderDtbFrame(), _C.currentScreen && _C.renderMenuFrame(), { menu: _C.currentScreen, bank: _C.runBank, packBank: _C.ht, level: _C.levelIndex + 1 });
        },
        skipFx() {
          return (
            _C.Ae && _C.Tb(),
            _C.ee && _C.ad(),
            _C.currentScreen !== "pc" && _C.stopAmbientLoop(),
            typeof _C.renderMenuFrame == "function" && _C.currentScreen ? _C.renderMenuFrame() : typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(),
            { menu: _C.currentScreen, fx: !!_C.ee, door: !!_C.Ae }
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
          return ((_C.Ot.sound = !!r), _C.Gi(), _C.Ot.sound || _C.stopAmbientLoop(), { on: !!_C.Ot.sound, vol: _C.Ot.vol });
        },
      };
    _M.Ze = {
        ..._M.hs,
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
        payElec: _C.payElectricBill,
        openBills: _C.nb,
        resetEverything: _C.ob,
        power: () => _C.so,
        syncPower: _C.refreshRentStatus,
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
            p = _C.uiHitboxes && _C.uiHitboxes.back;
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
          const r = _M.hs.home ? _M.hs.home() : {};
          return ((r.window = { ..._C.Un, lab: "WINDOW" }), (r.power = _C.so), r);
        },
      };
    _M.ps = {
        ..._M.Ze,
        PACK_START: _C.Va,
        WCOL: _C.Bn,
        CASH: _C.Go,
        ICY: _C.tt,
        GOLDT: _C.jn,
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.scheduleEconomySave());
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
          const p = typeof r == "string" ? _C.uiHitboxes[r] : r;
          if (!p) return !1;
          const M = { x: p.x + (p.w || 0) / 2, y: p.y + (p.h || 0) / 2 };
          return (_C.od(M), _C.handleMenuTap(M), !0);
        },
      };
    _M.So = {
        ..._M.ps,
        setClock: _C.t8,
        clock: () => _C.Q2(),
        isDay: () => _C.isDaytimeHours(),
        dayHour: _C.cb,
        nightHour: _C.fb,
        setPower: _C.n8,
        roomLight() {
          const r = _C.isDaytimeHours(),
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
      };
    _M.ra = {
        ..._M.So,
        daylightSpec: null,
        dateBills: _C.getBillsForDate,
        openDateBills: _C.qp,
        billPop() {
          if (!_C.K || _C.K.kind !== "bills") return null;
          typeof _C.renderMenuFrame == "function" && _C.currentScreen ? _C.renderMenuFrame() : typeof _C.drawModalDialog == "function" && _C.drawModalDialog();
          const { L: r, Bt: p } = _C.buildModalLayout(_C.K);
          return { iso: _C.K.iso, warn: _C.K.warn || null, lines: r.map((M) => M[0]), btns: p.map((M) => M[1]) };
        },
        payRent: (r) => _C.Zp(r),
        payElec: (r) => _C.payElectricBill(r),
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
          sign: _C.uiHitboxes && _C.uiHitboxes.sign && { ..._C.uiHitboxes.sign },
          back: _C.uiHitboxes && _C.uiHitboxes.back && { ..._C.uiHitboxes.back },
          art: !!(_C.j && _C.j.home_furn),
          w: _C.j.home_furn && (_C.j.home_furn.naturalWidth || _C.j.home_furn.width),
          h: _C.j.home_furn && (_C.j.home_furn.naturalHeight || _C.j.home_furn.height),
        }),
        furnMenu() {
          if (!_C.K || _C.K.kind !== "furnshop") return null;
          typeof _C.renderMenuFrame == "function" && _C.currentScreen ? _C.renderMenuFrame() : typeof _C.drawModalDialog == "function" && _C.drawModalDialog();
          const { L: r, Bt: p } = _C.buildModalLayout(_C.K),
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
            items: _C.Xm.map((F) => ({ ...F, amt: _C.formatWorth(F.price) })),
            hits: (_C.pl || [])
              .filter((F) => F.act)
              .map((F) => ({ act: F.act, x: F.x, y: F.y, w: F.w, h: F.h, lab: F.lab || F.label || F[0] })),
          };
        },
      };
    _M.Di = {
        ..._M.ra,
        pcHot() {
          (_C.currentScreen !== "pc" || !_C.uiHitboxes.pcApps) &&
            (_C.clearHoverState(), (_C.currentScreen = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
          const r = (M) =>
              _C.uiHitboxes[M] && {
                x: _C.uiHitboxes[M].x,
                y: _C.uiHitboxes[M].y,
                w: _C.uiHitboxes[M].w,
                h: _C.uiHitboxes[M].h,
                lab: _C.uiHitboxes[M].lab || null,
                soon: !!_C.uiHitboxes[M].soon,
                id: _C.uiHitboxes[M].id || null,
              },
            p = (_C.uiHitboxes.pcApps || (typeof pcLayout == "function" ? pcLayout() : [])).map((M) =>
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
            worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth } : null,
            monitor: _C.uiHitboxes.monitor ? { ..._C.uiHitboxes.monitor } : null,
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
            _C.clearHoverState(),
            (_C.currentScreen = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.pcHot()
          );
        },
        comingPop() {
          if (!_C.K || _C.K.kind !== "coming") return null;
          typeof _C.renderMenuFrame == "function" && _C.currentScreen ? _C.renderMenuFrame() : typeof _C.drawModalDialog == "function" && _C.drawModalDialog();
          const { L: r, Bt: p } = _C.buildModalLayout(_C.K),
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
            _C.clearHoverState(),
            (_C.currentScreen = "paycheck"),
            (_C.Le = _C.Le || "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            _C.vi()
          );
        },
        window() {
          return (_C.clearHoverState(), (_C.currentScreen = "main"), (_C.K = null), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(), { menu: _C.currentScreen, down: _C.Zs() });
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
          const r = _C.isDaytimeHours(),
            p = _C.Zs(),
            M = !!_C.so,
            F = r && !p;
          return { day: r, shade: p, power: M, bulb: M, dots: M, daylight: F, spill: F, dark: !M && !F, nightLike: !F };
        },
      };
    _M.ys = {
        ..._M.Di,
        pcHot() {
          _C.currentScreen !== "pc" &&
            (_C.clearHoverState(), (_C.currentScreen = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
          const r = (p) => _C.uiHitboxes[p] && { x: _C.uiHitboxes[p].x, y: _C.uiHitboxes[p].y, w: _C.uiHitboxes[p].w, h: _C.uiHitboxes[p].h, lab: _C.uiHitboxes[p].lab || null };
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
            worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth } : null,
            monitor: _C.uiHitboxes.monitor ? { ..._C.uiHitboxes.monitor } : null,
          };
        },
        pc() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.pcHot()
          );
        },
        pcArt() {
          return { x: 0, y: 0, w: 288, h: 512, has: !!(_C.j && _C.j.home_pc) };
        },
        glass: () => ({ ..._C.Ai }),
        calMarks() {
          return (
            typeof _C.ny == "function" && _C.currentScreen === "domicile" && _C.ny(),
            (_C.uiHitboxes.calCells || []).map((r) => ({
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
        gameNow: () => _C.getSyncedNow(),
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
        syncGameTime: () => _C.syncWorldTimeApi(),
        setLastGameMs(r) {
          return ((_C.el = +r || 0), _C.V1(), this.timeState());
        },
        calOpen() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "domicile"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.calMarks()
          );
        },
        ledOpenFrom(r) {
          return ((_C.Ff = r || "pc"), _C.rc(), !!(typeof _C.$ < "u" && _C.$ && _C.$.open));
        },
      };
    _M.f0 = {
        ..._M.ys,
        pcHot() {
          _C.currentScreen !== "pc" &&
            (_C.clearHoverState(), (_C.currentScreen = "pc"), typeof _C.ue == "function" && _C.ue(), (_C.K = null), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
          const r = (p) => _C.uiHitboxes[p] && { x: _C.uiHitboxes[p].x, y: _C.uiHitboxes[p].y, w: _C.uiHitboxes[p].w, h: _C.uiHitboxes[p].h, lab: _C.uiHitboxes[p].lab || null };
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
            worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth } : null,
            monitor: _C.uiHitboxes.monitor ? { ..._C.uiHitboxes.monitor } : null,
          };
        },
        pc() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "pc"),
            typeof _C.ue == "function" && _C.ue(),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.pcHot()
          );
        },
        pcArt() {
          return { x: _C.es.x, y: _C.es.y, w: _C.es.w, h: _C.es.h, has: !!(_C.j && _C.j.home_pc) };
        },
      };
    _M.u0 = {
        ..._M.f0,
        setCol(r) {
          return ((_C.hn = r || []), typeof _C.scheduleEconomySave == "function" && _C.scheduleEconomySave(), [..._C.w1()]);
        },
        ownAll() {
          return ((_C.hn = (_C.Ka || []).map((r) => ({ id: r.id, holo: !1 }))), typeof _C.scheduleEconomySave == "function" && _C.scheduleEconomySave(), [..._C.w1()]);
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
            _C.clearHoverState(),
            (_C.currentScreen = "albums"),
            (_C.Il = null),
            (_C.Nn = 0),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.stateOf()
          );
        },
        albumOpen(r) {
          return (
            _C.clearHoverState(),
            (_C.Il = r || (_C.x1[0] || {}).id),
            (_C.Nn = 0),
            (_C.currentScreen = "albumView"),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.albumState()
          );
        },
        albumTurn: (r) => _C.tf(r),
        albumState() {
          const r = typeof albumCardList == "function" ? albumCardList() : [];
          return {
            menu: _C.currentScreen,
            albumSel: _C.Il,
            spread: _C.Nn | 0,
            pages: typeof _C.xp == "function" ? _C.xp() : 1,
            pop: _C.Ut
              ? {
                  id: (_C.Ut.card && _C.Ut.card.id) != null ? _C.Ut.card.id : _C.Ut.id,
                  holo: !!((_C.Ut.card && _C.Ut.card.holo) || _C.Ut.holo),
                }
              : null,
            art: _C.uiHitboxes.binder ? { x: _C.uiHitboxes.binder.x, y: _C.uiHitboxes.binder.y, w: _C.uiHitboxes.binder.w, h: _C.uiHitboxes.binder.h } : null,
            sleeves: (_C.uiHitboxes.cards || []).map((p) => ({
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
            back: _C.uiHitboxes.back ? { ..._C.uiHitboxes.back } : null,
            prev: _C.uiHitboxes.prev ? { ..._C.uiHitboxes.prev } : null,
            next: _C.uiHitboxes.next ? { ..._C.uiHitboxes.next } : null,
            labelsRot: 90,
            noScreenRotate: !0,
          };
        },
      };
    _M.Y = {
        ..._M.u0,
        albumsOpen() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "albums"),
            (_C.Il = null),
            (_C.Nn = 0),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.albumState()
          );
        },
        albumOpen(r) {
          return (
            _C.clearHoverState(),
            _C.Ck(r || (_C.x1[0] || {}).id),
            (_C.currentScreen = "albums"),
            (_C.Ut = null),
            typeof _C.ue == "function" && _C.ue(),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            this.albumState()
          );
        },
        albumTurn: (r) => _C.tf(r),
        albumState() {
          const r = _C.R2(),
            p = r[Math.min(_C.Nn | 0, r.length - 1)];
          return {
            menu: _C.currentScreen,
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
            art: _C.uiHitboxes.binder ? { ..._C.uiHitboxes.binder } : null,
            sleeves: (_C.uiHitboxes.cards || []).map((M) => ({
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
            back: _C.uiHitboxes.back ? { ..._C.uiHitboxes.back } : null,
            prev: _C.uiHitboxes.prev ? { ..._C.uiHitboxes.prev } : null,
            next: _C.uiHitboxes.next ? { ..._C.uiHitboxes.next } : null,
            labelsRot: 90,
            noScreenRotate: !0,
          };
        },
        billsOpen() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "pcbills"),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            (_C.uiHitboxes.billShown || []).map((r) => ({ ...r }))
          );
        },
        dataOpen() {
          return (
            _C.clearHoverState(),
            (_C.currentScreen = "pcdata"),
            (_C.K = null),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
            { menu: _C.currentScreen, rows: (_C.uiHitboxes.dataRows || []).map((r) => ({ ...r })) }
          );
        },
        runKey: () => _C.SAVE_KEY_RUN,
        checkKey: () => _C.SAVE_KEY_CHECKPOINT,
      };
    _M.Z = {
        ..._M.Y,
        led: {
          ..._M.Y.led,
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
        pcBack: () => (_C.uiHitboxes.back ? { ..._C.uiHitboxes.back } : null),
        pcClose: () => (_C.uiHitboxes.pcClose ? { ..._C.uiHitboxes.pcClose } : null),
        glyphs: () => ({ dollar: _C.Yo.$, won: _C.Yo[_C.De] }),
      };
  });
})();
