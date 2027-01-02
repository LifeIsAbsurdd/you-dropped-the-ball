/* ==== kitty-species.js — kitten config for the generic creature brain ====
 * Needs: energy, boredom, affection (0..1). Higher affection means the kitten wants attention.
 * Behaviors map to the kitten test page poses and animations.
 */
(function (root) {
  "use strict";

  function curve(x, a, b) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  const KITTY_SPECIES = {
    id: "kitty",
    label: "Floating Kitten",
    tickHz: 4,
    noiseAmp: 0.05,
    initialBehavior: "stand",
    defaultSeed: 19019,
    needs: {
      energy:    { initial: 0.82, min: 0, max: 1, ratePerSec: -0.010 },
      boredom:   { initial: 0.28, min: 0, max: 1, ratePerSec: 0.014 },
      affection: { initial: 0.22, min: 0, max: 1, ratePerSec: 0.011 }
    },
    moods: {
      content:  { base: 0.40, needWeights: { energy: 0.25, boredom: -0.35, affection: -0.30 } },
      sleepy:   { base: 0.00, needWeights: { energy: -1.10 } },
      bored:    { base: 0.00, needWeights: { boredom: 1.05, energy: 0.10 } },
      lonely:   { base: 0.00, needWeights: { affection: 1.05 } },
      playful:  { base: 0.05, needWeights: { energy: 0.45, boredom: 0.35, affection: -0.15 } }
    },
    behaviors: [
      {
        id: "stand", label: "Stand idle", kind: "pose", pose: "stand",
        baseWeight: 0.42, minDurationSec: 4, maxDurationSec: 8,
        hysteresisBonus: 0.30, repeatPenalty: 0.12,
        needWeights: { energy: 0.15, boredom: -0.10 },
        activeNeedRates: { energy: -0.002, boredom: 0.004 }
      },
      {
        id: "sit", label: "Sit facing camera", kind: "pose", pose: "sit",
        baseWeight: 0.18, minDurationSec: 5, maxDurationSec: 9,
        needWeights: { affection: 0.55, energy: 0.05 },
        activeNeedRates: { affection: -0.020, boredom: -0.004 },
        contextBonus: function (ctx, api) {
          return curve(api.getNeeds().affection, 0.45, 0.85) * 0.55;
        }
      },
      {
        id: "loaf", label: "Loaf", kind: "pose", pose: "loaf",
        baseWeight: 0.08, minDurationSec: 6, maxDurationSec: 11,
        needWeights: { energy: -0.15 },
        activeNeedRates: { energy: 0.028, boredom: -0.002 },
        contextBonus: function (ctx, api) {
          const e = api.getNeeds().energy;
          return curve(0.55 - e, 0.0, 0.35) * 0.85;
        }
      },
      {
        id: "donut", label: "Donut nap", kind: "pose", pose: "donut",
        baseWeight: 0.04, minDurationSec: 8, maxDurationSec: 14,
        needWeights: { energy: -0.25 },
        activeNeedRates: { energy: 0.045, boredom: -0.003 },
        contextBonus: function (ctx, api) {
          const e = api.getNeeds().energy;
          return curve(0.38 - e, 0.0, 0.28) * 1.15;
        }
      },
      {
        id: "lie", label: "Lie", kind: "pose", pose: "lie",
        baseWeight: 0.22, minDurationSec: 6, maxDurationSec: 10,
        needWeights: { energy: -0.05 },
        activeNeedRates: { energy: 0.018 },
        contextBonus: function (ctx, api) {
          const e = api.getNeeds().energy;
          const mid = curve(e, 0.28, 0.46) * (1 - curve(e, 0.58, 0.78));
          return mid * 0.85;
        }
      },
      {
        id: "walk", label: "Walk", kind: "anim", anim: "walk", pose: "stand",
        baseWeight: 0.06, minDurationSec: 4, maxDurationSec: 7,
        needWeights: { boredom: 0.35, energy: 0.25 },
        activeNeedRates: { boredom: -0.045, energy: -0.012 },
        contextBonus: function (ctx, api) {
          const n = api.getNeeds();
          return curve(n.boredom, 0.45, 0.80) * 0.70 + (n.energy < 0.28 ? -0.6 : 0);
        }
      },
      {
        id: "yawn", label: "Yawn", kind: "reaction", anim: "yawn", pose: "stand", reaction: true,
        baseWeight: 0.02, minDurationSec: 3.2, maxDurationSec: 3.6,
        needWeights: { energy: -0.20 },
        activeNeedRates: { energy: -0.004 },
        contextBonus: function (ctx, api) {
          const e = api.getNeeds().energy;
          // Low energy yawns before the deeper loaf or donut nap.
          return curve(0.62 - e, 0.02, 0.28) * 0.95 * (e > 0.22 ? 1 : 0.25);
        }
      },
      {
        id: "blep", label: "Blep", kind: "reaction", anim: "blep", pose: "stand", reaction: true,
        baseWeight: 0.02, minDurationSec: 3.2, maxDurationSec: 3.4,
        needWeights: { affection: 0.25 },
        activeNeedRates: { affection: -0.035, boredom: -0.02 },
        contextBonus: function (ctx, api) {
          const n = api.getNeeds();
          return curve(n.affection, 0.35, 0.75) * 0.62 + (n.energy > 0.45 && n.boredom < 0.55 ? 0.18 : 0);
        }
      },
      {
        id: "talk", label: "Talk", kind: "reaction", anim: "talk", pose: "stand", reaction: true,
        baseWeight: 0.02, minDurationSec: 3.0, maxDurationSec: 4.2,
        needWeights: { boredom: 0.30 },
        activeNeedRates: { boredom: -0.050, affection: -0.010 },
        contextBonus: function (ctx, api) {
          return curve(api.getNeeds().boredom, 0.48, 0.82) * 0.75;
        }
      },
      {
        id: "happy", label: "Happy", kind: "reaction", anim: "happy", pose: "stand", reaction: true,
        baseWeight: 0.02, minDurationSec: 3.2, maxDurationSec: 3.6,
        needWeights: { affection: 0.30, energy: 0.10 },
        activeNeedRates: { affection: -0.040, boredom: -0.015 },
        contextBonus: function (ctx, api) {
          return curve(api.getNeeds().affection, 0.48, 0.82) * 0.80;
        }
      },
      {
        id: "life", label: "Life moments", kind: "life", pose: "stand",
        baseWeight: 0.72, minDurationSec: 5, maxDurationSec: 9,
        needWeights: { boredom: -0.05, energy: 0.12 },
        activeNeedRates: { boredom: -0.012 }
      },
      {
        id: "pounce", label: "Pounce at nothing", kind: "anim", anim: "pounce", pose: "stand",
        baseWeight: .05, minDurationSec: 4.2, maxDurationSec: 4.6,
        needWeights: { boredom: .35 },
        activeNeedRates: { boredom: -.065, energy: -.018 },
        contextBonus: function(ctx,api) {
          const n=api.getNeeds();
          return curve(n.boredom,.35,.75)*.85+(n.energy<.25?-.6:0);
        }
      },
      {
        id: "startle", label: "Startle", kind: "reaction", anim: "startle", pose: "stand", reaction: true,
        baseWeight: -10, minDurationSec: 2.8, maxDurationSec: 2.8,
        activeNeedRates: { boredom: -.015 }
      },
      {
        id: "slowblink", label: "Slow blink at you", kind: "anim", anim: "slowblink", pose: "stand",
        baseWeight: .02, minDurationSec: 3.0, maxDurationSec: 3.2,
        needWeights: { affection: .30, energy: .10 },
        activeNeedRates: { affection: -.070 },
        contextBonus: function(ctx,api) {
          return curve(api.getNeeds().affection,.48,.82)*.62;
        }
      },
      {
        id: "zoomies", label: "Zoomies", kind: "anim", anim: "zoomies", pose: "stand",
        baseWeight: .35, minDurationSec: 3.2, maxDurationSec: 5.0,
        activeNeedRates: { boredom: -.10, energy: -.065 },
        contextBonus: function(ctx,api) {
          const n=api.getNeeds();
          return curve(n.energy,.50,.75)*curve(n.boredom,.32,.65)*.85;
        }
      },
      {
        id: "bellynap", label: "Belly-breathing nap", kind: "anim", anim: "bellynap", pose: "lie",
        baseWeight: .04, minDurationSec: 8, maxDurationSec: 14,
        needWeights: { energy: -.25 },
        activeNeedRates: { energy: .045, boredom: -.003 },
        contextBonus: function(ctx,api) {
          const e=api.getNeeds().energy;
          return curve(.38-e,.0,.28)*1.15;
        }
      },
      {
        id: "stretch", label: "Stretch", kind: "anim", anim: "stretch", pose: "stand",
        baseWeight: -.05, minDurationSec: 2.6, maxDurationSec: 2.8,
        activeNeedRates: { energy: .030, boredom: -.010 },
        contextBonus: function(ctx,api) {
          const g=(ctx&&ctx.gate)||KITTY_SPECIES.gate;
          return g.woke ? .95 : -.4;
        }
      },
      {
        id: "groom", label: "Grooming", kind: "anim", anim: "groom", pose: "sit",
        baseWeight: .02, minDurationSec: 5.9, maxDurationSec: 6.1,
        needWeights: { boredom: .20 },
        activeNeedRates: { boredom: -.040, affection: -.010 },
        contextBonus: function(ctx,api) {
          const g=(ctx&&ctx.gate)||KITTY_SPECIES.gate;
          const n=api.getNeeds();
          let b=curve(n.boredom,.35,.75)*.45;
          if(g.prevAction==="startle") b+=.55;
          return b;
        }
      },
      {
        id: "knead", label: "Kneading", kind: "anim", anim: "knead", pose: "sit",
        baseWeight: .02, minDurationSec: 4.8, maxDurationSec: 5.0,
        needWeights: { affection: .30, energy: -.05 },
        activeNeedRates: { affection: -.030, boredom: -.020 },
        contextBonus: function(ctx,api) {
          return curve(api.getNeeds().affection,.40,.80)*.55;
        }
      },
      {
        id: "tailchase", label: "Tail chase", kind: "anim", anim: "tailchase", pose: "stand",
        baseWeight: .03, minDurationSec: 8.4, maxDurationSec: 8.6,
        needWeights: { boredom: .35 },
        activeNeedRates: { boredom: -.060, energy: -.015 },
        contextBonus: function(ctx,api) {
          const n=api.getNeeds();
          return curve(n.boredom,.35,.75)*.70+(n.energy<.25?-.5:0);
        }
      },
      {
        id: "sprawl", label: "Belly-up sprawl", kind: "anim", anim: "sprawl", pose: "lie",
        baseWeight: .04, minDurationSec: 8.3, maxDurationSec: 8.6,
        needWeights: { energy: -.45, boredom: -.10 },
        activeNeedRates: { energy: .055, boredom: -.005 },
        contextBonus: function(ctx,api) {
          const n=api.getNeeds();
          return curve(.65-n.energy,.10,.55)*.65;
        }
      },
      {
        id: "faceplant", label: "Face-plant nap", kind: "anim", anim: "faceplant", pose: "sit",
        baseWeight: .04, minDurationSec: 9.0, maxDurationSec: 9.3,
        needWeights: { energy: -.50, boredom: -.05 },
        activeNeedRates: { energy: .058, boredom: -.004 },
        contextBonus: function(ctx,api) {
          const n=api.getNeeds();
          return curve(.60-n.energy,.10,.55)*.70;
        }
      },
      {
        id: "stare", label: "Stare at nothing", kind: "anim", anim: "stare", pose: "stand",
        baseWeight: .02, minDurationSec: 3.6, maxDurationSec: 4.8,
        needWeights: { boredom: .10 },
        contextBonus: function(ctx,api) {
          // Low-weight quirk. Dusk/night lift comes from KITTY_RHYTHM.biasFor.
          return -0.85;
        }
      },
      {
        id: "headwhip", label: "Head whip", kind: "anim", anim: "headwhip", pose: "stand",
        baseWeight: .02, minDurationSec: 1.6, maxDurationSec: 3.2,
        needWeights: {},
        contextBonus: function(ctx,api) {
          // Low-weight quirk; more likely when energy is high.
          const e = root.KITTY_MOOD ? root.KITTY_MOOD.getState().energy : 0.65;
          return -0.55 + 2.2 * Math.max(0, e - 0.45);
        }
      },
    ]
  };

  KITTY_SPECIES.gate = { sim: 0, cool: {}, lastReaction: null, recent: [] };
  KITTY_SPECIES.behaviors.forEach(function (b) {
    b.cooldownSec = b.reaction ? 8 : 4;
    const prevBonus = b.contextBonus;
    b.contextBonus = function (ctx, api) {
      const g = (ctx && ctx.gate) || KITTY_SPECIES.gate;
      if(b.id==="stretch" && !g.woke) return false;
      let bonus = prevBonus ? prevBonus(ctx, api) : 0;
      if (root.KITTY_MOOD) bonus += root.KITTY_MOOD.biasFor(b.id);
      if (root.KITTY_RHYTHM) bonus += root.KITTY_RHYTHM.biasFor(b.id);
      if (root.KITTY_STAMINA) bonus += root.KITTY_STAMINA.biasFor(b.id);
      const n = api.getNeeds();
      // Idle fillers rise when no need is pressing.
      if (b.id === "life" || b.id === "stand") {
        const pressure = Math.max(curve(0.65 - n.energy, 0.15, 0.45), curve(n.boredom, 0.55, 0.95), curve(n.affection, 0.60, 1));
        bonus += (b.id === "life" ? 0.20 : 0.12) * (1 - pressure);
      }
      const recent = g.recent || [];
      let count = 0, age = recent.length;
      for (let i = 0; i < recent.length; i++) {
        if (recent[i] === b.id) { count++; if (age === recent.length) age = i; }
      }
      if (count) bonus -= 0.12 + 0.16 * count;
      else bonus += 0.12;
      if (b.id === "life" && age >= 6) bonus += 0.16;
      const counts=g.counts||{}, total=g.total||0;
      // Keep the 15 utility choices varied; startle is reserved for noise events.
      if(total>=8 && b.id!=="startle") {
        const c=counts[b.id]||0;
        bonus += .10*(Math.min(1,total/15)) ;
        bonus -= .055*Math.max(0,c-total/15);
        if(c===0) bonus += .24;
        if(c/total>.11 && c>=3) bonus -= .45;
      }
      return bonus;
    };
    b.cooldownSec=b.id==="zoomies"?120:(b.id==="sprawl"||b.id==="faceplant"?24:(b.id==="stare"||b.id==="headwhip"?55:(b.reaction||b.id==="slowblink"?8:4)));
    b.canRun = function (ctx, api) {
      if(b.id==="startle") return false;
      const g = (ctx && ctx.gate) || KITTY_SPECIES.gate;
      if ((g.cool[b.id] || 0) > g.sim) return false;
      if (b.reaction && g.lastReaction === b.id) return false;
      const recent = g.recent || [];
      let count = 0;
      for (let i = 0; i < recent.length; i++) if (recent[i] === b.id) count++;
      if (count >= 3) return false;
      if (b.id === "stare" || b.id === "headwhip") {
        const tot = g.total || 0, cc = (g.counts && g.counts[b.id]) || 0;
        if (tot >= 12 && (cc + 1) / (tot + 1) > 0.035) return false;
      }
      if(b.id==="zoomies" && api && api.getNeeds) {
        const n=api.getNeeds();
        if(n.energy<.55 || n.boredom<.35) return false;
      }
      const total=g.total||0, c=(g.counts&&g.counts[b.id])||0;
      if(total>=20 && (c+1)/(total+1)>.15) return false;
      return true;
    };
  });

  if (root.YDTB_CREATURE_BRAIN && typeof root.YDTB_CREATURE_BRAIN.registerSpecies === "function") {
    root.YDTB_CREATURE_BRAIN.registerSpecies(KITTY_SPECIES);
  }
  root.YDTB_KITTY_SPECIES = KITTY_SPECIES;
})(typeof window !== "undefined" ? window : globalThis);
