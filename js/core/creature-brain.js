// cp94: Generic, species-agnostic utility AI brain (low-rate tick, zero per-frame allocs)
(function (root) {
  "use strict";

  const SPECIES_REGISTRY = Object.create(null);

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function makeRng(seed) {
    let s = (seed >>> 0) || 0x9e3779b9;
    return function next() {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function registerSpecies(config) {
    if (!config || !config.id) throw new Error("creature-brain: species config requires id");
    SPECIES_REGISTRY[config.id] = config;
    return config;
  }

  function getSpecies(id) {
    return SPECIES_REGISTRY[id] || null;
  }

  function listSpecies() {
    return Object.keys(SPECIES_REGISTRY);
  }

  function createBrain(speciesOrId, opts) {
    const config = typeof speciesOrId === "string" ? getSpecies(speciesOrId) : speciesOrId;
    if (!config) throw new Error("creature-brain: unknown species " + speciesOrId);

    const o = opts || {};
    const needKeys = Object.keys(config.needs || {});
    const moodKeys = Object.keys(config.moods || {});
    const behaviors = Array.isArray(config.behaviors) ? config.behaviors : [];
    const behaviorMap = Object.create(null);
    for (let i = 0; i < behaviors.length; i++) behaviorMap[behaviors[i].id] = behaviors[i];

    const tickHz = clamp(o.tickHz || config.tickHz || 4.5, 1, 10);
    const tickInterval = 1 / tickHz;
    const baseSeed = (o.seed != null ? o.seed : (config.defaultSeed || 1337)) >>> 0;
    let rng = makeRng(baseSeed);

    // Pre-allocated flat state (few KB total, no per-frame allocations)
    const needs = Object.create(null);
    const moods = Object.create(null);
    const traits = Object.create(null);

    const traitDefs = config.defaultTraits || {};
    const traitKeys = Object.keys(traitDefs);
    for (let i = 0; i < traitKeys.length; i++) {
      const k = traitKeys[i];
      traits[k] = o.traits && typeof o.traits[k] === "number" ? clamp(o.traits[k], 0, 1) : traitDefs[k];
    }

    function initNeeds() {
      for (let i = 0; i < needKeys.length; i++) {
        const k = needKeys[i];
        const def = config.needs[k];
        needs[k] = clamp(def.initial != null ? def.initial : 0.5, def.min != null ? def.min : 0, def.max != null ? def.max : 1);
      }
    }
    initNeeds();

    // Pre-allocated option score records for thoughts snapshot
    const optionPool = new Array(behaviors.length);
    for (let i = 0; i < behaviors.length; i++) {
      optionPool[i] = {
        id: behaviors[i].id,
        label: behaviors[i].label || behaviors[i].id,
        score: 0,
        available: false,
        topDriver: "base",
      };
    }

    const HISTORY_CAP = 12;
    const history = [];

    let accum = 0;
    let simTimeSec = 0;
    let timeScale = 1;
    let currentId = config.initialBehavior || (behaviors[0] ? behaviors[0].id : "idle");
    let currentLabel = behaviorMap[currentId] ? (behaviorMap[currentId].label || currentId) : currentId;
    let currentScore = 0;
    let currentReason = "initial";
    let actionElapsed = 0;
    let actionDuration = 2.5;
    let currentForced = false;
    let pendingForce = null; // { id, durationSec }
    let dominantMood = moodKeys[0] || "neutral";
    let lastTickCount = 0;

    // Pre-allocated thoughts container (returned by getThoughts())
    const thoughts = {
      speciesId: config.id,
      timeScale: 1,
      simTimeSec: 0,
      tickCount: 0,
      mood: dominantMood,
      moods: moods,
      needs: needs,
      chosen: {
        id: currentId,
        label: currentLabel,
        score: 0,
        reason: currentReason,
        elapsedSec: 0,
        durationSec: actionDuration,
        forced: false,
      },
      options: optionPool,
      history: history,
    };

    function updateMoods() {
      let bestMood = dominantMood;
      let bestVal = -1e9;
      for (let i = 0; i < moodKeys.length; i++) {
        const mk = moodKeys[i];
        const mdef = config.moods[mk];
        let v = mdef.base || 0;
        if (mdef.needWeights) {
          for (let j = 0; j < needKeys.length; j++) {
            const nk = needKeys[j];
            const w = mdef.needWeights[nk];
            if (w) v += needs[nk] * w;
          }
        }
        moods[mk] = Math.round(v * 1000) / 1000;
        if (v > bestVal) {
          bestVal = v;
          bestMood = mk;
        }
      }
      dominantMood = bestMood;
    }

    function integrateNeeds(dtSec) {
      const curBeh = behaviorMap[currentId];
      const activeRates = curBeh && curBeh.activeNeedRates ? curBeh.activeNeedRates : null;
      for (let i = 0; i < needKeys.length; i++) {
        const k = needKeys[i];
        const def = config.needs[k];
        let rate = def.ratePerSec || 0;
        if (activeRates && activeRates[k] != null) rate += activeRates[k];
        const lo = def.min != null ? def.min : 0;
        const hi = def.max != null ? def.max : 1;
        needs[k] = clamp(needs[k] + rate * dtSec, lo, hi);
      }
    }

    function scoreAll(context) {
      const ctx = context || {};
      const noiseAmp = config.noiseAmp != null ? config.noiseAmp : 0.14;
      for (let i = 0; i < behaviors.length; i++) {
        const b = behaviors[i];
        const rec = optionPool[i];
        rec.id = b.id;
        rec.label = b.label || b.id;
        const avail = typeof b.canRun === "function" ? !!b.canRun(ctx, api) : true;
        rec.available = avail;
        if (!avail) {
          rec.score = -999;
          rec.topDriver = "unavailable";
          continue;
        }

        let score = b.baseWeight != null ? b.baseWeight : 0.2;
        let topDriver = "base";
        let topContrib = score;

        if (b.needWeights) {
          for (let j = 0; j < needKeys.length; j++) {
            const nk = needKeys[j];
            const w = b.needWeights[nk];
            if (!w) continue;
            const c = needs[nk] * w;
            score += c;
            if (Math.abs(c) > Math.abs(topContrib)) {
              topContrib = c;
              topDriver = nk;
            }
          }
        }

        if (b.traitWeights) {
          for (let j = 0; j < traitKeys.length; j++) {
            const tk = traitKeys[j];
            const w = b.traitWeights[tk];
            if (!w) continue;
            const c = (traits[tk] - 0.5) * w;
            score += c;
          }
        }

        if (typeof b.contextBonus === "function") {
          const cb = b.contextBonus(ctx, api) || 0;
          score += cb;
          if (cb > topContrib) {
            topContrib = cb;
            topDriver = "context";
          }
        }

        // Hysteresis / anti-dither: penalize repeating the exact same behavior immediately
        // unless it has an explicit repeatBonus; reward staying in active behavior before minDuration.
        if (b.id === currentId) {
          const minDur = b.minDurationSec != null ? b.minDurationSec : 1.5;
          if (actionElapsed < minDur) {
            score += b.hysteresisBonus != null ? b.hysteresisBonus : 0.45;
          } else {
            score -= b.repeatPenalty != null ? b.repeatPenalty : 0.18;
          }
        }

        // Small seeded randomness for organic variety
        score += (rng() * 2 - 1) * noiseAmp;

        rec.score = Math.round(score * 1000) / 1000;
        rec.topDriver = topDriver;
      }

      // Insertion sort optionPool descending by score (small array, zero allocations)
      for (let i = 1; i < optionPool.length; i++) {
        const cur = optionPool[i];
        let j = i - 1;
        while (j >= 0 && optionPool[j].score < cur.score) {
          optionPool[j + 1] = optionPool[j];
          j--;
        }
        optionPool[j + 1] = cur;
      }
    }

    function commitChoice(beh, score, reason, forced, overrideDurSec) {
      currentId = beh.id;
      currentLabel = beh.label || beh.id;
      currentScore = score;
      currentReason = reason;
      currentForced = !!forced;
      actionElapsed = 0;

      const minD = beh.minDurationSec != null ? beh.minDurationSec : 2.0;
      const maxD = beh.maxDurationSec != null ? beh.maxDurationSec : Math.max(minD + 1.5, minD * 1.8);
      actionDuration = overrideDurSec != null ? overrideDurSec : (minD + rng() * Math.max(0.1, maxD - minD));

      history.push(beh.id);
      if (history.length > HISTORY_CAP) history.shift();
      syncThoughts();
    }

    function syncThoughts() {
      thoughts.timeScale = timeScale;
      thoughts.simTimeSec = Math.round(simTimeSec * 100) / 100;
      thoughts.tickCount = lastTickCount;
      thoughts.mood = dominantMood;
      thoughts.chosen.id = currentId;
      thoughts.chosen.label = currentLabel;
      thoughts.chosen.score = currentScore;
      thoughts.chosen.reason = currentReason;
      thoughts.chosen.elapsedSec = Math.round(actionElapsed * 100) / 100;
      thoughts.chosen.durationSec = Math.round(actionDuration * 100) / 100;
      thoughts.chosen.forced = currentForced;
    }

    function pickDecision(context) {
      if (pendingForce) {
        const pf = pendingForce;
        pendingForce = null;
        const b = behaviorMap[pf.id];
        if (b) {
          scoreAll(context);
          updateMoods();
          commitChoice(b, 9.99, "forced", true, pf.durationSec);
          return thoughts.chosen;
        }
      }

      scoreAll(context);
      updateMoods();

      // Pick highest-scoring available option (with mild top-2 softmax feel when very close)
      let chosenRec = null;
      for (let i = 0; i < optionPool.length; i++) {
        if (optionPool[i].available) {
          chosenRec = optionPool[i];
          break;
        }
      }
      if (!chosenRec) {
        const fallback = behaviorMap[currentId] || behaviors[0];
        if (fallback) commitChoice(fallback, 0, "fallback", false);
        return thoughts.chosen;
      }

      const beh = behaviorMap[chosenRec.id];
      const reason = chosenRec.topDriver === "base" ? ("mood:" + dominantMood) : ("need:" + chosenRec.topDriver);
      commitChoice(beh, chosenRec.score, reason, false);
      return thoughts.chosen;
    }

    function step(dtSec, context) {
      const rawDt = dtSec > 0 ? dtSec : 0;
      // cp95: at 1x this is unchanged (one tick per interval). Above 1x (test overlay time speed)
      // the accumulated time is consumed in whole ticks, capped per call so a spike stays cheap.
      const scaledDt = clamp(rawDt * timeScale, 0, timeScale > 1 ? 8.0 : 5.0);
      accum += scaledDt;
      if (accum < tickInterval && !pendingForce) return false;

      let ticksNow = 0;
      const maxTicks = timeScale > 1 ? 36 : 1;
      do {
        const stepDt = timeScale > 1 ? Math.min(accum, tickInterval) : accum;
        accum -= stepDt;
        simTimeSec += stepDt;
        actionElapsed += stepDt;
        lastTickCount++;
        integrateNeeds(stepDt);
        ticksNow++;
      } while (timeScale > 1 && accum >= tickInterval && ticksNow < maxTicks);
      if (accum > tickInterval * 4) accum = 0;
      updateMoods();
      scoreAll(context);
      syncThoughts();
      return true;
    }

    function notifyEvent(eventName, magnitude) {
      const evMap = config.events && config.events[eventName];
      if (!evMap) return;
      const mag = magnitude != null ? magnitude : 1;
      for (let i = 0; i < needKeys.length; i++) {
        const k = needKeys[i];
        const delta = evMap[k];
        if (!delta) continue;
        const def = config.needs[k];
        const lo = def.min != null ? def.min : 0;
        const hi = def.max != null ? def.max : 1;
        needs[k] = clamp(needs[k] + delta * mag, lo, hi);
      }
      updateMoods();
      syncThoughts();
    }

    function forceBehavior(behaviorId, durationSec) {
      if (!behaviorMap[behaviorId]) return false;
      pendingForce = { id: behaviorId, durationSec: durationSec != null ? durationSec : null };
      return true;
    }

    function hasPendingForce() {
      return !!pendingForce;
    }

    function setNeed(key, value) {
      if (!config.needs || !config.needs[key]) return false;
      const def = config.needs[key];
      needs[key] = clamp(+value, def.min != null ? def.min : 0, def.max != null ? def.max : 1);
      updateMoods();
      syncThoughts();
      return true;
    }

    function setTimeScale(scale) {
      timeScale = clamp(+scale || 1, 0, 60);
      thoughts.timeScale = timeScale;
      return timeScale;
    }

    function getTimeScale() {
      return timeScale;
    }

    function reset(newSeed) {
      rng = makeRng(newSeed != null ? newSeed : baseSeed);
      initNeeds();
      accum = 0;
      simTimeSec = 0;
      actionElapsed = 0;
      pendingForce = null;
      currentForced = false;
      history.length = 0;
      lastTickCount = 0;
      currentId = config.initialBehavior || (behaviors[0] ? behaviors[0].id : "idle");
      currentLabel = behaviorMap[currentId] ? (behaviorMap[currentId].label || currentId) : currentId;
      currentReason = "reset";
      updateMoods();
      syncThoughts();
    }

    function exportState() {
      const outNeeds = {};
      for (let i = 0; i < needKeys.length; i++) outNeeds[needKeys[i]] = Math.round(needs[needKeys[i]] * 1000) / 1000;
      return {
        speciesId: config.id,
        needs: outNeeds,
        currentId: currentId,
        simTimeSec: Math.round(simTimeSec * 100) / 100,
      };
    }

    function importState(st) {
      if (!st || typeof st !== "object") return false;
      if (st.needs && typeof st.needs === "object") {
        for (let i = 0; i < needKeys.length; i++) {
          const k = needKeys[i];
          if (typeof st.needs[k] === "number" && isFinite(st.needs[k])) {
            const def = config.needs[k];
            needs[k] = clamp(st.needs[k], def.min != null ? def.min : 0, def.max != null ? def.max : 1);
          }
        }
      }
      if (typeof st.currentId === "string" && behaviorMap[st.currentId]) {
        currentId = st.currentId;
        currentLabel = behaviorMap[currentId].label || currentId;
      }
      updateMoods();
      syncThoughts();
      return true;
    }

    updateMoods();
    syncThoughts();

    const api = {
      speciesId: config.id,
      step: step,
      pickDecision: pickDecision,
      notifyEvent: notifyEvent,
      forceBehavior: forceBehavior,
      hasPendingForce: hasPendingForce,
      setNeed: setNeed,
      setTimeScale: setTimeScale,
      getTimeScale: getTimeScale,
      getThoughts: function () { return thoughts; },
      getNeeds: function () { return needs; },
      getMood: function () { return dominantMood; },
      getCurrentBehavior: function () { return currentId; },
      getActionDurationSec: function () { return actionDuration; },
      reset: reset,
      exportState: exportState,
      importState: importState,
    };

    return api;
  }

  const exported = {
    registerSpecies: registerSpecies,
    getSpecies: getSpecies,
    listSpecies: listSpecies,
    createBrain: createBrain,
    makeRng: makeRng,
  };

  root.YDTB_CREATURE_BRAIN = exported;
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
})(typeof window !== "undefined" ? window : globalThis);
