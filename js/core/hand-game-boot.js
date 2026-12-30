// v129 hand-game helpers/rules & apartment-3d bridge
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.v126ShadowText = v126ShadowText;
  _C.v126BallFont = v126BallFont;

function v126ShadowText(txt, x, y, sz, col, al) {
    if (!txt) return;
    _C.ctx2d.save();
    _C.ctx2d.shadowColor = "rgba(0,0,0,0.85)";
    _C.ctx2d.shadowBlur = 6;
    _C.ctx2d.shadowOffsetY = 2;
    _C.Rh(txt, x + 1.5, y + 1.5, sz * 8, "#000", al * 0.55, false, _C.S - 24);
    _C.ctx2d.restore();
    _C.Rh(txt, x, y, sz * 8, col, al, true, _C.S - 24);
  }

function v126BallFont(txt, x, y, col, maxw) {
    _C.ctx2d.save();
    let px = 15;
    _C.ctx2d.font = "700 " + px + "px Silkscreen, monospace";
    _C.ctx2d.textAlign = "center";
    _C.ctx2d.textBaseline = "middle";
    let w = _C.ctx2d.measureText(txt).width;
    if (maxw && w > maxw) {
      px = Math.max(8, (px * maxw) / w);
      _C.ctx2d.font = "700 " + px + "px Silkscreen, monospace";
    }
    _C.ctx2d.lineJoin = "round";
    _C.ctx2d.lineWidth = 3;
    _C.ctx2d.strokeStyle = "rgba(4,8,14,0.95)";
    _C.ctx2d.strokeText(txt, x, y + 0.5);
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.fillText(txt, x, y + 0.5);
    _C.ctx2d.restore();
  }

(function () {
    const V126 = (window.__V126 = window.__V129 = { ver: "v131-wip", log: [] });
    const safe = (f) => {
      try {
        return f();
      } catch (e) {
        V126.log.push(String((e && e.message) || e));
        return undefined;
      }
    };

    // ---------- #9 bonus level tracks (L2, L10, L12) ----------
    const TRACKS = { 2: "./audio/level_02.mp3", 10: "./audio/level_10.mp3", 12: "./audio/level_12.mp3" };
    const TR = { bufs: {}, loading: {}, failed: {}, src: null, gain: null, lv: 0, off: 0, t0: 0, gv: 0, cur: null };
    V126.tracks = TR;
    function trLoad(lv) {
      if (TR.bufs[lv] || TR.loading[lv] || TR.failed[lv] || !_C.ut) return;
      TR.loading[lv] = true;
      fetch(TRACKS[lv])
        .then((r) => {
          if (!r.ok) throw new Error("http " + r.status);
          return r.arrayBuffer();
        })
        .then((b) => _C.ut.decodeAudioData(b))
        .then((buf) => {
          TR.bufs[lv] = buf;
          TR.loading[lv] = false;
        })
        .catch((e) => {
          TR.failed[lv] = true;
          TR.loading[lv] = false;
          TR.err = String(e);
        });
    }
    function trStop(fade) {
      const s = TR.src,
        g = TR.gain;
      TR.src = null;
      TR.gain = null;
      if (s && TR.cur) TR.off = (_C.ut.currentTime - TR.t0) % TR.cur.duration;
      if (!s) return;
      try {
        const n = _C.ut.currentTime,
          f = fade || 0.01;
        g.gain.cancelScheduledValues(n);
        g.gain.setValueAtTime(g.gain.value, n);
        g.gain.linearRampToValueAtTime(0, n + f);
        s.stop(n + f + 0.05);
      } catch (_) {}
    }
    function trStart(lv, fade) {
      const buf = TR.bufs[lv];
      if (!buf) return;
      const s = _C.ut.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      s.loopStart = 0;
      s.loopEnd = buf.duration;
      const g = _C.ut.createGain();
      const o = _C.ut.currentTime + 0.02;
      const i = (TR.lv === lv ? TR.off : 0) % buf.duration;
      g.gain.setValueAtTime(0, o);
      g.gain.linearRampToValueAtTime(_C.Uf(), o + (fade || 1.2));
      s.connect(g);
      g.connect(_C.ut.destination);
      s.start(o, i);
      TR.src = s;
      TR.gain = g;
      TR.lv = lv;
      TR.t0 = o - i;
      TR.gv = _C.Uf();
      TR.cur = buf;
    }
    const _s6 = _C.s6;
    _C.s6 = function () {
      const lv = (typeof _C.levelIndex === "number" ? _C.levelIndex : 0) + 1;
      const has = !!TRACKS[lv];
      if (has && _C.ut) trLoad(lv);
      const useExt = has && !!TR.bufs[lv] && !TR.failed[lv];
      const r = _s6.apply(this, arguments);
      try {
        if (TR.src && (!useExt || TR.lv !== lv || !(_C.r6() && !document.hidden && _C.Uf() > 0))) trStop(0.5);
        if (useExt) {
          const want = _C.ut && _C.ut.state === "running" && _C.r6() && !document.hidden && _C.Uf() > 0;
          if (_C.Ht.gain) {
            _C.Ht.gain.gain.cancelScheduledValues(_C.ut.currentTime);
            _C.Ht.gain.gain.setValueAtTime(0, _C.ut.currentTime);
          }
          if (want && !TR.src) trStart(lv, 1.2);
          if (TR.src && TR.gain && Math.abs(TR.gv - _C.Uf()) > 0.001) {
            const n = _C.ut.currentTime;
            TR.gv = _C.Uf();
            TR.gain.gain.cancelScheduledValues(n);
            TR.gain.gain.setValueAtTime(TR.gain.gain.value, n);
            TR.gain.gain.linearRampToValueAtTime(TR.gv, n + 0.15);
          }
        }
      } catch (e) {
        V126.log.push("track " + e.message);
      }
      return r;
    };

    // ---------- #6 reveal camera stop-on-tap (reveal continues smoothly) ----------
    const RC = (V126.revealCam = { lock: null, kt: null, clicks: 0 });
    function revealActive() {
      try {
        return !!(_C.kt && !_C.kt.quiet && _C.kt.from);
      } catch (_) {
        return false;
      }
    }
    addEventListener(
      "pointerdown",
      (ev) => {
        try {
          if (_C.currentScreen || !revealActive()) return;
          if (ev.target && ev.target.closest && ev.target.closest("#gear,#tune")) return;
          if (RC.kt !== _C.kt) {
            RC.kt = _C.kt;
            RC.lock = null;
          }
          if (RC.lock != null) return;
          RC.lock = _C.vt;
          RC.clicks++;
          RC.wipeStop = null;
          {
            const wipeEdge = _C.L6();
            if (_C.kt.lng && !_C.kt.quiet) {
              const sweepEnd = _C.kt.f0 + _C.Ia.hold + _C.Ia.sw * _C.kt.swK;
              if (_C.Jn < sweepEnd) RC.wipeStop = { time: _C.Jn, edge: wipeEdge };
            }
          }
          const p = _C.lc(ev);
          RC.click = { x: +p.x.toFixed(1), y: +p.y.toFixed(1), worldY: +(p.y + _C.vt).toFixed(1), cam: +_C.vt.toFixed(1) };
        } catch (e) {
          V126.log.push("rc " + e.message);
        }
      },
      true,
    );

    // ---------- #15 mid-level state save / restore (Home -> PLAY) ----------
    const MS = (V126.mid = { snap: null, saves: 0, restores: 0 });
    const KEY = "ydtb.v126.midLevel";
    function started() {
      try {
        if (_C.R && _C.R.drops && _C.R.drops.length) return true;
        if (_C.Fe && _C.Fe.some((s) => s.damage > 0)) return true;
        if (_C.Jo && _C.Jo.some((g) => g.eaten > 0)) return true;
        if (_C.boardCups && _C.boardCups.some((c) => c.dead || c.gone || (c.hitsTaken || 0) > 0 || (c.damage || 0) > 0)) return true;
        if (_C.B && _C.ballsLeft < _C.B.balls + (_C.ci || 0)) return true;
        if (_C.Ce && _C.Ce[_C.levelIndex] && _C.Ce[_C.levelIndex].earned > 0) return true;
        if (_C.activeBalls && _C.activeBalls.length) return true;
        return false;
      } catch (_) {
        return false;
      }
    }
    function snapshot() {
      const cp = (arr) => Array.from(arr);
      return {
        level: _C.levelIndex,
        Kt: _C.ballsLeft,
        Q: _C.runBank,
        Ca: _C.levelEarned,
        vt: _C.vt,
        ci: _C.ci,
        ae: _C.ae,
        Me: [..._C.Me],
        yt: _C.dropState,
        earnedLevel: _C.Ce[_C.levelIndex] ? _C.Ce[_C.levelIndex].earned : 0,
        panes: _C.$t.map((p) => ({ h: p.h, vh: p.vh, bossPaid: !!p.bossPaid })),
        jo: _C.Jo.map((g) => ({ cols: g.cols, rows: g.rows, d: cp(g.d), eaten: g.eaten || 0 })),
        fe: _C.Fe.filter((s) => s.alive).map((s) => ({ pane: s.pane, x0: s.x0, x1: s.x1, damage: s.damage || 0 })),
        ql: _C.Ql.map((g) => (g && g.d ? { cols: g.cols, rows: g.rows, d: cp(g.d) } : null)),
        cups: _C.boardCups.map((c) => ({
          HP: c.HP,
          damage: c.damage,
          dead: !!c.dead,
          gone: !!c.gone,
          hitsTaken: c.hitsTaken || 0,
          crackStage: c.crackStage || 0,
          wallsOK: c.wallsOK,
          hitT: c.hitT ? { ...c.hitT } : {},
        })),
        objs: _C.boardObjects.map((o) => ({ gone: !!o.gone, dmg: o.dmg || 0, cr: Array.isArray(o.cr) ? o.cr.slice() : [] })),
        Rhits: _C.R && _C.R.hits ? [..._C.R.hits] : null,
        drops: _C.R && _C.R.drops ? _C.R.drops.length : 0,
      };
    }
    function restore(sn) {
      if (!sn || sn.level !== _C.levelIndex) return false;
      for (let p = 0; p < _C.Jo.length; p++) {
        const g = _C.Jo[p],
          sg = sn.jo[p];
        if (!g || !sg) continue;
        if (sn.panes[p] && _C.$t[p]) {
          _C.$t[p].h = sn.panes[p].h;
          _C.$t[p].vh = sn.panes[p].vh;
          if (sn.panes[p].bossPaid) _C.$t[p].bossPaid = true;
        }
        if (sg.cols === g.cols && sg.rows === g.rows) {
          g.d.set(sg.d);
        } else {
          for (let y = 0; y < Math.min(g.rows, sg.rows); y++)
            for (let x = 0; x < Math.min(g.cols, sg.cols); x++) g.d[y * g.cols + x] = sg.d[y * sg.cols + x];
        }
        g.eaten = sg.eaten;
        const old = _C.Fe.filter((s) => s.pane === p);
        for (const s of old) {
          s.alive = false;
          try {
            _C.jt.remove(_C.xe, s.bodies);
          } catch (_) {}
          const i = _C.Fe.indexOf(s);
          if (i >= 0) _C.Fe.splice(i, 1);
        }
        const spans = sn.fe.filter((s) => s.pane === p);
        for (const s of spans) _C.Nu(p, s.x0, s.x1, s.damage);
        if (typeof _C.Sh === "function") {
          try {
            _C.Sh(p);
          } catch (_) {}
        }
        for (const s of _C.Fe.filter((s) => s.pane === p)) {
          let best = null;
          for (const o of spans) {
            const ov = Math.min(s.x1, o.x1) - Math.max(s.x0, o.x0);
            if (ov > 0 && (!best || ov > best.ov)) best = { ov, d: o.damage };
          }
          if (best) s.damage = best.d;
        }
      }
      _C.boardCups.forEach((c, i) => {
        const sc = sn.cups[i];
        if (!sc) return;
        const q = _C.Ql[i],
          sq = sn.ql[i];
        if (q && sq && q.d && sq.cols === q.cols && sq.rows === q.rows) q.d.set(sq.d);
        c.HP = sc.HP;
        c.damage = sc.damage;
        c.hitsTaken = sc.hitsTaken;
        c.crackStage = sc.crackStage;
        c.hitT = sc.hitT || {};
        if (sc.gone) {
          c.gone = true;
          c.dead = true;
        }
        try {
          if (q) {
            q.dirty = false;
            if (typeof _C.rebuildCupBody === "function") {
              _C.rebuildCupBody(i);
              if (typeof _C.Kh === "function") _C.Kh(i);
            }
          }
        } catch (_) {}
        if (sc.dead) c.dead = true;
        if (sc.wallsOK != null) c.wallsOK = sc.wallsOK;
      });
      _C.boardObjects.forEach((o, i) => {
        const so = sn.objs[i];
        if (!so) return;
        if (so.gone && !o.gone) {
          o.gone = true;
          try {
            if (o.body) _C.jt.remove(_C.xe, o.body);
          } catch (_) {}
        }
        o.dmg = so.dmg;
        if (so.cr) o.cr = so.cr.slice();
      });
      _C.ballsLeft = sn.Kt;
      _C.runBank = sn.Q;
      _C.levelEarned = sn.Ca;
      _C.ci = sn.ci;
      if (Array.isArray(sn.Me)) _C.Me = [...sn.Me];
      if (sn.ae) _C.ae = sn.ae;
      if (sn.Rhits && _C.R && _C.R.hits) _C.R.hits = [...sn.Rhits];
      _C.vt = sn.vt || 0;
      MS.restores++;
      return true;
    }
    V126.snapshotNow = () => safe(snapshot);
    V126.restoreNow = (sn) => safe(() => restore(sn));
    V126.started = () => safe(started);
    V126.triggerRevealTest = () =>
      safe(() => {
        _C.Eh();
        return { active: revealActive(), cam: _C.vt, tp: _C.kt && _C.kt.tp };
      });

    const _lh = _C.lh;
    _C.lh = function () {
      safe(() => {
        if (!_C.currentScreen && !_C.Se && started() && _C.dropState !== "over" && _C.dropState !== "ending") {
          MS.snap = snapshot();
          MS.saves++;
          try {
            localStorage.setItem(KEY, JSON.stringify(MS.snap));
          } catch (_) {}
        }
      });
      return _lh.apply(this, arguments);
    };
    const _G5 = _C.G5;
    _C.G5 = function () {
      let sn = MS.snap;
      if (!sn) {
        try {
          sn = JSON.parse(localStorage.getItem(KEY) || "null");
        } catch (_) {
          sn = null;
        }
      }
      const r = _G5.apply(this, arguments);
      safe(() => {
        if (sn && sn.level === _C.levelIndex) {
          restore(sn);
          MS.snap = sn;
        }
      });
      return r;
    };
    function clearMid() {
      MS.snap = null;
      try {
        localStorage.removeItem(KEY);
      } catch (_) {}
    }
    V126.clearMid = clearMid;
    for (const name of ["nn", "Cv", "r1", "IA", "N4"]) {
      try {
        if (name === "nn") {
          const f = _C.startLevel;
          _C.startLevel = function () {
            clearMid();
            return f.apply(this, arguments);
          };
        }
        if (name === "Cv") {
          const f = _C.Cv;
          _C.Cv = function () {
            clearMid();
            return f.apply(this, arguments);
          };
        }
        if (name === "r1") {
          const f = _C.r1;
          _C.r1 = function () {
            clearMid();
            return f.apply(this, arguments);
          };
        }
        if (name === "IA") {
          const f = _C.IA;
          _C.IA = function () {
            clearMid();
            return f.apply(this, arguments);
          };
        }
        if (name === "N4") {
          const f = _C.N4;
          _C.N4 = function () {
            clearMid();
            return f.apply(this, arguments);
          };
        }
      } catch (_) {}
    }

    V126.state = () => ({
      music: _C.Ot.music,
      mute: _C.Ot.musicMute,
      level: (_C.levelIndex | 0) + 1,
      L: _C.currentScreen,
      track: {
        lv: TR.lv,
        playing: !!TR.src,
        loaded: Object.keys(TR.bufs),
        failed: Object.keys(TR.failed),
        gain: TR.gain && TR.gain.gain.value,
      },
      mid: { saved: !!MS.snap, saves: MS.saves, restores: MS.restores },
      reveal: { lock: RC.lock, clicks: RC.clicks, active: revealActive(), cam: _C.vt },
      skyBan: (_C.uiHitboxes && _C.uiHitboxes.skyBan) || null,
      log: V126.log.slice(-10),
    });
  })();

try {
    window.__V126RC = window.__V126 && window.__V126.revealCam;
  } catch (_) {}

window.__ydtbDrawAlbumMatched = function (alpha) {
    if (!(alpha > 0.002)) return;
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = Math.min(1, alpha);
    _C.T1();
    _C.ctx2d.restore();
  };

window.__ydtbDrawAlbumRoomScreen = function (t) {
    let alpha = 1;
    const fo = window.__ydtbAlbumFadeOut;
    if (fo) {
      const fp = Math.min(1, (performance.now() - fo.t0) / 560);
      const fe = fp * fp * fp * (fp * (fp * 6 - 15) + 10);
      alpha = 1 - fe;
      if (fp >= 1) {
        window.__ydtbAlbumFadeOut = null;
        if (typeof fo.done === "function") fo.done();
        return;
      }
    }
    /* v131 WIP cp7: once the opened album is opaque, skip the 3D room redraw. Keep the GL backing store
     allocated (syncBackingStore still treats the opened album as a GL host) so BACK does not hitch.
     Redraw the held 3D close-up only while the BACK fade-out is revealing it. */
    if (fo) {
      window.__ydtbInAlbumRoomScreen = true;
      try {
        if (window.REAL_APT && REAL_APT.draw) REAL_APT.draw(_C.ctx2d, t, !_C.isDaytimeHours(), !!(_C.so && _C.ml), !!_C.Ae, !!_C.so);
      } catch (err) {
        console.error("album room backdrop", err);
      }
      window.__ydtbInAlbumRoomScreen = false;
    }
    window.__ydtbDrawAlbumMatched(alpha);
  };

window.__ydtbAlbumCoverReset = function () {
    try {
      _C.avCoverShut = true;
      _C.Ur = null;
      _C.Nn = 0;
      window.__ydtbAlbumFlipHintRestart = true;
    } catch (e) {
      console.warn("album cover reset", e);
    }
  };

window.__ydtbOpenAlbumScreen = function () {
    try {
      _C.l0 = true;
      _C.Il = null;
      _C.Nn = 0;
      _C.Ut = null;
      _C.avCoverShut = true;
      _C.Ur = null;
      window.__ydtbAlbumFadeOut = null;
      window.__ydtbAlbumFadeInT0 = 0;
      window.__ydtbAlbumRoomMatch = true;
      _C.startScreenTransition("iris", "albums", { focus: null });
    } catch (e) {
      console.warn("album open bridge", e);
    }
  };
})();
