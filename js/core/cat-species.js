// cp94: Cat species configuration (need rates, behavior weights, trait weights, existing sound table)
(function (root) {
  "use strict";

  const CAT_SPECIES = {
    id: "cat",
    label: "House Cat",
    tickHz: 4.5,
    noiseAmp: 0.14,
    initialBehavior: "sit",
    defaultSeed: 42094,

    defaultTraits: {
      lazy: 0.55,
      curious: 0.65,
      playful: 0.50,
      clingy: 0.45,
      skittish: 0.30,
    },

    defaultGenome: {
      color: ["orange_tabby", "orange_tabby"],
      pattern: ["mackerel", "mackerel"],
      size: ["medium", "medium"],
      lifespanMod: [1.0, 1.0],
      mutationFlags: [],
    },

    // Short-term needs (0..1) driven by data, not hardcoded into the brain
    needs: {
      sleepiness:  { initial: 0.22, min: 0, max: 1, ratePerSec: 0.008 },
      energy:      { initial: 0.78, min: 0, max: 1, ratePerSec: 0.004 },
      curiosity:   { initial: 0.55, min: 0, max: 1, ratePerSec: 0.016 },
      playfulness: { initial: 0.42, min: 0, max: 1, ratePerSec: 0.010 },
      attention:   { initial: 0.36, min: 0, max: 1, ratePerSec: 0.009 },
      irritation:  { initial: 0.00, min: 0, max: 1, ratePerSec: -0.025 },
    },

    // Derived mood labels for the thoughts panel
    moods: {
      content: { base: 0.32, needWeights: { energy: 0.25, sleepiness: -0.20, irritation: -0.80 } },
      sleepy:  { base: 0.00, needWeights: { sleepiness: 1.05, energy: -0.35 } },
      curious: { base: 0.05, needWeights: { curiosity: 0.95, sleepiness: -0.25, irritation: -0.30 } },
      playful: { base: 0.00, needWeights: { playfulness: 0.95, energy: 0.30, sleepiness: -0.35, irritation: -0.45 } },
      needy:   { base: 0.00, needWeights: { attention: 0.95, irritation: -0.40 } },
      annoyed: { base: -0.05, needWeights: { irritation: 1.35 } },
    },

    // Existing cat sound table (maps existing real recorded sound IDs; no new sounds)
    sounds: {
      grab:      { cue: "tap",   ids: ["meowLong", "meowMew"] },
      idle:      { cue: "idle",  ids: ["meowWander1", "meowWander2"] },
      throwSoft: { cue: "throw", intensity: 0.30, ids: ["meowThrowSoft"] },
      throwHard: { cue: "throw", intensity: 0.85, ids: ["meowThrowHard"] },
      purr:      { src: "./assets/snd_029_DEFAULT_CAT_PURR_SRC.mp3" },
    },

    // Short-term event impulses
    events: {
      pet:   { attention: -0.18, irritation: -0.18, playfulness: 0.04, sleepiness: 0.03 },
      grab:  { irritation: 0.14, sleepiness: -0.12, attention: -0.05 },
      release: { irritation: 0.06 },
      breakFree: { irritation: 0.22, sleepiness: -0.10 },
      throw: { irritation: 0.28, energy: -0.06, sleepiness: -0.20 },
      land:  { curiosity: 0.04 },
      hardLanding: { irritation: 0.16, energy: -0.04 },
      wake:  { irritation: 0.10, sleepiness: -0.08 },
    },

    // Behaviors mapped directly to the cat's existing physical actions in cat-physics.js
    behaviors: [
      {
        id: "sit",
        label: "Sit & Watch",
        baseWeight: 0.26,
        minDurationSec: 2.2,
        maxDurationSec: 4.8,
        hysteresisBonus: 0.35,
        repeatPenalty: 0.24,
        needWeights: { attention: 0.42, energy: -0.10, sleepiness: 0.18, irritation: 0.25 },
        traitWeights: { clingy: 0.22, lazy: 0.16 },
        activeNeedRates: { energy: 0.015, curiosity: 0.018 },
        canRun: function () { return true; },
      },
      {
        id: "sleep",
        label: "Nap",
        baseWeight: 0.04,
        minDurationSec: 6.0,
        maxDurationSec: 11.5,
        hysteresisBonus: 0.55,
        repeatPenalty: 0.30,
        needWeights: { sleepiness: 1.05, energy: -0.45, curiosity: -0.20, irritation: -0.25 },
        traitWeights: { lazy: 0.28 },
        activeNeedRates: { sleepiness: -0.065, energy: 0.048, curiosity: -0.008 },
        contextBonus: function (ctx) { return (ctx.onCrt || ctx.onDesk) ? 0.16 : 0; },
        canRun: function (ctx) { return !ctx.isMoving; },
      },
      {
        id: "wander",
        label: "Wander Room",
        baseWeight: 0.24,
        minDurationSec: 2.4,
        maxDurationSec: 5.0,
        hysteresisBonus: 0.30,
        repeatPenalty: 0.12,
        needWeights: { curiosity: 0.72, energy: 0.32, playfulness: 0.28, sleepiness: -0.40 },
        traitWeights: { curious: 0.25, playful: 0.18 },
        activeNeedRates: { curiosity: -0.042, energy: -0.016, playfulness: -0.014 },
        canRun: function (ctx) { return !ctx.onStool && !ctx.onDesk && !ctx.onCrt; },
      },
      {
        id: "gotoStool",
        label: "Perch on Window Stool",
        baseWeight: 0.16,
        minDurationSec: 3.5,
        maxDurationSec: 6.8,
        hysteresisBonus: 0.35,
        repeatPenalty: 0.28,
        needWeights: { curiosity: 0.65, playfulness: 0.42, energy: 0.25, sleepiness: -0.25 },
        traitWeights: { curious: 0.28, playful: 0.20 },
        activeNeedRates: { curiosity: -0.038, playfulness: -0.025, energy: -0.012 },
        canRun: function (ctx) { return !ctx.onStool && !ctx.onDesk && !ctx.onCrt; },
      },
      {
        id: "gotoDesk",
        label: "Hop onto Desk",
        baseWeight: 0.12,
        minDurationSec: 3.2,
        maxDurationSec: 6.2,
        hysteresisBonus: 0.35,
        repeatPenalty: 0.28,
        needWeights: { curiosity: 0.55, attention: 0.38, energy: 0.22, sleepiness: -0.20 },
        traitWeights: { curious: 0.22, clingy: 0.22 },
        activeNeedRates: { curiosity: -0.035, attention: -0.018, energy: -0.010 },
        canRun: function (ctx) { return !ctx.onStool && !ctx.onDesk && !ctx.onCrt; },
      },
      {
        id: "gotoCrt",
        label: "Warm CRT Perch",
        baseWeight: 0.14,
        minDurationSec: 3.8,
        maxDurationSec: 7.5,
        hysteresisBonus: 0.40,
        repeatPenalty: 0.28,
        needWeights: { sleepiness: 0.48, curiosity: 0.45, playfulness: 0.20, energy: 0.10 },
        traitWeights: { lazy: 0.20, curious: 0.20 },
        activeNeedRates: { curiosity: -0.030, sleepiness: 0.010 },
        contextBonus: function (ctx) { return ctx.onDesk ? 0.22 : 0; },
        canRun: function (ctx) { return !ctx.onStool && !ctx.onCrt; },
      },
      {
        id: "hopDownDesk",
        label: "Hop to Desk",
        baseWeight: 0.22,
        minDurationSec: 2.2,
        maxDurationSec: 4.5,
        hysteresisBonus: 0.30,
        repeatPenalty: 0.30,
        needWeights: { curiosity: 0.45, energy: 0.25, sleepiness: -0.15 },
        traitWeights: { curious: 0.16 },
        activeNeedRates: { energy: -0.008 },
        canRun: function (ctx) { return !!ctx.onCrt; },
      },
      {
        id: "hopDownFloor",
        label: "Hop Down to Floor",
        baseWeight: 0.26,
        minDurationSec: 2.2,
        maxDurationSec: 4.2,
        hysteresisBonus: 0.30,
        repeatPenalty: 0.30,
        needWeights: { curiosity: 0.62, playfulness: 0.48, energy: 0.30, sleepiness: -0.35 },
        traitWeights: { playful: 0.22, curious: 0.20 },
        activeNeedRates: { energy: -0.014, playfulness: -0.015 },
        canRun: function (ctx) { return !!(ctx.onStool || ctx.onDesk || ctx.onCrt); },
      },
    ],
  };

  if (root.YDTB_CREATURE_BRAIN && typeof root.YDTB_CREATURE_BRAIN.registerSpecies === "function") {
    root.YDTB_CREATURE_BRAIN.registerSpecies(CAT_SPECIES);
  }

  root.YDTB_CAT_SPECIES = CAT_SPECIES;
  if (typeof module !== "undefined" && module.exports) module.exports = CAT_SPECIES;
})(typeof window !== "undefined" ? window : globalThis);
