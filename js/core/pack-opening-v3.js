// v126 Just One MORE! v3 pack opening engine & environment
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

const YDTB_DEDUPE_CARD_BACK = ASSETS.cardBack;

window.V126JOM = (() => {
    const ASSETS = {
      PACK_ORIG: "./assets/img_214_PACK_ORIG.webp",
      PACK_BODY: "./assets/img_215_PACK_BODY.webp",
      BALL: "./assets/img_216_BALL.webp",
      CLAWS: "./assets/img_217_CLAWS.webp",
      GLASS_1: "./assets/img_218_GLASS_1.webp",
      GLASS_2: "./assets/img_219_GLASS_2.webp",
      GLASS_3: "./assets/img_220_GLASS_3.webp",
      CARD_BACK: YDTB_DEDUPE_CARD_BACK,
      CARD_L: "./assets/img_221_CARD_L.webp",
      CARD_C: "./assets/img_222_CARD_C.webp",
      CARD_R: "./assets/img_223_CARD_R.webp",
      L_D: "./assets/img_224_L_D.webp",
      L_T: "./assets/img_225_L_T.webp",
      L_B: "./assets/img_226_L_B.webp",
      L_P: "./assets/img_227_L_P.webp",
      L_A: "./assets/img_228_L_A.webp",
      L_C: "./assets/img_229_L_C.webp",
      L_K: "./assets/img_230_L_K.webp",
      HAND_BASE: "./assets/img_231_HAND_BASE.webp",
      F_FARLEFT: "./assets/img_232_F_FARLEFT.webp",
      F_LEFT: "./assets/img_233_F_LEFT.webp",
      F_MID: "./assets/img_234_F_MID.webp",
      F_RIGHT: "./assets/img_235_F_RIGHT.webp",
      KNUCKLE_CAPS: "./assets/img_236_KNUCKLE_CAPS.webp",
    };
    const META = {
      W: 548,
      H: 1080,
      ball: { cx: 283.0, cy: 371.5, r: 62.5, x: 209, y: 298, size: 148 },
      glass: {
        glass_1: { x: 68, y: 540, w: 406, h: 41 },
        glass_2: { x: 68, y: 650, w: 406, h: 42 },
        glass_3: { x: 68, y: 772, w: 406, h: 43 },
      },
      letters: [
        { ch: "D", file: "letter_D.webp", x: 75, y: 850, w: 60, h: 64 },
        { ch: "T", file: "letter_T.webp", x: 135, y: 850, w: 54, h: 64 },
        { ch: "B", file: "letter_B.webp", x: 191, y: 850, w: 57, h: 64 },
        { ch: "P", file: "letter_P.webp", x: 270, y: 850, w: 54, h: 64 },
        { ch: "A", file: "letter_A.webp", x: 322, y: 850, w: 55, h: 64 },
        { ch: "C", file: "letter_C.webp", x: 376, y: 850, w: 50, h: 64 },
        { ch: "K", file: "letter_K.webp", x: 427, y: 850, w: 55, h: 64 },
      ],
    };

    // "Just · One · MORE!" Living-Art Hybrid Pack Opening Engine (576x1024, 60fps)
    return (function () {
      let canvas = null,
        ctx = null;
      const W = 576,
        H = 1024;
      const T_REL = 1.5;
      const T_G1 = 1.8;
      const T_G2 = 2.32;
      const T_G3 = 2.86;
      const T_BOT = 3.42;
      const T_FAN_START = 4.05;
      const T_FAN_END = 5.35;
      const DUR = 9.85;
      const LEAD = 0.65; // 0.65 + v2's 0.82 s = 1.47 s idle beat before the hand starts tightening // v3: pre-tap-style ambient idle beat at the start of the clip
      const T_HAND_START = 0.82; // wrist tension begins
      const T_OPEN_START = 1.18; // fingers begin to splay
      const T_OPEN_END = 1.92; // fingers fully open

      // Pack transform on 576x1024 canvas
      const PW = META.W,
        PH = META.H; // 548 x 1080
      const PSCALE = 0.695;
      const PCX = W * 0.5;
      const PCY = 486;

      // Seeded PRNG for 100% deterministic playback & seeking
      function mulberry32(a) {
        return function () {
          let t = (a += 0x6d2b79f5);
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const lerp = (a, b, u) => a + (b - a) * u;
      const easeOutCubic = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
      const easeInQuad = (u) => {
        u = clamp(u, 0, 1);
        return u * u;
      };
      const easeInOutSine = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
      const smoothstep = (a, b, x) => {
        const u = clamp((x - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      };

      // Load images
      const IMGS = {};
      const keys = Object.keys(ASSETS);
      let loaded = 0;

      // Precomputed shard & particle tables (in pack-local coordinates!)
      const GLASS_META = [META.glass.glass_1, META.glass.glass_2, META.glass.glass_3];
      const GLASS_KEYS = ["GLASS_1", "GLASS_2", "GLASS_3"];
      const GLASS_TIMES = [T_G1, T_G2, T_G3];
      const GLASS_SHARDS = [[], [], []];
      const GLASS_SPARKS = [[], [], []];

      const rng = mulberry32(20261221);
      for (let g = 0; g < 3; g++) {
        const gm = GLASS_META[g];
        const count = 24 + g * 3;
        for (let i = 0; i < count; i++) {
          // Slice glass bar into jagged overlapping pieces along x
          const frac = (i + 0.5) / count;
          const sx = clamp(Math.floor(frac * gm.w - 14 + (rng() - 0.5) * 14), 0, gm.w - 16);
          const sw = clamp(Math.floor(18 + rng() * 24), 14, gm.w - sx);
          const sy = Math.floor(rng() * Math.max(2, gm.h * 0.25));
          const sh = clamp(Math.floor(gm.h * (0.65 + rng() * 0.35)), 12, gm.h - sy);
          const px = gm.x + sx + sw * 0.5;
          const py = gm.y + sy + sh * 0.5;
          const dxFromCenter = px - META.ball.cx;
          const nearCenter = Math.exp(-(dxFromCenter * dxFromCenter) / (85 * 85));
          const vx = dxFromCenter * (1.35 + rng() * 0.9) + (rng() - 0.5) * 140;
          const vy = 110 + nearCenter * (260 + rng() * 200) - (1 - nearCenter) * (70 + rng() * 90) + (rng() - 0.5) * 80;
          const vr = (dxFromCenter >= 0 ? 1 : -1) * (2.5 + rng() * 7.5);
          // Irregular shard polygon (normalized -0.5..0.5)
          const poly = [
            [-0.5, -0.45 + rng() * 0.25],
            [-0.05 + (rng() - 0.5) * 0.3, -0.52],
            [0.48, -0.35 + rng() * 0.35],
            [0.52 - rng() * 0.15, 0.45],
            [-0.45 + rng() * 0.2, 0.5 - rng() * 0.2],
          ];
          GLASS_SHARDS[g].push({
            sx,
            sy,
            sw,
            sh,
            px,
            py,
            vx,
            vy,
            vr,
            poly,
            glintPhase: rng() * 6.28,
            hue: 175 + rng() * 90,
          });
        }
        for (let i = 0; i < 28 + g * 8; i++) {
          const ang = (rng() - 0.5) * Math.PI * 1.15 + Math.PI * 0.5;
          const spd = 120 + rng() * (340 + g * 60);
          GLASS_SPARKS[g].push({
            x: META.ball.cx + (rng() - 0.5) * 150,
            y: gm.y + gm.h * 0.5 + (rng() - 0.5) * 14,
            vx: Math.cos(ang) * spd * (rng() < 0.5 ? 1 : -1),
            vy: Math.sin(ang) * spd * 0.75 - rng() * 90,
            r: 1.5 + rng() * 3.2,
            hue: (170 + rng() * 190) % 360,
            life: 0.45 + rng() * 0.55,
          });
        }
      }

      // Letter blowout physics for D, T, B, P, A, C, K
      const LETTERS = META.letters.map((lm, idx) => {
        const cx = lm.x + lm.w * 0.5;
        const cy = lm.y + lm.h * 0.5;
        const dx = cx - META.ball.cx;
        const centerHit = Math.exp(-(dx * dx) / (110 * 110));
        return {
          ...lm,
          key: "L_" + lm.ch,
          cx,
          cy,
          vx: dx * (1.85 + rng() * 0.6) + (dx >= 0 ? 45 : -45),
          vy: 40 + centerHit * 120 + rng() * 60,
          vr: (dx >= 0 ? 1 : -1) * (3.0 + rng() * 5.0),
          delay: Math.abs(dx) * 0.00022,
        };
      });

      // Bottom blowout sparks + foil scraps
      const BOT_SPARKS = [];
      for (let i = 0; i < 64; i++) {
        const ang = rng() * Math.PI * 2;
        const spd = 140 + rng() * 440;
        BOT_SPARKS.push({
          x: META.ball.cx + (rng() - 0.5) * 180,
          y: 920 + (rng() - 0.5) * 65,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd * 0.45 + 40,
          r: 1.4 + rng() * 2.4,
          hue: rng() < 0.7 ? 182 + rng() * 14 : 42 + rng() * 8 /* v2: cyan / gold only, no purple */,
          life: 0.35 + rng() * 0.4,
          isScrap: i < 18,
          w: 8 + rng() * 18,
          h: 4 + rng() * 10,
          vr: (rng() - 0.5) * 14,
        });
      }

      // Ambient studio dust motes
      const MOTES = [];
      for (let i = 0; i < 36; i++) {
        MOTES.push({
          x: rng() * W,
          y: rng() * H,
          r: 0.8 + rng() * 1.8,
          spd: 6 + rng() * 16,
          phase: rng() * 6.28,
          hue: 175 + rng() * 110,
          a: 0.08 + rng() * 0.16,
        });
      }

      // ===== v3 ambient background: multi-depth dust, micro-sparkles, breathing aura =====
      // Each particle runs its own lifecycle (fade in -> drift -> fade out -> respawn elsewhere),
      // so the field never visibly repeats and never pops at a wrap edge.
      const AMB_COLS = {
        teal: [78, 190, 200],
        cyan: [150, 226, 240],
        ice: [205, 240, 248],
        lilac: [196, 176, 246],
        mint: [160, 236, 206],
        champ: [244, 226, 176],
      };
      const ambRng = mulberry32(0xa3b1e7);
      // Deterministic per-lifecycle parameters: cycle k of particle p is hashed, so any time t
      // (including seeking backwards or warm-up renders) gives the same result.
      function ambHash(p, k, salt) {
        let h = (p.seed ^ Math.imul(k + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
        h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
        h ^= h >>> 15;
        return (h >>> 0) / 4294967296;
      }
      function ambCycle(p, k) {
        const R = (salt) => ambHash(p, k, salt);
        return {
          x0: R(1) * W,
          y0: R(2) * H,
          life: p.lifeMin + R(3) * (p.lifeMax - p.lifeMin),
          vx: (R(4) - 0.5) * p.lat,
          vy: -(p.rise * (0.55 + R(5) * 0.9)),
          f1: 0.21 + R(6) * 0.37,
          f2: 0.53 + R(7) * 0.61,
          p1: R(8) * 6.283,
          p2: R(9) * 6.283,
          sway: p.swayMax * (0.4 + R(10) * 0.6),
          peak: p.aMin + R(11) * (p.aMax - p.aMin),
          size: p.sMin + R(12) * (p.sMax - p.sMin),
          tw: 0.35 + R(13) * 0.9,
          twp: R(14) * 6.283,
          rot: R(15) * 6.283,
          colIdx: Math.floor(R(16) * p.cols.length) % p.cols.length,
        };
      }
      function ambMake(n, cfg) {
        const arr = [];
        for (let i = 0; i < n; i++) {
          const p = Object.assign({}, cfg);
          p.seed = Math.floor(ambRng() * 4294967296) >>> 0;
          // staggered start offsets so the field begins mid-flow instead of all fading in together
          const c0 = ambCycle(p, 0);
          p.offset = ambRng() * c0.life;
          // average cycle length for locating cycles quickly
          p.lifeAvg = (p.lifeMin + p.lifeMax) * 0.5;
          arr.push(p);
        }
        return arr;
      }
      // Cached cumulative cycle starts per particle (monotonic lookups, cheap for long idle sessions)
      function ambLocate(p, t) {
        const tt = t + p.offset;
        if (!p.cum) p.cum = [0];
        const cum = p.cum;
        if (tt >= cum[cum.length - 1]) {
          let k = cum.length - 1;
          while (cum[k] + ambCycle(p, k).life <= tt) {
            cum.push(cum[k] + ambCycle(p, k).life);
            k++;
          }
          return { k, age: tt - cum[k], c: ambCycle(p, k) };
        }
        let lo = 0,
          hi = cum.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (cum[mid] <= tt) lo = mid;
          else hi = mid - 1;
        }
        return { k: lo, age: tt - cum[lo], c: ambCycle(p, lo) };
      }
      function ambState(p, t) {
        const loc = ambLocate(p, t);
        const c = loc.c,
          age = loc.age;
        const u = age / c.life;
        const env = smoothstep(0, 0.22, u) * (1 - smoothstep(0.72, 1, u));
        let x =
          c.x0 + c.vx * age + Math.sin(age * c.f1 + c.p1) * c.sway + Math.sin(age * c.f2 * 0.37 + c.p2) * c.sway * 0.45;
        let y = c.y0 + c.vy * age + Math.cos(age * c.f2 + c.p2) * c.sway * 0.6;
        const M = 12;
        x = ((((x + M) % (W + 2 * M)) + (W + 2 * M)) % (W + 2 * M)) - M;
        y = ((((y + M) % (H + 2 * M)) + (H + 2 * M)) % (H + 2 * M)) - M;
        const edge =
          smoothstep(-M, 6, x) *
          (1 - smoothstep(W - 6, W + M, x)) *
          smoothstep(-M, 6, y) *
          (1 - smoothstep(H - 6, H + M, y));
        return { x, y, a: env * edge, age, c };
      }

      const AMB_FAR = ambMake(64, {
        depth: 0,
        lifeMin: 9,
        lifeMax: 17,
        lat: 5,
        rise: 5,
        swayMax: 7,
        aMin: 0.24,
        aMax: 0.46,
        sMin: 0.8,
        sMax: 1.5,
        cols: ["teal", "teal", "cyan"],
      });
      const AMB_MID = ambMake(34, {
        depth: 1,
        lifeMin: 8,
        lifeMax: 15,
        lat: 8,
        rise: 9,
        swayMax: 12,
        aMin: 0.34,
        aMax: 0.58,
        sMin: 1.2,
        sMax: 2.2,
        cols: ["cyan", "teal", "ice"],
      });
      const AMB_NEAR = ambMake(12, {
        depth: 2,
        lifeMin: 7,
        lifeMax: 13,
        lat: 10,
        rise: 13,
        swayMax: 16,
        aMin: 0.14,
        aMax: 0.26,
        sMin: 2.2,
        sMax: 3.4,
        cols: ["teal", "cyan"],
      });
      const AMB_SPARK = ambMake(22, {
        depth: 3,
        lifeMin: 4.5,
        lifeMax: 9,
        lat: 6,
        rise: 4,
        swayMax: 9,
        aMin: 0.55,
        aMax: 0.85,
        sMin: 3.2,
        sMax: 5.4,
        cols: ["ice", "lilac", "mint", "champ", "cyan", "ice"],
      });

      let SPARK_SPRITE = null;
      function sparkSprite() {
        if (SPARK_SPRITE) return SPARK_SPRITE;
        const S = 64,
          c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const g = c.getContext("2d");
        const cx = S / 2;
        const glow = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
        glow.addColorStop(0, "rgba(255,255,255,0.85)");
        glow.addColorStop(0.18, "rgba(255,255,255,0.28)");
        glow.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = glow;
        g.fillRect(0, 0, S, S);
        g.globalCompositeOperation = "lighter";
        for (let k = 0; k < 4; k++) {
          g.save();
          g.translate(cx, cx);
          g.rotate((k * Math.PI) / 2);
          const lg = g.createLinearGradient(0, 0, 0, -cx);
          lg.addColorStop(0, "rgba(255,255,255,0.95)");
          lg.addColorStop(0.35, "rgba(255,255,255,0.35)");
          lg.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = lg;
          g.beginPath();
          g.moveTo(-1.6, 0);
          g.lineTo(0, -cx);
          g.lineTo(1.6, 0);
          g.closePath();
          g.fill();
          g.restore();
        }
        SPARK_SPRITE = c;
        return c;
      }
      const TINT_CACHE = {};
      function tintedSpark(name) {
        if (TINT_CACHE[name]) return TINT_CACHE[name];
        const src = sparkSprite();
        const c = document.createElement("canvas");
        c.width = src.width;
        c.height = src.height;
        const g = c.getContext("2d");
        g.drawImage(src, 0, 0);
        g.globalCompositeOperation = "source-in";
        const col = AMB_COLS[name];
        g.fillStyle = "rgb(" + col[0] + "," + col[1] + "," + col[2] + ")";
        g.fillRect(0, 0, c.width, c.height);
        // keep a white-hot core
        g.globalCompositeOperation = "lighter";
        const core = g.createRadialGradient(32, 32, 0, 32, 32, 5);
        core.addColorStop(0, "rgba(255,255,255,0.9)");
        core.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = core;
        g.fillRect(0, 0, 64, 64);
        TINT_CACHE[name] = c;
        return c;
      }

      const SOFT_CACHE = {};
      function softSprite(name, kind) {
        const key = name + "_" + kind;
        if (SOFT_CACHE[key]) return SOFT_CACHE[key];
        const S = 64,
          c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const g = c.getContext("2d");
        const col = AMB_COLS[name];
        const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        if (kind === "mid") {
          rg.addColorStop(0, "rgba(" + col.join(",") + ",0.55)");
          rg.addColorStop(1, "rgba(" + col.join(",") + ",0)");
        } else {
          rg.addColorStop(0, "rgba(" + col.join(",") + ",1)");
          rg.addColorStop(0.45, "rgba(" + col.join(",") + ",0.45)");
          rg.addColorStop(1, "rgba(" + col.join(",") + ",0)");
        }
        g.fillStyle = rg;
        g.fillRect(0, 0, S, S);
        SOFT_CACHE[key] = c;
        return c;
      }
      let AURA_SPRITE = null;
      function auraSprite() {
        if (AURA_SPRITE) return AURA_SPRITE;
        const S = 512,
          c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const g = c.getContext("2d");
        const ag = g.createRadialGradient(S * 0.5, S * 0.477, (60 * S) / 860, S * 0.5, S * 0.5, S * 0.5);
        ag.addColorStop(0, "rgba(34, 118, 128, 1)");
        ag.addColorStop(0.55, "rgba(22, 82, 96, 0.45)");
        ag.addColorStop(1, "rgba(0, 0, 0, 0)");
        g.fillStyle = ag;
        g.fillRect(0, 0, S, S);
        AURA_SPRITE = c;
        return c;
      }

      const DOT_COL = Object.fromEntries(Object.entries(AMB_COLS).map(([k, c]) => [k, "rgb(" + c.join(",") + ")"]));

      function drawAmbient(ctx, t) {
        // Breathing dark-teal aura behind the pack silhouette
        const breath = 0.5 + 0.5 * Math.sin(t * 0.47) * Math.cos(t * 0.19 + 1.1);
        const auraA = 0.09 + 0.06 * breath;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = auraA;
        ctx.drawImage(auraSprite(), W * 0.5 - 430, 490 - 430, 860, 860);
        ctx.globalAlpha = 1;

        // Far + mid dust motes (soft round)
        for (const group of [AMB_FAR, AMB_MID]) {
          for (const p of group) {
            const st = ambState(p, t);
            if (st.a <= 0.003) continue;
            const tw = 0.72 + 0.28 * Math.sin(st.age * st.c.tw * 2.1 + st.c.twp);
            const a = st.c.peak * st.a * tw;
            const col = AMB_COLS[p.cols[st.c.colIdx]];
            if (p.depth === 1) {
              const rr = st.c.size * 3.2;
              ctx.globalAlpha = a;
              ctx.drawImage(softSprite(p.cols[st.c.colIdx], "mid"), st.x - rr, st.y - rr, rr * 2, rr * 2);
              ctx.globalAlpha = 1;
            }
            ctx.globalAlpha = a;
            ctx.fillStyle = DOT_COL[p.cols[st.c.colIdx]];
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.c.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        // Near, larger, softer out-of-focus motes (very faint, slow)
        for (const p of AMB_NEAR) {
          const st = ambState(p, t);
          if (st.a <= 0.003) continue;
          const a = st.c.peak * st.a;
          const col = AMB_COLS[p.cols[st.c.colIdx]];
          const rn = st.c.size * 2.6;
          ctx.globalAlpha = a;
          ctx.drawImage(softSprite(p.cols[st.c.colIdx], "near"), st.x - rn, st.y - rn, rn * 2, rn * 2);
          ctx.globalAlpha = 1;
        }
        // Tiny crisp 4-point micro-sparkles that twinkle in and out
        for (const p of AMB_SPARK) {
          const st = ambState(p, t);
          if (st.a <= 0.003) continue;
          const twk = Math.pow(0.5 + 0.5 * Math.sin(st.age * st.c.tw * 2.6 + st.c.twp), 2.2);
          const a = st.c.peak * st.a * (0.18 + 0.82 * twk);
          if (a <= 0.01) continue;
          const name = p.cols[st.c.colIdx];
          const spr = tintedSpark(name);
          const sz = st.c.size * (2.6 + 0.8 * twk);
          ctx.save();
          ctx.globalAlpha = Math.min(1, a);
          ctx.translate(st.x, st.y);
          ctx.rotate(st.c.rot + st.age * 0.12);
          ctx.drawImage(spr, -sz, -sz, sz * 2, sz * 2);
          ctx.restore();
        }
        ctx.restore();
      }

      // 3 Cards settled layout (evenly spaced face-down row!)
      // Exact live-game pack-reveal framing (logical 288x512 canvas drawn at 2x):
      // Jg() => side cards 76x114 at (S/2-88, 252) and (S/2+88, 252); center 92x138 at (S/2, 236).
      // Device pixels: 152x228 and 184x276, aspect 2:3, centers (112,504), (288,472), (464,504).
      const CARDS = [
        { key: "CARD_L", tx: 112, ty: 504, w: 152, h: 228, rot0: -0.22, delay: 0.0, flipStart: -1, flipped: false },
        { key: "CARD_C", tx: 288, ty: 472, w: 184, h: 276, rot0: 0.0, delay: 0.14, flipStart: -1, flipped: false },
        { key: "CARD_R", tx: 464, ty: 504, w: 152, h: 228, rot0: 0.22, delay: 0.28, flipStart: -1, flipped: false },
      ];
      const HAND_META = {
        farleft: { key: "F_FARLEFT", x: 124, y: 253, piv: [138, 258], ang: -22 },
        left: { key: "F_LEFT", x: 141, y: 200, piv: [176, 214], ang: -16 },
        mid: { key: "F_MID", x: 193, y: 143, piv: [220, 164], ang: 14 },
        right: { key: "F_RIGHT", x: 319, y: 161, piv: [348, 176], ang: 20 },
        caps: { x: 138, y: 144 },
      };

      // Hand openness: slight inward wrist tension, then fingers splay outward and stay open.
      function handOpenU(t) {
        if (t < T_OPEN_START) {
          // tension: small inward curl (negative) that peaks just before the fingers let go
          return -0.16 * smoothstep(T_HAND_START, T_OPEN_START - 0.04, t);
        }
        const u = clamp((t - T_OPEN_START) / (T_OPEN_END - T_OPEN_START), 0, 1);
        const e = u * u * (3 - 2 * u);
        return lerp(-0.16, 1.0, e);
      }
      function handLift(t) {
        // subtle wrist recoil upward as the fingers release
        const up = smoothstep(T_OPEN_START, T_OPEN_START + 0.22, t);
        const settle = smoothstep(T_OPEN_START + 0.22, T_OPEN_END + 0.25, t);
        return -5.5 * up + 2.0 * settle;
      }

      // Ball y trajectory in pack-local coordinates
      function getBallState(t) {
        const x = META.ball.cx;
        const y0 = META.ball.cy; // 371.5
        const yG1 = GLASS_META[0].y + GLASS_META[0].h * 0.5; // 560.5
        const yG2 = GLASS_META[1].y + GLASS_META[1].h * 0.5; // 671.0
        const yG3 = GLASS_META[2].y + GLASS_META[2].h * 0.5; // 793.5
        const yBot = 882; // DTB PACK center
        const yExit = 1540;

        if (t < T_REL) {
          // Subtle pre-release tension shiver while the wrist tightens
          const sh =
            t > T_HAND_START ? Math.sin((t - T_HAND_START) * 70) * 1.4 * smoothstep(T_HAND_START, T_REL, t) : 0;
          return { x: x + sh, y: y0, sx: 1, sy: 1, alpha: 1, trail: 0 };
        }
        if (t < T_G1) {
          const u = (t - T_REL) / (T_G1 - T_REL);
          const y = lerp(y0, yG1, easeInQuad(u));
          return { x, y, sx: 1 - u * 0.04, sy: 1 + u * 0.07, alpha: 1, trail: u };
        }
        if (t < T_G2) {
          const u = (t - T_G1) / (T_G2 - T_G1);
          // Slight impact slowdown then re-accelerate
          const p = 0.28 * u + 0.72 * Math.pow(u, 1.35);
          const y = lerp(yG1, yG2, p);
          const hit = Math.exp(-u * 14);
          return {
            x,
            y,
            sx: 1 + hit * 0.14 - (1 - hit) * 0.05,
            sy: 1 - hit * 0.12 + (1 - hit) * 0.09,
            alpha: 1,
            trail: 1,
          };
        }
        if (t < T_G3) {
          const u = (t - T_G2) / (T_G3 - T_G2);
          const p = 0.3 * u + 0.7 * Math.pow(u, 1.3);
          const y = lerp(yG2, yG3, p);
          const hit = Math.exp(-u * 14);
          return {
            x,
            y,
            sx: 1 + hit * 0.16 - (1 - hit) * 0.06,
            sy: 1 - hit * 0.13 + (1 - hit) * 0.11,
            alpha: 1,
            trail: 1.15,
          };
        }
        if (t < T_BOT) {
          const u = (t - T_G3) / (T_BOT - T_G3);
          const p = 0.32 * u + 0.68 * Math.pow(u, 1.25);
          const y = lerp(yG3, yBot, p);
          const hit = Math.exp(-u * 14);
          return {
            x,
            y,
            sx: 1 + hit * 0.18 - (1 - hit) * 0.07,
            sy: 1 - hit * 0.14 + (1 - hit) * 0.13,
            alpha: 1,
            trail: 1.3,
          };
        }
        const u = clamp((t - T_BOT) / 0.52, 0, 1);
        const y = lerp(yBot, yExit, Math.pow(u, 1.1));
        const hit = Math.exp(-u * 12);
        return {
          x,
          y,
          sx: 1 + hit * 0.22 - (1 - hit) * 0.08,
          sy: 1 - hit * 0.15 + (1 - hit) * 0.16,
          alpha: 1 - smoothstep(0.55, 0.95, u),
          trail: 1.4 * (1 - u),
        };
      }

      // Subtle background word alpha curves (strictly sequential fade-out as next word enters!)
      function wordAlpha(t, idx) {
        if (idx === 0) {
          // "Just": fades in as Glass 1 breaks, fades OUT as "One" enters
          const fin = smoothstep(T_G1 - 0.02, T_G1 + 0.16, t);
          const fout = 1 - smoothstep(T_G2, T_G2 + 0.4, t);
          return fin * fout * 0.38;
        }
        if (idx === 1) {
          // "One": fades in as Glass 2 breaks, fades OUT as "MORE!" enters
          const fin = smoothstep(T_G2 - 0.02, T_G2 + 0.17, t);
          const fout = 1 - smoothstep(T_G3, T_G3 + 0.4, t);
          return fin * fout * 0.42;
        }
        // "MORE!": pops in as Glass 3 breaks, fades OUT as DTB PACK / bottom breaks
        const fin = smoothstep(T_G3 - 0.02, T_G3 + 0.16, t);
        const fout = 1 - smoothstep(T_BOT - 0.01, T_BOT + 0.44, t);
        return fin * fout * 0.5;
      }

      // Camera micro-shake on impacts
      function getShake(t) {
        const hits = [
          [T_G1, 4.5, 0.18],
          [T_G2, 5.8, 0.2],
          [T_G3, 7.2, 0.22],
          [T_BOT, 11.0, 0.34],
        ];
        let sx = 0,
          sy = 0;
        for (const [th, amp, dur] of hits) {
          if (t >= th && t < th + dur) {
            const dt = t - th;
            const env = Math.exp(-dt * 14);
            sx += Math.sin(dt * 130) * amp * env * 0.65;
            sy += Math.cos(dt * 115) * amp * env;
          }
        }
        return { sx, sy };
      }

      // Draw a subtle background word BEHIND the glass on the dark obsidian foil
      function drawBackgroundWord(ctx, text, yCenter, alpha, isMore, t, tStart) {
        if (alpha <= 0.004) return;
        ctx.save();
        const u = clamp((t - tStart) / 0.22, 0, 1);
        const sc = isMore ? lerp(0.92, 1.0, easeOutCubic(u)) : lerp(0.96, 1.0, easeOutCubic(u));
        ctx.translate(PW * 0.5, yCenter);
        ctx.scale(sc, sc);

        // Subtle recessed atmospheric dark-teal halo behind letters so it sits IN the background
        const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, 185);
        rg.addColorStop(0, "rgba(110, 195, 215, " + (alpha * 0.22).toFixed(3) + ")");
        rg.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rg;
        ctx.fillRect(-200, -48, 400, 96);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = isMore
          ? "700 62px 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif"
          : "600 52px 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif";

        // Subtle etched smoked-silver-ice gradient (restrained, NOT loud foreground neon)
        const grad = ctx.createLinearGradient(-130, -24, 130, 24);
        grad.addColorStop(0, "rgba(165, 206, 218, " + (alpha * 0.85).toFixed(3) + ")");
        grad.addColorStop(0.5, "rgba(222, 240, 246, " + alpha.toFixed(3) + ")");
        grad.addColorStop(1, "rgba(155, 196, 214, " + (alpha * 0.82).toFixed(3) + ")");

        // Soft atmospheric shadow for recessed depth
        ctx.shadowColor = "rgba(80, 180, 205, " + (alpha * 0.45).toFixed(3) + ")";
        ctx.shadowBlur = 10;
        ctx.fillStyle = grad;
        // Draw with subtle letter spacing via letterSpacing if supported
        if ("letterSpacing" in ctx) ctx.letterSpacing = isMore ? "11px" : "10px";
        ctx.fillText(text, 0, 0);
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.restore();
      }

      // Draw one face-down or 3D-flipping card
      function drawCard(ctx, card, idx, t, liveT) {
        const CARD_W = card.w,
          CARD_H = card.h;
        const startT = T_FAN_START + card.delay;
        if (t < startT) return;
        const u = clamp((t - startT) / 0.95, 0, 1);
        const eu = easeOutCubic(u);

        // Launch from blown-out pack bottom -> even horizontal row
        const x0 = PCX + (idx - 1) * 18;
        const y0 = 700;
        const x = lerp(x0, card.tx, eu);
        const arc = Math.sin(eu * Math.PI) * -58;
        const floatY = u >= 1 ? Math.sin((t - (startT + 0.95)) * 2.4 + idx * 1.4) * 3.0 : 0;
        const y = lerp(y0, card.ty, eu) + arc + floatY;
        const rot = lerp(card.rot0, 0, eu);
        const sc = lerp(0.52, 1.0, eu);

        // Optional interactive 3D flip (only when user clicks in live mode)
        let flipAngle = 0;
        if (card.flipStart >= 0) {
          const fu = clamp((liveT - card.flipStart) / 0.42, 0, 1);
          flipAngle = easeInOutSine(fu) * Math.PI;
        }
        const cosF = Math.cos(flipAngle);
        const showFront = cosF < 0;
        const sxFlip = Math.max(0.02, Math.abs(cosF));
        const flipLift = Math.sin(flipAngle) * 16;

        ctx.save();
        ctx.translate(x, y - flipLift);
        ctx.rotate(rot);
        ctx.scale(sc * sxFlip, sc * (1 + Math.sin(flipAngle) * 0.06));

        // In-game card drop shadow: solid offset rectangle (+4, +6 device px), rgba(0,0,0,0.65)
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(-CARD_W * 0.5 + 4, -CARD_H * 0.5 + 6, CARD_W, CARD_H);

        const img = showFront ? IMGS[card.key] : IMGS.CARD_BACK;
        if (img) {
          ctx.drawImage(img, -CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H);
        }

        // Subtle moving diagonal prism sheen on settled face-down card backs
        if (u >= 1 && !showFront) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H, 10);
          ctx.clip();
          const sw = ((t * 0.55 + idx * 0.33) % 1.8) - 0.4;
          const sx1 = (sw - 0.25) * CARD_W;
          const g = ctx.createLinearGradient(sx1 - 36, -CARD_H * 0.5, sx1 + 36, CARD_H * 0.5);
          g.addColorStop(0, "rgba(255,255,255,0)");
          g.addColorStop(0.5, "rgba(195,245,255,0.11)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(-CARD_W * 0.5, -CARD_H * 0.5, CARD_W, CARD_H);
          ctx.restore();
        }

        ctx.restore();
      }

      const frameTimes = [];

      function drawHand(ctx, t) {
        const u = handOpenU(t);
        const lift = handLift(t);
        ctx.save();
        ctx.translate(0, lift);
        const order = ["right", "mid", "left", "farleft"];
        for (const name of order) {
          const hm = HAND_META[name];
          const img = IMGS[hm.key];
          if (!img) continue;
          ctx.save();
          ctx.translate(hm.piv[0], hm.piv[1]);
          ctx.rotate((-hm.ang * u * Math.PI) / 180); // canvas +angle is clockwise; cv2 preview used CCW-positive
          ctx.translate(-hm.piv[0], -hm.piv[1]);
          ctx.drawImage(img, hm.x, hm.y);
          ctx.restore();
        }
        if (IMGS.KNUCKLE_CAPS) ctx.drawImage(IMGS.KNUCKLE_CAPS, HAND_META.caps.x, HAND_META.caps.y);
        ctx.restore();
      }

      // t = clip/playback time (includes the LEAD idle beat); ambT = ambient clock; idle = intact pack waiting for tap
      function renderAt(t, liveT, idle, ambT) {
        if (liveT === undefined) liveT = t;
        if (ambT === undefined) ambT = t;
        t = idle
          ? 0
          : Math.max(0, t) +
            T_REL; /* v2: ball release is at clip t=0 -> ball drops on the very first frame after OPEN */
        const tPerf0 = performance.now();

        // 1. Deep obsidian-teal studio backdrop
        const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 24, W * 0.5, H * 0.48, 620);
        bg.addColorStop(0, "#0d1f26");
        bg.addColorStop(0.52, "#060e12");
        bg.addColorStop(1, "#020406");
        ctx.clearRect(0, 0, W, H); /* redesign: transparent backdrop so the full-screen environment shows through */

        // Subtle ambient studio motes
        for (const m of MOTES) {
          const my = (m.y - t * m.spd + H * 10) % H;
          const mx = m.x + Math.sin(t * 0.9 + m.phase) * 8;
          ctx.fillStyle =
            "hsla(" +
            m.hue.toFixed(0) +
            ", 55%, 72%, " +
            (m.a * (0.6 + 0.4 * Math.sin(t * 2 + m.phase))).toFixed(3) +
            ")";
          ctx.beginPath();
          ctx.arc(mx, my, m.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // v3 ambient sparkles & particles, behind the pack and behind the cards
        drawAmbient(ctx, ambT);

        // Subtle impact ambient flash behind pack
        const botFlash = t >= T_BOT ? Math.exp(-(t - T_BOT) * 9) : 0;
        if (botFlash > 0.01) {
          const fg = ctx.createRadialGradient(W * 0.5, 650, 10, W * 0.5, 650, 340);
          fg.addColorStop(0, "rgba(150, 235, 255, " + (botFlash * 0.35).toFixed(3) + ")");
          fg.addColorStop(0.5, "rgba(255, 214, 130, " + (botFlash * 0.12).toFixed(3) + ")");
          fg.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, W, H);
        }

        const shake = getShake(t);

        // 2. Pack layer (fades & recedes smoothly after bottom blowout as cards emerge)
        const packFade = 1 - smoothstep(T_BOT + 0.48, T_BOT + 1.2, t);
        if (packFade > 0.005) {
          ctx.save();
          const floatY = t < T_REL ? Math.sin(t * 3.1) * 3.2 : 0;
          const recedeY = smoothstep(T_BOT + 0.48, T_BOT + 1.2, t) * -90;
          const recedeSc = lerp(1.0, 0.91, smoothstep(T_BOT + 0.48, T_BOT + 1.2, t));
          ctx.globalAlpha = packFade;
          ctx.translate(PCX + shake.sx, PCY + floatY + recedeY + shake.sy);
          ctx.scale(PSCALE * recedeSc, PSCALE * recedeSc);
          ctx.translate(-PW * 0.5, -PH * 0.5);

          // Soft ground shadow under pack
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
          ctx.shadowBlur = 36;
          ctx.shadowOffsetY = 18;

          if (t < T_HAND_START) {
            // 100% pixel-identical intact original pack before ball release!
            ctx.drawImage(IMGS.PACK_ORIG, 0, 0, PW, PH);
            ctx.restore();

            // Subtle living rainbow prism glint sweep across the held ball
            ctx.save();
            ctx.beginPath();
            ctx.arc(META.ball.cx, META.ball.cy, META.ball.r - 1, 0, Math.PI * 2);
            ctx.clip();
            const sw = (t / T_REL) * 2.2 - 0.6;
            const gx = META.ball.cx + sw * META.ball.r * 1.4;
            const sheen = ctx.createLinearGradient(gx - 34, META.ball.cy - 60, gx + 34, META.ball.cy + 60);
            sheen.addColorStop(0, "rgba(255,255,255,0)");
            sheen.addColorStop(0.5, "rgba(255,255,255,0.22)");
            sheen.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = sheen;
            ctx.fillRect(META.ball.cx - 80, META.ball.cy - 80, 160, 160);
            ctx.restore();
          } else {
            // LIVING-ART COMPOSITE:
            // (A) Pack clean obsidian-teal body (with torn bottom split after T_BOT!)
            if (t < T_BOT) {
              ctx.drawImage(t >= T_HAND_START ? IMGS.HAND_BASE : IMGS.PACK_BODY, 0, 0, PW, PH);
              ctx.restore();
            } else {
              ctx.restore();
              const bt = clamp((t - T_BOT) / 0.42, 0, 1);
              const be = easeOutCubic(bt);
              // Upper body intact down to jagged tear line around y=895
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(PW, 0);
              ctx.lineTo(PW, 885);
              ctx.lineTo(430, 910);
              ctx.lineTo(355, 882);
              ctx.lineTo(283, 915);
              ctx.lineTo(208, 880);
              ctx.lineTo(125, 908);
              ctx.lineTo(0, 885);
              ctx.closePath();
              ctx.clip();
              ctx.drawImage(IMGS.HAND_BASE, 0, 0, PW, PH);
              ctx.restore();

              // Left torn bottom flap peeling outward left
              ctx.save();
              ctx.translate(40, 895);
              ctx.rotate(be * 0.42);
              ctx.translate(-40 - be * 45, -895 + be * 36);
              ctx.beginPath();
              ctx.moveTo(0, 885);
              ctx.lineTo(125, 908);
              ctx.lineTo(208, 880);
              ctx.lineTo(283, 915);
              ctx.lineTo(283, PH);
              ctx.lineTo(0, PH);
              ctx.closePath();
              ctx.clip();
              ctx.globalAlpha = packFade * (1 - smoothstep(0.1, 0.55, bt));
              ctx.drawImage(IMGS.HAND_BASE, 0, 0, PW, PH);
              ctx.restore();

              // Right torn bottom flap peeling outward right
              ctx.save();
              ctx.translate(PW - 40, 895);
              ctx.rotate(-be * 0.42);
              ctx.translate(-(PW - 40) + be * 45, -895 + be * 36);
              ctx.beginPath();
              ctx.moveTo(283, 915);
              ctx.lineTo(355, 882);
              ctx.lineTo(430, 910);
              ctx.lineTo(PW, 885);
              ctx.lineTo(PW, PH);
              ctx.lineTo(283, PH);
              ctx.closePath();
              ctx.clip();
              ctx.globalAlpha = packFade * (1 - smoothstep(0.1, 0.55, bt));
              ctx.drawImage(IMGS.HAND_BASE, 0, 0, PW, PH);
              ctx.restore();

              // Prism-teal blowout core glow inside the torn opening
              const coreA = Math.exp(-(t - T_BOT) * 5.5);
              if (coreA > 0.01) {
                const cg = ctx.createRadialGradient(META.ball.cx, 920, 8, META.ball.cx, 920, 210);
                cg.addColorStop(0, "rgba(220, 250, 255, " + (coreA * 0.85).toFixed(3) + ")");
                cg.addColorStop(0.35, "rgba(110, 225, 240, " + (coreA * 0.45).toFixed(3) + ")");
                cg.addColorStop(1, "rgba(0, 0, 0, 0)");
                ctx.fillStyle = cg;
                ctx.fillRect(40, 760, 470, 320);
              }
              // v2: crisp metallic tear seam - thin cyan/gold crack glow along the jagged split line
              {
                const seamA = 1 - smoothstep(0.55, 1.0, bt);
                const seam = [
                  [0, 885],
                  [125, 908],
                  [208, 880],
                  [283, 915],
                  [355, 882],
                  [430, 910],
                  [PW, 885],
                ];
                const trace = () => {
                  ctx.beginPath();
                  seam.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                };
                ctx.save();
                ctx.lineJoin = "miter";
                ctx.lineCap = "butt";
                // torn silver foil lip just under the cut
                trace();
                ctx.strokeStyle = "rgba(214, 230, 236, " + (0.85 * seamA).toFixed(3) + ")";
                ctx.lineWidth = 3.2;
                ctx.stroke();
                // cyan crack glow
                trace();
                ctx.strokeStyle = "rgba(120, 232, 255, " + (0.55 * seamA * (0.55 + 0.45 * coreA)).toFixed(3) + ")";
                ctx.lineWidth = 4;
                ctx.stroke();
                // hot gold core line
                trace();
                ctx.strokeStyle = "rgba(255, 226, 150, " + (0.9 * seamA * Math.min(1, 0.35 + coreA)).toFixed(3) + ")";
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.restore();
              }
            }

            // (B) BACKGROUND LAYER: "Just" -> "One" -> "MORE!" BEHIND THE GLASS!
            // Drawn strictly BEFORE the intact glass bars, BEFORE the ball, and BEFORE the glass shards!
            drawBackgroundWord(ctx, "Just", GLASS_META[0].y + GLASS_META[0].h * 0.5, wordAlpha(t, 0), false, t, T_G1);
            drawBackgroundWord(ctx, "One", GLASS_META[1].y + GLASS_META[1].h * 0.5, wordAlpha(t, 1), false, t, T_G2);
            drawBackgroundWord(ctx, "MORE!", GLASS_META[2].y + GLASS_META[2].h * 0.5, wordAlpha(t, 2), true, t, T_G3);

            // (C) Intact glass bars (drawn IN FRONT OF the background words!)
            for (let g = 0; g < 3; g++) {
              if (t < GLASS_TIMES[g]) {
                const gm = GLASS_META[g];
                ctx.drawImage(IMGS[GLASS_KEYS[g]], gm.x, gm.y, gm.w, gm.h);
              }
            }

            // (D) Intact DTB PACK letters (before T_BOT)
            if (t < T_BOT) {
              for (const lm of LETTERS) {
                ctx.drawImage(IMGS[lm.key], lm.x, lm.y, lm.w, lm.h);
              }
            }

            // (E) Dropping Rainbow-Holo Ball (passes IN FRONT OF the background words & behind hand claws at release!)
            const bs = getBallState(t);
            if (bs.alpha > 0.01) {
              // Rainbow prism motion trail behind ball
              if (bs.trail > 0.05) {
                ctx.save();
                const trLen = 110 * bs.trail;
                const tg = ctx.createLinearGradient(bs.x, bs.y - trLen, bs.x, bs.y + 10);
                tg.addColorStop(0, "rgba(120, 220, 255, 0)");
                tg.addColorStop(0.45, "rgba(165, 130, 255, " + (0.18 * bs.alpha).toFixed(3) + ")");
                tg.addColorStop(0.8, "rgba(125, 245, 230, " + (0.3 * bs.alpha).toFixed(3) + ")");
                tg.addColorStop(1, "rgba(255, 255, 255, 0)");
                ctx.fillStyle = tg;
                ctx.beginPath();
                ctx.ellipse(bs.x, bs.y - trLen * 0.45, META.ball.r * 0.62, trLen * 0.6, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }

              ctx.save();
              ctx.globalAlpha = packFade * bs.alpha;
              ctx.translate(bs.x, bs.y);
              ctx.scale(bs.sx, bs.sy);
              // Subtle spin as it drops
              if (t > T_REL) ctx.rotate((t - T_REL) * 2.2);
              ctx.drawImage(IMGS.BALL, -META.ball.size * 0.5, -META.ball.size * 0.5, META.ball.size, META.ball.size);
              ctx.restore();
            }

            // (F) Articulated skeleton fingers: splay outward as they let the ball go, then stay open.
            drawHand(ctx, t);

            // (G) Shattering glass shards + icy-prism glints (drawn IN FRONT OF the background words!)
            for (let g = 0; g < 3; g++) {
              const dt = t - GLASS_TIMES[g];
              if (dt >= 0 && dt < 1.35) {
                const imgG = IMGS[GLASS_KEYS[g]];
                const fadeS = 1 - smoothstep(0.55, 1.25, dt);
                // Brief horizontal impact crack flash right at the glass bar
                if (dt < 0.14) {
                  const fa = 1 - dt / 0.14;
                  const gm = GLASS_META[g];
                  const fg = ctx.createRadialGradient(
                    META.ball.cx,
                    gm.y + gm.h * 0.5,
                    4,
                    META.ball.cx,
                    gm.y + gm.h * 0.5,
                    150,
                  );
                  fg.addColorStop(0, "rgba(230, 252, 255, " + (fa * 0.75).toFixed(3) + ")");
                  fg.addColorStop(0.5, "rgba(130, 225, 240, " + (fa * 0.3).toFixed(3) + ")");
                  fg.addColorStop(1, "rgba(0,0,0,0)");
                  ctx.fillStyle = fg;
                  ctx.fillRect(gm.x - 40, gm.y - 60, gm.w + 80, gm.h + 120);
                }
                for (const sh of GLASS_SHARDS[g]) {
                  const px = sh.px + sh.vx * dt;
                  const py = sh.py + sh.vy * dt + 0.5 * 820 * dt * dt;
                  const rot = sh.vr * dt;
                  ctx.save();
                  ctx.globalAlpha = packFade * fadeS;
                  ctx.translate(px, py);
                  ctx.rotate(rot);
                  // Clip to jagged shard polygon
                  ctx.beginPath();
                  sh.poly.forEach(([ux, uy], pi) => {
                    const vx = ux * sh.sw,
                      vy = uy * sh.sh;
                    if (pi === 0) ctx.moveTo(vx, vy);
                    else ctx.lineTo(vx, vy);
                  });
                  ctx.closePath();
                  ctx.clip();
                  ctx.drawImage(imgG, sh.sx, sh.sy, sh.sw, sh.sh, -sh.sw * 0.5, -sh.sh * 0.5, sh.sw, sh.sh);
                  // Specular icy/prism glint on shard edge
                  const gl = 0.25 + 0.45 * Math.pow(Math.abs(Math.sin(dt * 12 + sh.glintPhase)), 3);
                  ctx.fillStyle = "hsla(" + sh.hue.toFixed(0) + ", 85%, 88%, " + (gl * 0.55).toFixed(3) + ")";
                  ctx.fill();
                  ctx.strokeStyle = "rgba(220, 250, 255, " + (gl * 0.7).toFixed(3) + ")";
                  ctx.lineWidth = 1.2;
                  ctx.stroke();
                  ctx.restore();
                }
                // Glass sparks
                for (const sp of GLASS_SPARKS[g]) {
                  if (dt > sp.life) continue;
                  const a = (1 - dt / sp.life) * packFade;
                  const sx = sp.x + sp.vx * dt;
                  const sy = sp.y + sp.vy * dt + 0.5 * 620 * dt * dt;
                  ctx.fillStyle = "hsla(" + sp.hue.toFixed(0) + ", 85%, 82%, " + a.toFixed(3) + ")";
                  ctx.beginPath();
                  ctx.arc(sx, sy, sp.r * (1 - (dt / sp.life) * 0.4), 0, Math.PI * 2);
                  ctx.fill();
                }
              }
            }

            // (H) Shattering metallic DTB PACK letters + bottom blowout sparks (after T_BOT)
            if (t >= T_BOT) {
              const dtB = t - T_BOT;
              const fadeL = 1 - smoothstep(0.05, 0.32, dtB);
              if (fadeL > 0.01) {
                for (const lm of LETTERS) {
                  const dt = Math.max(0, dtB - lm.delay);
                  const px = lm.cx + lm.vx * dt;
                  const py = lm.cy + lm.vy * dt + 0.5 * 860 * dt * dt;
                  ctx.save();
                  ctx.globalAlpha = packFade * fadeL;
                  ctx.translate(px, py);
                  ctx.rotate(lm.vr * dt);
                  ctx.drawImage(IMGS[lm.key], -lm.w * 0.5, -lm.h * 0.5, lm.w, lm.h);
                  ctx.restore();
                }
              }
              for (const sp of BOT_SPARKS) {
                if (dtB > sp.life) continue;
                const a = (1 - dtB / sp.life) * packFade;
                const sx = sp.x + sp.vx * dtB;
                const sy = sp.y + sp.vy * dtB + 0.5 * 740 * dtB * dtB;
                ctx.save();
                ctx.globalAlpha = a;
                if (sp.isScrap) {
                  ctx.translate(sx, sy);
                  ctx.rotate(sp.vr * dtB);
                  ctx.beginPath();
                  ctx.moveTo(-sp.w * 0.5, sp.h * 0.35);
                  ctx.lineTo(sp.w * 0.1, -sp.h * 0.5);
                  ctx.lineTo(sp.w * 0.5, sp.h * 0.45);
                  ctx.closePath();
                  const fg2 = ctx.createLinearGradient(-sp.w * 0.5, -sp.h * 0.5, sp.w * 0.5, sp.h * 0.5);
                  fg2.addColorStop(0, "#2c4a55");
                  fg2.addColorStop(0.5, "#9fc3cc");
                  fg2.addColorStop(1, "#16303a");
                  ctx.fillStyle = fg2;
                  ctx.strokeStyle = sp.hue < 100 ? "rgba(255, 222, 140, 0.85)" : "rgba(170, 236, 248, 0.85)";
                  ctx.lineWidth = 1;
                  ctx.fill();
                  ctx.stroke();
                } else {
                  ctx.fillStyle = "hsla(" + sp.hue.toFixed(0) + ", 88%, 78%, 1)";
                  ctx.beginPath();
                  ctx.arc(sx, sy, sp.r * (1 - (dtB / sp.life) * 0.4), 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();
              }
            }
          }
          ctx.restore();
        }

        frameTimes.push(performance.now() - tPerf0);
        if (frameTimes.length > 600) frameTimes.shift();
      }

      let ready = false;
      function loadAll() {
        keys.forEach((k) => {
          const im = new Image();
          im.onload = () => {
            IMGS[k] = im;
            loaded++;
            if (loaded === keys.length) ready = true;
          };
          im.onerror = () => {
            loaded++;
            if (loaded === keys.length) ready = true;
          };
          im.src = ASSETS[k];
        });
      }
      loadAll();
      const OC = document.createElement("canvas");
      OC.width = W;
      OC.height = H;
      const OX = OC.getContext("2d");
      return {
        W,
        H,
        LEAD,
        T_BOT,
        T_FAN_START,
        T_FAN_END,
        DUR,
        PCX,
        PCY,
        PSCALE,
        ready: () => ready,
        canvas: () => OC,
        render(elapsed, idle, ambT) {
          ctx = OX;
          canvas = OC;
          renderAt(idle ? 0 : elapsed, elapsed, !!idle, ambT);
          return OC;
        },
      };
    })();
  })();

(function () {
    const POR = (window.__POR = { log: [] });
    const safe = (f) => {
      try {
        return f();
      } catch (e) {
        POR.log.push(String((e && e.message) || e));
        return undefined;
      }
    };
    const JOM_BLOW = 3.42 - 1.5; /* v2: clip clock starts at ball release */
    const JOM_GONE = 3.42 - 1.5 + 1.2;
    function jomAudio() {
      try {
        if (!_C.ut || !_C.Ot.sound) return;
        if (typeof _C.v122yP === "function") {
          _C.v122yLoad();
          _C.v122yP("whoosh", 0.62, 0.02);
          _C.v122yP("wood", 0.65, 0.32);
          _C.v122yP("tear", 0.72, 0.84);
          _C.v122yP("sink", 0.58, 1.38);
          _C.v122yP("poof", 0.68, 1.94);
          _C.v122yP("flick", 0.52, 2.85);
          _C.v122yP("flick", 0.54, 2.96);
          _C.v122yP("flick", 0.56, 3.07);
        }
      } catch (e) {
        POR.log.push("audio " + e.message);
      }
    }

    // Full-screen environment = generated pack-opening chamber image (576x1024), drawn cover-fit in screen space.
    const POR_ENV_SRC = "./assets/img_237_POR_ENV_SRC.png";
    const POR_ENV = new Image();
    POR_ENV.src = POR_ENV_SRC;
    function envBackdrop() {
      _C.ctx2d.save();
      _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
      const W = _C.ctx2d.canvas.width,
        H = _C.ctx2d.canvas.height;
      _C.ctx2d.fillStyle = "#020406";
      _C.ctx2d.fillRect(0, 0, W, H);
      if (POR_ENV.complete && POR_ENV.naturalWidth) {
        const sc = Math.max(W / POR_ENV.naturalWidth, H / POR_ENV.naturalHeight);
        const dw = POR_ENV.naturalWidth * sc,
          dh = POR_ENV.naturalHeight * sc;
        _C.ctx2d.imageSmoothingEnabled = true;
        _C.ctx2d.imageSmoothingQuality = "high";
        _C.ctx2d.drawImage(POR_ENV, (W - dw) / 2, (H - dh) / 2, dw, dh);
      }
      _C.ctx2d.restore();
    }
    // Stage placement (logical coords): animation scaled to fit between the header and the card area.
    POR.stageRect = function () {
      const e = _C.p4();
      const top = _C.bl(e, [0, 104, 0, 0]).y;
      const tray = _C.bl(e, _C.h4);
      const bottom = tray.y - 4;
      const areaH = bottom - top;
      const sc = Math.min(areaH / 900, (_C.S * 0.92) / 576);
      const dw = 576 * sc,
        dh = 1024 * sc;
      // pack in the 576x1024 scene spans roughly y 116..852; centre that span in the stage area
      const pc = (116 + 852) / 2;
      const dx = _C.S / 2 - dw / 2;
      const dy = (top + bottom) / 2 - pc * sc;
      return { dx, dy, dw, dh, sc, top, bottom };
    };
    POR.stage = function (t, n) {
      envBackdrop();
      if (!t || typeof V126JOM === "undefined" || !V126JOM.ready()) return;
      const clip = t.phase === "clip" && t.v126T0 != null;
      const el = clip ? (n - t.v126T0) / 1000 : 0;
      const idle = !clip;
      let slide = 0,
        alpha = 1;
      const R = POR.stageRect();
      if (idle && t.inAt && n - t.inAt < 420) {
        const u = Math.min(1, (n - t.inAt) / 420);
        const ee = 1 - Math.pow(1 - u, 3);
        slide = -(1 - ee) * (R.dh * 0.35);
        alpha = Math.min(1, u * 1.6);
      }
      if (clip && t.dropDone && el > JOM_GONE) {
        alpha = Math.max(0, 1 - (el - JOM_GONE) / 0.35);
        if (alpha <= 0) return;
      }
      const oc = V126JOM.render(el, idle, n / 1000);
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = alpha;
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      _C.ctx2d.drawImage(oc, R.dx, R.dy + slide, R.dw, R.dh);
      _C.ctx2d.restore();
      POR.last = { clip, el: +el.toFixed(2), idle, dx: +R.dx.toFixed(1), dy: +R.dy.toFixed(1), dw: +R.dw.toFixed(1) };
    };

    // ---------- timing hook: drive the clip phase from the clock (old video not shown) ----------
    const _QM = _C.QM;
    _C.QM = function () {
      const t = _C.Vl;
      const now = performance.now();
      if (t && t.phase !== "clip") t.v126Active = false;
      if (t && t.phase === "clip") {
        if (!t.v126Active) {
          t.v126Active = true;
          t.v126Dropped = false;
          t.v126T0 = t.t;
          jomAudio();
        }
        t.clip = false;
        try {
          if (_C.yo && !_C.yo.paused) _C.yo.pause();
        } catch (_) {}
        t.sndDrop = true;
        t.sndEnd = true;
        const el = (now - t.v126T0) / 1000;
        const rate = t.rate || 1.953125;
        if (el < JOM_BLOW + 0.05) {
          t.t = now - ((2.2 - 1.625) / rate) * 1000;
        } else if (!t.v126Dropped) {
          t.v126Dropped = true;
          t.t = now - ((3.85 - 1.625) / rate) * 1000;
        }
        if (t.v126Dropped && !t.dropDone) {
          t.t = Math.max(t.t, now - ((4.6 - 1.625) / rate) * 1000);
        }
      }
      return _QM.apply(this, arguments);
    };

    // ---------- floating cards (no tray box) ----------
    POR.card = function (x, y, w, h, o, flip, glow) {
      const fw = Math.max(0.06, Math.abs(flip));
      _C.ctx2d.save();
      // soft grounded drop shadow
      _C.ctx2d.save();
      _C.ctx2d.translate(x + w * 0.04, y + h / 2 + h * 0.035);
      _C.ctx2d.scale(1, 0.16);
      let sg = _C.ctx2d.createRadialGradient(0, 0, w * 0.1, 0, 0, w * 0.72);
      sg.addColorStop(0, "rgba(0,0,0,0.55)");
      sg.addColorStop(0.6, "rgba(0,0,0,0.28)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      _C.ctx2d.fillStyle = sg;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(0, 0, w * 0.72, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      // subtle rarity / holo aura
      if (glow && flip > 0) {
        const col = o.r === 3 ? "255,205,90" : o.holo ? "255,230,150" : "170,130,255";
        _C.ctx2d.save();
        _C.ctx2d.globalCompositeOperation = "lighter";
        let ag = _C.ctx2d.createRadialGradient(x, y, w * 0.35, x, y, w * 1.05);
        ag.addColorStop(0, "rgba(" + col + ",0.26)");
        ag.addColorStop(0.55, "rgba(" + col + ",0.10)");
        ag.addColorStop(1, "rgba(" + col + ",0)");
        _C.ctx2d.fillStyle = ag;
        _C.ctx2d.beginPath();
        _C.ctx2d.arc(x, y, w * 1.05, 0, Math.PI * 2);
        _C.ctx2d.fill();
        _C.ctx2d.restore();
      }
      _C.ctx2d.translate(x, y);
      _C.ctx2d.scale(fw, 1);
      if (flip < 0) _C.xk(w, h, null);
      else {
        _C.A2(-w / 2, -h / 2, w, h, o.id, o.holo);
      }
      _C.ctx2d.restore();
    };

    // ---------- v2 generated button plates ----------
    const POR_BTN = {};
    for (const [k, src] of [
      ["open", "./assets/img_238.png"],
      ["idle", "./assets/img_239.png"],
      ["active", "./assets/img_240.png"],
      ["pill", "./assets/img_241.png"],
    ]) {
      const im = new Image();
      im.src = src;
      POR_BTN[k] = im;
    }
    function btnReady(im) {
      return im && im.complete && im.naturalWidth > 0;
    }
    // 9-slice draw so beveled rims keep their thickness when a plate is stretched to a hitbox.
    function draw9(im, x, y, w, h, sl, sr, st, sb, alpha) {
      if (!btnReady(im)) return false;
      const iw = im.naturalWidth,
        ih = im.naturalHeight;
      const kx = Math.min(1, w / (sl + sr + 1)),
        ky = Math.min(1, h / (st + sb + 1));
      const dl = sl * kx,
        dr = sr * kx,
        dt = st * ky,
        db = sb * ky;
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha *= alpha == null ? 1 : alpha;
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      const xs = [0, sl, iw - sr, iw],
        xd = [x, x + dl, x + w - dr, x + w];
      const ys = [0, st, ih - sb, ih],
        yd = [y, y + dt, y + h - db, y + h];
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const sw = xs[c + 1] - xs[c],
            sh = ys[r + 1] - ys[r],
            dw = xd[c + 1] - xd[c],
            dh = yd[r + 1] - yd[r];
          if (sw > 0 && sh > 0 && dw > 0 && dh > 0) _C.ctx2d.drawImage(im, xs[c], ys[r], sw, sh, xd[c], yd[r], dw, dh);
        }
      _C.ctx2d.restore();
      return true;
    }
    function drawAspect(im, x, y, w, h, alpha) {
      if (!btnReady(im)) return false;
      const ar = im.naturalWidth / im.naturalHeight;
      let dw = w,
        dh = w / ar;
      if (dh > h * 1.18) {
        dh = h * 1.18;
        dw = dh * ar;
      }
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha *= alpha == null ? 1 : alpha;
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      _C.ctx2d.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      _C.ctx2d.restore();
      return true;
    }
    function drawFit(im, x, y, w, h, alpha) {
      if (!btnReady(im)) return false;
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha *= alpha == null ? 1 : alpha;
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      _C.ctx2d.drawImage(im, x, y, w, h);
      _C.ctx2d.restore();
      return true;
    }
    // ---------- UI drawn on top ----------
    function rr(x, y, w, h, r) {
      _C.ctx2d.beginPath();
      if (_C.ctx2d.roundRect) _C.ctx2d.roundRect(x, y, w, h, r);
      else _C.ctx2d.rect(x, y, w, h);
    }
    function glassPanel(x, y, w, h, r, edge, fillTop, fillBot) {
      _C.ctx2d.save();
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.45)";
      rr(x + 1, y + 2, w, h, r);
      _C.ctx2d.fill();
      const g = _C.ctx2d.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, fillTop);
      g.addColorStop(1, fillBot);
      _C.ctx2d.fillStyle = g;
      rr(x, y, w, h, r);
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = edge;
      _C.ctx2d.lineWidth = 1;
      rr(x + 0.5, y + 0.5, w - 1, h - 1, r);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
    }
    POR.ui = function (t) {
      const e = _C.p4();
      const ps = _C.uiHitboxes.ps || {};
      const sn = (v) => Math.round(v * 2) / 2;
      // header: PACK OPENING centred, with a soft halo
      const ty = sn(_C.bl(e, [0, 50, 0, 0]).y - 5.5);
      _C.ctx2d.save();
      const gr = _C.ctx2d.createRadialGradient(_C.S / 2, ty + 8, 4, _C.S / 2, ty + 8, 90);
      gr.addColorStop(0, "rgba(0,0,0,0.45)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      _C.ctx2d.fillStyle = gr;
      _C.ctx2d.fillRect(_C.S / 2 - 100, ty - 16, 200, 48);
      _C.ctx2d.restore();
      _C.drawPixelText("PACK OPENING", _C.S / 2 + 1, ty + 1, 2, "rgba(0,0,0,0.75)", 1);
      _C.drawPixelText("PACK OPENING", _C.S / 2, ty, 2, _C.tt, 1);
      // back button (top-left), same hitbox GM
      const b = _C.bl(e, _C.GM),
        x = sn(b.x + 2),
        y = sn(b.y + 2),
        bw = sn(b.w - 4),
        bh = sn(b.h - 4),
        cx = sn(x + bw / 2),
        cy = sn(y + bh / 2);
      if (!drawFit(POR_BTN.idle, x, y, bw, bh))
        glassPanel(x, y, bw, bh, 5, "rgba(150,215,228,0.75)", "rgba(16,34,42,0.82)", "rgba(6,14,18,0.88)");
      _C.ctx2d.save();
      _C.ctx2d.fillStyle = _C.tt;
      _C.ctx2d.fillRect(cx - 6, cy - 1, 13, 2);
      for (let k = 1; k <= 5; k++) {
        _C.ctx2d.fillRect(cx - 6 + k, cy - 1 - k, 2, 2);
        _C.ctx2d.fillRect(cx - 6 + k, cy - 1 + k, 2, 2);
      }
      _C.ctx2d.restore();
      // HOLO selector (test mode only): its own row, centred under the title
      if (t.devTest) {
        const hw = 104,
          hh = 16,
          hx = _C.S / 2 - hw / 2,
          hy = ty + 19;
        if (!draw9(POR_BTN.pill, hx, hy, hw, hh, 98, 98, 40, 40))
          glassPanel(hx, hy, hw, hh, hh / 2, "rgba(255,220,120,0.8)", "rgba(20,30,34,0.9)", "rgba(8,14,18,0.92)");
        const htxt = "HOLO: " + _C.V122HM[_C.v122hm],
          hsz = _C.Tn(htxt, hw - 10, 1.0, "S");
        _C.drawPixelText(htxt, _C.S / 2, hy + (hh - 7 * hsz) / 2, hsz, "rgb(255,230,140)", 1, "S");
        ps.holo = { x: hx, y: hy, w: hw, h: hh };
      }
      // packs count
      const cnt = ps.count;
      if (cnt) {
        const h = t.devTest ? "TEST MODE  \u00b7  PACKS: \u221e" : "PACKS: " + _C._e;
        const cy0 = cnt.y + (cnt.h - 7 * 1.1) / 2 - 0.75 + 3;
        /* v2 spacing */ /* typography polish: bold T face, slightly larger, subtle drop shadow */ _C.drawPixelText(
          h,
          _C.S / 2 + 1,
          cy0 + 1.5,
          1.5,
          "rgba(0,0,0,0.85)",
          0.9,
          "T",
        );
        _C.drawPixelText(h, _C.S / 2, cy0, 1.5, "rgb(196,228,236)", 1, "T");
      }
      // 1-10 selector: obsidian glass tiles with icy edge
      for (const nb of ps.nums || []) {
        const q = nb.sel,
          z = nb.on;
        if (q) {
          if (!drawFit(POR_BTN.active, nb.x, nb.y, nb.w, nb.h))
            glassPanel(
              nb.x,
              nb.y,
              nb.w,
              nb.h,
              3,
              "rgba(225,250,255,0.95)",
              "rgba(168,232,244,0.98)",
              "rgba(96,186,206,0.98)",
            );
        } else if (z) {
          if (!drawFit(POR_BTN.idle, nb.x, nb.y, nb.w, nb.h))
            glassPanel(nb.x, nb.y, nb.w, nb.h, 3, "rgba(120,190,205,0.6)", "rgba(18,38,46,0.92)", "rgba(7,16,21,0.94)");
        } else {
          if (!drawFit(POR_BTN.idle, nb.x, nb.y, nb.w, nb.h, 0.45))
            glassPanel(
              nb.x,
              nb.y,
              nb.w,
              nb.h,
              3,
              "rgba(110,120,126,0.35)",
              "rgba(26,30,34,0.7)",
              "rgba(12,14,17,0.75)",
            );
        }
        const it = _C.Tn(String(nb.n), nb.w - 4, 1.2, "S");
        _C.drawPixelText(
          String(nb.n),
          nb.x + nb.w / 2,
          nb.y + (nb.h - 7 * it) / 2,
          it,
          q ? "rgb(236,250,255)" : z ? "rgb(214,240,246)" : "rgba(140,150,155,0.8)",
          1,
          "S",
        );
      }
      // OPEN plaque
      const v = ps.open;
      if (v) {
        const on = v.on;
        if (!drawAspect(POR_BTN.open, v.x, v.y, v.w, v.h, on ? 1 : 0.55))
          glassPanel(
            v.x,
            v.y,
            v.w,
            v.h,
            7,
            on ? "rgba(170,225,236,0.9)" : "rgba(110,130,138,0.45)",
            on ? "rgba(22,48,58,0.96)" : "rgba(16,24,28,0.9)",
            on ? "rgba(6,16,21,0.97)" : "rgba(6,10,12,0.92)",
          );
        const os = 2.2;
        _C.drawPixelText("OPEN", v.x + v.w / 2 + 1, v.y + (v.h - 7 * os) / 2 + 1, os, "rgba(0,0,0,0.7)", 1);
        _C.drawPixelText("OPEN", v.x + v.w / 2, v.y + (v.h - 7 * os) / 2, os, on ? "rgb(255,232,176)" : "rgba(150,150,150,0.8)", 1);
      }
    };

    // ---------- wrap QM's drawing by replacing pieces (done in apply script); post-pass for UI ----------
    const _QM2 = _C.QM;
    _C.QM = function () {
      const r = _QM2.apply(this, arguments);
      if (_C.currentScreen === "packSec" && _C.Vl && _C.uiHitboxes.ps) safe(() => POR.ui(_C.Vl));
      return r;
    };
  })();
})();
