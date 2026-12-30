// Main loop screen renderers & interactive UI dispatchers
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _P = (_C._mlParts = _C._mlParts || []);
  _P.push(function (_M) {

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
    _M.z = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        info: () => ({ level: _C.levelIndex + 1, name: _C.Xt().name, debt: _C.co(), bank: _C.runBank, boss: !!_C.B.boss }),
        hud() {
          const r = _C.co(),
            p = _C.runBank >= r,
            M = _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(r) + " DEBT";
          let F = 2;
          _C.wt(M, F) > _C.S - 96 && (F = 1.5);
          const V = M.split("").filter((ct) => ct === " ").length,
            J = /  /.test(M);
          return {
            bank: _C.runBank,
            debt: r,
            str: M,
            spaces: V,
            dbl: J,
            sBig: F,
            w: _C.wt(M, F),
            balCol: p ? "green" : "red",
            debtCol: "red",
            hasDebtLabel: !0,
            lvTxt: _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
          };
        },
        setBank(r) {
          _C.runBank = r;
        },
        measure: W,
        charAdv: _C.ph,
        textW: (r, p) => _C.wt(r, p),
        hudMeasure() {
          const r = this.hud();
          return { hud: r, gaps: W(r.str, r.sBig) };
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return { frame: _C.simFrame, state: _C.dropState };
        },
      };
    _M.q = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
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
        sideRects: () => _C.getHudButtons().map((r) => ({ act: r.act, x: r.x, y: r.y, w: r.w, h: r.h, tab: !!r.tab })),
        sideCaptions: () => ({ restart: "", gear: "", shop: "", pay: ["PAY", "DEBT"] }),
        btnCaptionInk(r) {
          const p = _C.getHudButtons().find((bt) => bt.act === r);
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
          const r = _C.getHudButtons().find((Ft) => Ft.act === "pay");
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
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (_C.renderDtbFrame(), { frame: _C.simFrame, state: _C.dropState, tabL: _C.Do, tabR: _C.Ho });
        },
      };
    _M.it = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.runBank = r;
        },
        hud() {
          const r = _C.co(),
            p = _C.runBank >= r,
            M = _C.formatDollars(_C.runBank) + "/" + _C.formatDollars(r) + " DEBT";
          let F = 2;
          return (
            _C.wt(M, F) > _C.S - 96 && (F = 1.5),
            {
              bank: _C.runBank,
              debt: r,
              str: M,
              spaces: 1,
              sBig: F,
              balCol: "green",
              debtCol: p ? "green" : "red",
              met: p,
              hasDebtLabel: !0,
              lvTxt: _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            }
          );
        },
        goto(r) {
          ((_C.currentScreen = r), (_C.uiHitboxes = {}), (_C.ga = null), (_C.Ut = null), r === "avatar" && (_C.Yr = _C.activeSkin));
        },
        menu: () => _C.currentScreen,
        menuUI: () => _C.uiHitboxes,
        layout() {
          return {
            menu: _C.currentScreen,
            y0: _C.uiHitboxes._mainY0 || null,
            play: _C.uiHitboxes.play || null,
            hand: _C.uiHitboxes._hand || null,
            go: _C.uiHitboxes.go || null,
            titleY: _C.currentScreen === "main" ? 104 : null,
          };
        },
        setPackBank(r) {
          ((_C.ht = r), _C.scheduleEconomySave());
        },
        setPackHeld(r) {
          ((_C._e = r), _C.scheduleEconomySave());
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
            const p = _C.uiHitboxes[r];
            if (!p) return !1;
            r = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
          }
          return (_C.handleMenuTap(r), !0);
        },
        draw() {
          (_C.renderDtbFrame(), _C.currentScreen && _C.renderMenuFrame());
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (_C.renderDtbFrame(), _C.currentScreen && _C.renderMenuFrame(), { frame: _C.simFrame, state: _C.dropState, menu: _C.currentScreen });
        },
      };
    _M.rt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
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
        levelCfg: (r, p) => _C.getLevelConfig(r, p),
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            {
              frame: _C.simFrame,
              state: _C.dropState,
              level: _C.levelIndex + 1,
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
              ballsLeft: _C.ballsLeft,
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
            ballsLeft: _C.ballsLeft,
            sky: _C.Fl(),
            skyName: _C.E0[_C.Fl()],
            paidMsg: _C.lo ? { from: _C.lo.from, debt: _C.lo.debt, now: _C.B && _C.B.name, carry: _C.lo.carry } : null,
          };
        },
        drop: () => _C.dropCurrentBall(),
        dropItem: (r) => _C.useSpecialItem(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        burstAcidAt(r, p) {
          return (
            _C.qh({ position: { x: r, y: p }, velocity: { x: 0, y: 0 }, burstV: { x: 0, y: 0 } }),
            _C.renderDtbFrame(),
            _C.E ? { dead: !!_C.E.dead, why: _C.E.why, melt: !!_C.E.melt } : null
          );
        },
        explodeAt(r, p) {
          return (
            _C.detonateGrenade(r, p, null),
            _C.renderDtbFrame(),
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
          if (_C.E) return (r ? ((_C.E.tel = -1), (_C.E.fireF = -99)) : ((_C.E.tel = _C.simFrame), (_C.E.fireF = _C.simFrame)), _C.renderDtbFrame(), { vuln: !!_C.To() });
        },
        setBank(r) {
          _C.runBank = r | 0;
        },
        setBallsLeft(r) {
          _C.ballsLeft = r | 0;
        },
        payDebt: () => _C.payLevelDebt(),
        pack: {
          give(r) {
            return ((_C._e += r || 1), _C.scheduleEconomySave(), _C._e);
          },
          plant(r) {
            _C.m1 = r;
          },
          start() {
            return _C.openOwnedPack();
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
                  box: _C.uiHitboxes.packBox || null,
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
            ((_C.hn = r || []), _C.scheduleEconomySave());
          },
          show(r) {
            return (_C.openCardZoom(r, { source: "debug" }), _C.renderDtbFrame(), _C.isCardZoomOpen());
          },
          pop() {
            return _C.Ut
              ? { name: _C.Ut.card.name, id: _C.Ut.card.id, holo: !!_C.Ut.card.holo, flavor: _C.Ut.card.flavor || "" }
              : null;
          },
          closePop() {
            (_C.closeCardZoom("debug", !0), _C.renderDtbFrame());
          },
          goShop() {
            return ((_C.currentScreen = "pack"), (_C.Ut = null), _C.renderDtbFrame(), _C.currentScreen);
          },
          goAlbums() {
            return ((_C.currentScreen = "albums"), (_C.Il = null), (_C.Ut = null), _C.renderDtbFrame(), _C.currentScreen);
          },
          goAlbum(r) {
            return ((_C.Il = r), (_C.currentScreen = "albumView"), (_C.Ut = null), _C.renderDtbFrame(), { menu: _C.currentScreen, albumSel: _C.Il });
          },
          menu: () => _C.currentScreen,
          now(r) {
            return (r != null && (_C.W0 = r), _C.Ua());
          },
          flip: (r) => _C.Qg(r),
          burst: () => _C.hp(),
          commit: () => _C._g(),
          ui: () => _C.uiHitboxes,
        },
      };
    _M.pt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            {
              frame: _C.simFrame,
              state: _C.dropState,
              level: _C.levelIndex + 1,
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
        drop: () => _C.dropCurrentBall(),
        dropItem: (r) => _C.useSpecialItem(r),
        aim(r) {
          _C.et.tx = r;
        },
        hand: () => ({ x: +_C.et.x.toFixed(2), tx: +_C.et.tx.toFixed(2) }),
        burstAcidAt(r, p) {
          return (
            _C.qh({ position: { x: r, y: p }, velocity: { x: 0, y: 0 }, burstV: { x: 0, y: 0 } }),
            _C.renderDtbFrame(),
            _C.E ? { dead: !!_C.E.dead, why: _C.E.why, melt: !!_C.E.melt } : null
          );
        },
        explodeAt(r, p) {
          return (
            _C.detonateGrenade(r, p, null),
            _C.renderDtbFrame(),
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
          if (_C.E) return (r ? ((_C.E.tel = -1), (_C.E.fireF = -99)) : ((_C.E.tel = _C.simFrame), (_C.E.fireF = _C.simFrame)), _C.renderDtbFrame(), { vuln: !!_C.To() });
        },
      };
    _M.st = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            _C.currentScreen && _C.renderMenuFrame(),
            {
              frame: _C.simFrame,
              state: _C.dropState,
              menu: _C.currentScreen,
              level: _C.levelIndex + 1,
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
          const r = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            p = 2,
            M = 1.5,
            F = _C.formatDollars(_C.runBank),
            V = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            J = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            ct = { x: 6, y: 5, w: 13 + (("X" + _C.ballsLeft).length * 6 + 3), h: 11 },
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
          const r = _C.buildModalLayout(_C.K);
          return {
            kind: _C.K.kind,
            lines: r.L.map((p) => p[0]),
            btns: r.Bt.map((p) => ({ lab: p[0], act: p[1] })),
            ui: (_C.pl || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h })),
          };
        },
        modalTap(r) {
          const p = _C.Z1(_C.pl, r);
          return (p && _C.handleModalAction(p.act), _C.renderDtbFrame(), p && p.act);
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        killBoss(r) {
          (_C.Bi(r || "test"), _C.renderDtbFrame());
        },
        hitHand() {
          return !_C.E || _C.E.lost
            ? null
            : (_C.E.handHP--,
              _C.E.handHits++,
              (_C.E.handHitF = _C.simFrame),
              _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: _C.simFrame }),
              _C.renderDtbFrame(),
              { y: _C.Re + _C.Hf, txt: "HIT!" });
        },
      };
    _M.Mt = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            {
              frame: _C.simFrame,
              state: _C.dropState,
              level: _C.levelIndex + 1,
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
          const r = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            p = 2,
            M = 1.5,
            F = _C.formatDollars(_C.runBank),
            V = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            J = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            ct = { x: 6, y: 5, w: 13 + (("X" + _C.ballsLeft).length * 6 + 3), h: 11 },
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
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
      };
    _M._t = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        goReq(r) {
          _C.$o(r);
        },
        skipIntro: _C.sa,
        DEV_REQ: _C.Hn,
        TURNATK: _C.ni,
        isTurns: _C.mo,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            {
              frame: _C.simFrame,
              state: _C.dropState,
              level: _C.levelIndex + 1,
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
          const r = _C.B.dev ? "DEV" : "LV" + (_C.levelIndex + 1),
            p = 2,
            M = 1.5,
            F = _C.formatDollars(_C.runBank),
            V = 2,
            J = { x: _C.S / 2 - _C.wt(r, p) / 2, y: 36, w: _C.wt(r, p), h: 5 * p, str: r },
            ct = { x: _C.S / 2 - _C.wt(F, M) / 2, y: 22, w: _C.wt(F, M), h: 5 * M, str: F },
            mt = { x: 6, y: 5, w: 13 + (("X" + _C.ballsLeft).length * 6 + 3), h: 11 },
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
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
      };
    _M.se = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), (_C.currentScreen = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.runBank = r;
        },
        bank: () => _C.runBank,
        setBalls(r) {
          _C.ballsLeft = Math.max(0, r | 0);
        },
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.scheduleEconomySave());
        },
        worth: () => _C.ht,
        PACK_START: _C.Va,
        REDO_CFG: _C.ok,
        redoPrice: _C.lk,
        redoInfo: _C.ma,
        redoUsed: () => ({ ..._C.i1 }),
        doRedo: _C.useRedo,
        requestRedo: _C.m2,
        startOver: _C.b2,
        askRestart: _C.nr,
        modalAct: _C.handleModalAction,
        end() {
          _C.jh();
        },
        endState() {
          const r = _C.ma();
          return {
            state: _C.dropState,
            endMsg: _C.gn ? { ..._C.gn } : null,
            modal: _C.K
              ? { kind: _C.K.kind, lines: _C.buildModalLayout(_C.K).L.map((p) => p[0]), btns: _C.buildModalLayout(_C.K).Bt.map((p) => [p[0], p[1], p[2]]) }
              : null,
            ui: (_C.Ba || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h, label: p.label || null })),
            modalUI: (_C.pl || []).map((p) => ({ act: p.act, x: p.x, y: p.y, w: p.w, h: p.h })),
            ri: r,
            level: _C.levelIndex + 1,
            boss: !!(_C.B && _C.B.boss),
            packBank: _C.ht,
            bank: _C.runBank,
            entryBank: _C.li,
            ballsLeft: _C.ballsLeft,
          };
        },
        endTap(r) {
          const p = _C.Z1(_C.Ba, r);
          return p
            ? (p.act === "pay" || p.act === "next"
                ? _C.Xc()
                : p.act === "redo" || p.act === "again"
                  ? _C.useRedo()
                  : p.act === "startover"
                    ? _C.nr("newgame")
                    : p.act === "shop" && _C.openItemShop(),
              p.act)
            : null;
        },
        modalTap(r) {
          const p = _C.Z1(_C.pl, r);
          return (p && _C.handleModalAction(p.act), p && p.act);
        },
        tick(r) {
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (_C.renderDtbFrame(), { frame: _C.simFrame, state: _C.dropState, end: !!_C.gn, modal: _C.K && _C.K.kind, bank: _C.runBank, packBank: _C.ht, level: _C.levelIndex + 1 });
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
        skipIntro: _C.sa,
        loseBoss(r) {
          (_C.Nf(r || "hits"), _C.renderDtbFrame());
        },
        killBoss(r) {
          (_C.Bi(r || "test"), _C.renderDtbFrame());
        },
      };
    _M.Qe = {
        loadLive(r) {
          ((_C.Se = !1), (_C.Ue = !1), (_C.te = null), _C.startLevel(_C.at((r | 0) - 1, 0, _C.dn - 1)));
        },
        setBank(r) {
          _C.runBank = r;
        },
        bank: () => _C.runBank,
        openShop: _C.openItemShop,
        closeShop: _C.u1,
        shopTap: _C.xg,
        goto(r) {
          ((_C.currentScreen = r), (_C.uiHitboxes = {}), (_C.ga = null), (_C.Ut = null), r === "avatar" && (_C.Yr = _C.activeSkin));
        },
        packBank: () => _C.ht,
        setPackBank(r) {
          ((_C.ht = r), _C.scheduleEconomySave());
        },
        worth() {
          return { wallet: "packBank", key: _C._s, value: _C.ht };
        },
        layout() {
          return { menu: _C.currentScreen, worth: _C.uiHitboxes.worth ? { ..._C.uiHitboxes.worth } : null, play: _C.uiHitboxes.play || null, y0: _C.uiHitboxes._mainY0 || null };
        },
        killBoss(r) {
          return (_C.Bi(r || "test"), { dead: !!(_C.E && _C.E.dead), worthPaid: !!(_C.E && _C.E.worthPaid), packBank: _C.ht, bank: _C.runBank });
        },
        skipIntro: _C.sa,
        modal() {
          return _C.K ? { kind: _C.K.kind, lines: _C.buildModalLayout(_C.K).L.map((r) => r[0]), worthPaid: !!(_C.E && _C.E.worthPaid) } : null;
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
          for (let p = 0; p < (r || 1); p++) _C.stepPhysicsFrame();
          return (_C.renderDtbFrame(), { frame: _C.simFrame, shopOpen: _C.He, pop: !!_C.Jl, bank: _C.runBank });
        },
        drop: () => _C.dropCurrentBall(),
        aim(r) {
          _C.et.tx = r;
        },
      };
    _M.qe = {
        ..._M.rt,
        tick(r) {
          const p = _M.rt.tick(r),
            M = _C.Dh();
          return Object.assign(p, {
            menu: _C.currentScreen,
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
          return _C.boardObjects.filter((r) => r.k === "shark" && !r.gone).map((r) => {
            const p = _C.Uu(r, _C.simFrame),
              M = _C.Uu(r, _C.simFrame + 1);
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
          return _C.boardObjects.filter((r) => r.k === "megalodon").map((r) => ({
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
          return _C.boardObjects.filter((r) => r.k === "vessel" && !r.gone).map((r) => ({
            v: r.v,
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
            floorV: !!r.floorV,
          }));
        },
        stars() {
          return _C.boardObjects.filter((r) => r.k === "star").map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            value: r.value,
            gone: !!r.gone,
          }));
        },
        pups() {
          return _C.boardObjects.filter((r) => r.k === "pup" || r.k === "splitter" || r.k === "gold").map((r) => ({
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
          return _C.boardCups.map((r) => ({
            x: r.cx || (r.mx0 + r.mx1) / 2,
            mx0: r.mx0,
            mx1: r.mx1,
            value: r.value,
            k: r.k,
            bowl: !!r.bowl,
          }));
        },
        objs() {
          return _C.boardObjects.map((r) => ({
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
            menu: _C.currentScreen,
            modal: _C.K && _C.K.kind,
            back: _C.uiHitboxes && _C.uiHitboxes.back,
            playBack: _C.kv(),
            menuUI: _C.uiHitboxes && { play: !!_C.uiHitboxes.play, go: !!_C.uiHitboxes.go, ball: !!_C.uiHitboxes.ball, back: _C.uiHitboxes.back || null },
            bank: _C.runBank,
            packBank: _C.ht,
            curLevel: _C.levelIndex,
            name: _C.B && _C.B.name,
          };
        },
        goMain() {
          return (_C.a1(), _C.renderDtbFrame(), _C.currentScreen && _C.renderMenuFrame(), { menu: _C.currentScreen, bank: _C.runBank, packBank: _C.ht, level: _C.levelIndex + 1 });
        },
        askBack() {
          return (_C.Sv(), _C.renderDtbFrame(), _C.currentScreen && _C.renderMenuFrame(), { menu: _C.currentScreen, modal: _C.K && _C.K.kind });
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
            i: _C.boardObjects.length,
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
          return (_C.boardObjects.push(M), _C.renderDtbFrame(), { x: M.x, y: M.y, r: _C.x0.r, ballR: _C.Et });
        },
        splits() {
          return {
            list: _C.R.splits || [],
            balls: _C.activeBalls.map((r) => ({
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
            _C.awardBonusMoney(typeof _C.hi == "number" ? _C.hi : 100, 144, 200, "TRICK SHOT! " + _C.formatDollars(typeof _C.hi == "number" ? _C.hi : 100)),
            _C.de.push({ txt: "TRICK SHOT! " + _C.formatDollars(typeof _C.hi == "number" ? _C.hi : 100), x: 144, y: 188, f: _C.simFrame, s: 2 }),
            _C.renderDtbFrame(),
            _C.Je && { txt: _C.Je.txt, v: _C.Je.v }
          );
        },
        handHy: () => _C.Iu,
      };
    _M.sn = {
        ..._M.qe,
        tick(r) {
          const p = _M.qe.tick(r);
          return Object.assign(p, {
            menu: _C.currentScreen,
            modal: _C.K && _C.K.kind,
            handHy: _C.Iu,
            respawnF: _C.R0,
            smoke: _C.fa.length,
            bonus: _C.Je && { txt: _C.Je.txt, v: _C.Je.v, age: _C.simFrame - _C.Je.f },
            bonusLife: 156,
            bonusSolid: 120,
          });
        },
        rotors() {
          return _C.boardObjects.filter((r) => r.k === "rotor" && !r.gone).map((r) => ({
            x: +r.x.toFixed(2),
            y: +r.y.toFixed(2),
            len: r.len,
            ang: +(r.ang || 0).toFixed(3),
            w: r.body ? +r.body.angularVelocity.toFixed(4) : 0,
          }));
        },
        sharks() {
          return _M.qe.sharks().map((r) => {
            const p = _C.boardObjects.find((M) => M.k === "shark" && M.y0 === r.y0);
            return Object.assign(r, { fast: (p && p.mv && p.mv.fast) || 3, P: p && p.mv && p.mv.P });
          });
        },
        megalodons() {
          return _M.qe.megalodons();
        },
        smoke() {
          return { n: _C.fa.length, cover: _C.fa.some((r) => r.life / r.max > 0.4), handY: _C.Re, handX: _C.et.x };
        },
        inGameBack() {
          return { drawn: !1, onPlayBack: typeof _C.Zx == "function" && _C.Zx({ x: 24, y: 11 }) };
        },
        menuInfo: _M.qe.menuInfo,
      };
    _M.to = {
        ..._M.sn,
        tick(r) {
          const p = _M.sn.tick(r);
          return Object.assign(p, {
            menu: _C.currentScreen,
            modal: _C.K && _C.K.kind,
            state: _C.dropState,
            intro: (_C.E && _C.E.intro) || null,
            smoke: _C.fa.length,
            respawnF: _C.R0,
            blockMelt: (_C.R.blockMelt || []).length,
            vuln: !!(_C.E && typeof _C.To == "function" && _C.To()),
          });
        },
        balls() {
          return _C.activeBalls.map((r) => ({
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
          return typeof _M.sn.pops == "function" ? _M.sn.pops() : _C.de.slice(-12).map((r) => ({ txt: r.txt, f: r.f }));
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
            _C.renderDtbFrame(),
            { state: _C.dropState, intro: (_C.E && _C.E.intro) || null, smoke: _C.fa.length, respawnF: _C.R0 }
          );
        },
        startIntro() {
          return (typeof _C.gc == "function" && _C.gc(), _C.renderDtbFrame(), { state: _C.dropState, intro: (_C.E && _C.E.intro) || null });
        },
        blockMelts() {
          return (_C.R.blockMelt || []).slice();
        },
        smoke() {
          return _M.sn.smoke ? _M.sn.smoke() : { n: _C.fa.length };
        },
      };
    _M.un = {
        ..._M.to,
        tick(r) {
          for (let p = 0; p < (r || 1); p++) typeof _C.ba == "function" && _C.ba() ? _C.E1() : _C.stepPhysicsFrame();
          return (
            _C.renderDtbFrame(),
            _C.currentScreen && _C.renderMenuFrame(),
            {
              frame: _C.ba() ? _C.Xa : _C.simFrame,
              state: _C.dropState,
              menu: _C.currentScreen,
              phase: _C.P && _C.P.phase,
              bet: _C.P && _C.P.bet,
              worth: _C.ht,
              bank: _C.runBank,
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
                    ? _C.L1(_C.currentScreen === "title" || _C.currentScreen === "howto" ? _C.ff || "main" : _C.currentScreen || "main")
                    : r === "row"
                      ? (_C.mi(), (_C.P = null), (_C.currentScreen = "row"))
                      : (_C.mi(), (_C.P = null), (_C.currentScreen = r)),
            _C.currentScreen && _C.renderMenuFrame(),
            _C.currentScreen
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
          return ((_C.ht = r), _C.scheduleEconomySave(), _C.ht);
        },
        bank: () => _C.runBank,
        setRunBank(r) {
          return ((_C.runBank = r), _C.runBank);
        },
        info() {
          return {
            menu: _C.currentScreen,
            worth: _C.ht,
            bank: _C.runBank,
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
          (_C.currentScreen !== "howto" && _C.renderMenuFrame(), _C.currentScreen !== "howto" && (_C.L1(_C.currentScreen === "title" ? "title" : "main"), _C.renderMenuFrame()));
          const r = (_C.uiHitboxes.howLabs || []).map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, lines: p.lines.slice() }));
          return {
            menu: _C.currentScreen,
            from: _C.ff,
            labs: r,
            debt: _C.uiHitboxes.howDebt || null,
            hand: _C.uiHitboxes.howHand || null,
            ball: _C.uiHitboxes.howBall || null,
            pane: _C.uiHitboxes.howPane || null,
            cup: _C.uiHitboxes.howCup || null,
            back: _C.uiHitboxes.back || null,
            howtoBtn: _C.uiHitboxes.howto || null,
          };
        },
        closeHow: () => (_C.Vm(), _C.currentScreen && _C.renderMenuFrame(), _C.currentScreen),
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
      };
    _M.gt = {
        ..._M.un,
        screen() {
          const r = _C.It.getBoundingClientRect();
          return {
            W: _C.S,
            VH: _C.X,
            baseW: _C.fu,
            baseH: _C.uu,
            wide: typeof _C.ja == "function" && _C.ja(),
            onWheel: typeof _C.rr == "function" && _C.rr(),
            portraitPrompt: _C.currentScreen === "roulette" && !_C.ja() && !_C.rr(),
            css: { x: r.x, y: r.y, w: r.width, h: r.height },
            fs: !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement),
            spots: (_C.uiHitboxes.spots || []).map((p) => ({
              key: p.key,
              x: +p.x.toFixed(2),
              y: +p.y.toFixed(2),
              w: +p.w.toFixed(2),
              h: +p.h.toFixed(2),
              lab: p.lab,
            })),
            spin: _C.P && _C.P.spin && { t: _C.P.spin.t, land: _C.P.spin.land, idx: _C.P.spin.idx, from: _C.P.spin.from, to: _C.P.spin.to },
            ang: _C.P && _C.P.ang,
            layout: _C.uiHitboxes.rou || null,
            result: _C.uiHitboxes.rouResult || null,
            wheel: _C.uiHitboxes.rouWheel
              ? { cx: +_C.uiHitboxes.rouWheel.cx.toFixed(2), cy: +_C.uiHitboxes.rouWheel.cy.toFixed(2), ang: _C.uiHitboxes.rouWheel.ang }
              : null,
            view: (_C.uiHitboxes.rou && _C.uiHitboxes.rou.view) || (_C.rr() ? "wheel" : _C.ja() ? "table" : "prompt"),
          };
        },
        how() {
          const r = _M.un.how();
          return (
            (r.moveTip = _C.uiHitboxes.howMoveTip || null),
            (r.hand = _C.uiHitboxes.howHand || r.hand),
            (r.ball = _C.uiHitboxes.howBall || r.ball),
            r
          );
        },
        goto(r) {
          return (_C.currentScreen === "roulette" && r !== "roulette" && typeof _C.sr == "function" && _C.sr(), _M.un.goto(r));
        },
        playTest(r) {
          return (
            typeof _C.sr == "function" && _C.sr(),
            (_C.currentScreen = null),
            (_C.levelIndex = 10),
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
            _C.rebuildLevelPhysics(),
            _C.renderDtbFrame(),
            { kind: r, objs: _C.boardObjects.map((M) => ({ k: M.k, x: M.x, y: M.y, len: M.len })), name: _C.B.name }
          );
        },
        profile(r) {
          r = r || 180;
          const p = new Float64Array(r);
          for (let V = 0; V < r; V++) {
            const J = performance.now();
            (_C.currentScreen ? (typeof _C.ba == "function" && _C.ba() && _C.E1(), _C.renderMenuFrame()) : (_C.stepPhysicsFrame(), _C.renderDtbFrame()), (p[V] = performance.now() - J));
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
      };
    _M.Pt = {
        ..._M.gt,
        backs() {
          const r = _C.currentScreen === "avatar" || _C.currentScreen === "title";
          return {
            menu: _C.currentScreen,
            playFlow: r,
            topLeft: r ? _C.uiHitboxes.playBack || _C.qx() : null,
            back: _C.uiHitboxes.back || null,
            playBackDrawn: !!(r && _C.uiHitboxes.playBack),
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
          const p = (_C.uiHitboxes.spots || []).find((V) => V.key === r),
            M = p ? _C.Ep(p) : { x: 0, y: 0 },
            F = _C.Rp(M.x, M.y);
          return _C.Pp(r, F.x, F.y, null);
        },
        dropAt(r) {
          return _C.Op(r || { x: 0, y: 0 });
        },
        cancelDrag: () => (_C.af(), !_C.Jt),
        screen() {
          const r = _M.gt.screen();
          return (
            (r.inside = (_C.uiHitboxes.spots || [])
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
            menu: _C.currentScreen,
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
            gallery: (_C.uiHitboxes.cards || []).map((p) => ({ id: p.id, holo: !!p.holo, x: p.x, y: p.y, w: p.w, h: p.h })),
            btns: {
              open: _C.uiHitboxes.labOpen || null,
              back: _C.uiHitboxes.back || null,
              prev: _C.uiHitboxes.labPrev || null,
              next: _C.uiHitboxes.labNext || null,
              clear: _C.uiHitboxes.labClear || null,
              pick: _C.uiHitboxes.labPick || null,
            },
          };
        },
        labPage(r) {
          return (_C.Ie && (_C.Ie.page = r | 0), _C.currentScreen === "packLab" && _C.drawPackLabScreen(), _C.Ie && _C.Ie.page);
        },
        labClear() {
          return (_C.Ie && (_C.Ie.picks = []), { n: 0 });
        },
        hudBal() {
          return (_C.currentScreen ? _C.renderMenuFrame() : _C.renderDtbFrame(), _C.uiHitboxes.balHud || null);
        },
      };
    _M.Qt = {
        ..._M.Pt,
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
            _C.activeBalls.push(F),
            _C.jt.add(_C.xe, F));
          const V = { x: r, y: p, vx: 0, vy: 0, r: _C.pe.gooR, f: _C.simFrame };
          return (
            _C.E && (_C.E.goo || (_C.E.goo = []), _C.E.goo.push(V)),
            _C.Wf(V),
            _C.E && (_C.E.goo = _C.E.goo.filter((J) => !J.dead)),
            {
              ballGone: !!F.dissolved || !_C.activeBalls.includes(F),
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
            menu: _C.currentScreen,
            rowLab: !!_C.mn,
            labBank: _C.Dl,
            worth: _C.ht,
            force: { slot: (_C.Vt.slot || []).slice(), pocket: _C.Vt.pocket, plinko: _C.Vt.plinko },
            auto: _C.zo && { ..._C.zo, hits: _C.zo.hits ? { ..._C.zo.hits } : null, counts: _C.zo.counts ? _C.zo.counts.slice() : null },
            btns: {
              back: _C.uiHitboxes.back || null,
              slot: _C.uiHitboxes.slot || null,
              plinko: _C.uiHitboxes.plinko || null,
              roulette: _C.uiHitboxes.roulette || null,
              reset: _C.uiHitboxes.labReset || null,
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
          const r = _C.uiHitboxes.rouWheel || null;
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
            : (_C.currentScreen === "roulette" && typeof _C.F1 == "function" && _C.F1(), _C.uiHitboxes.rouWheel || null);
        },
        goGamble() {
          return (_C.D2(), _C.currentScreen === "gambleLab" && _C.Cm(), this.gamble());
        },
      };
    _M.ke = {
        ..._M.Qt,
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
          (_C.currentScreen !== "roulette" && _C.lf(), typeof _C.$s == "function" && _C.$s(), typeof _C.F1 == "function" && _C.F1());
          const r = _C.uiHitboxes.spots || [],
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
  });
})();
