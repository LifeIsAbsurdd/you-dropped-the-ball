// cp94: Versioned creature save block with future-proof pet slots (frozen in time for now)
(function (root) {
  "use strict";

  const SCHEMA_VERSION = 1;
  const DEFAULT_CAT_ID = "cat_default_1";

  function getStorageKey() {
    const prefix = (root._YDTB_CORE && root._YDTB_CORE.Oe) || "glassdrop.live121.";
    return prefix + "v1.creatures";
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultCreature(speciesId, opts) {
    const o = opts || {};
    const now = o.now != null ? o.now : Date.now();
    const sp = speciesId || "cat";
    const spCfg = root.YDTB_CREATURE_BRAIN ? root.YDTB_CREATURE_BRAIN.getSpecies(sp) : null;
    const defaultTraits = (spCfg && spCfg.defaultTraits) || {
      lazy: 0.55,
      curious: 0.65,
      playful: 0.50,
      clingy: 0.45,
      skittish: 0.30,
    };
    const defaultGenome = (spCfg && spCfg.defaultGenome) || {
      color: ["orange_tabby", "orange_tabby"],
      pattern: ["mackerel", "mackerel"],
      size: ["medium", "medium"],
      lifespanMod: [1.0, 1.0],
      mutationFlags: [],
    };

    return {
      id: o.id || (sp === "cat" ? DEFAULT_CAT_ID : sp + "_1"),
      speciesId: sp,
      name: o.name || (sp === "cat" ? "Cat" : sp),
      // Frozen in time: timers OFF, long-term stats fixed, nothing ages, drains, or dies.
      frozen: o.frozen != null ? !!o.frozen : true,
      timersEnabled: false,
      stage: o.stage || "adult", // "egg" | "baby" | "teen" | "adult"
      lifespan: {
        totalDays: null,
        ageDays: 0,
        bonusDays: 0,
        penaltyDays: 0,
        missedDaysStreak: 0,
        immortal: false,
        alive: true,
      },
      stats: {
        hunger: 100,
        happiness: 100,
        health: 100,
      },
      genome: clone(defaultGenome),
      parents: {
        motherId: null,
        fatherId: null,
      },
      personality: clone(defaultTraits),
      timestamps: {
        createdAt: now,
        hatchedAt: now,
        lastSavedAt: now,
        lastCaredAt: now,
      },
      brainState: null,
    };
  }

  function createDefaultEnvelope(now) {
    const t = now != null ? now : Date.now();
    const cat = createDefaultCreature("cat", { id: DEFAULT_CAT_ID, now: t, frozen: true, stage: "adult" });
    const creatures = {};
    creatures[cat.id] = cat;
    return {
      schemaVersion: SCHEMA_VERSION,
      activeCreatureId: cat.id,
      creatures: creatures,
      updatedAt: t,
    };
  }

  function normalizeCreature(raw, fallbackId, now) {
    const speciesId = (raw && typeof raw.speciesId === "string" && raw.speciesId) || "cat";
    const base = createDefaultCreature(speciesId, { id: (raw && raw.id) || fallbackId || DEFAULT_CAT_ID, now: now });
    if (!raw || typeof raw !== "object") return base;

    base.id = typeof raw.id === "string" && raw.id ? raw.id : base.id;
    base.name = typeof raw.name === "string" && raw.name ? raw.name : base.name;
    base.frozen = raw.frozen != null ? !!raw.frozen : true;
    // Frozen invariant: timers stay OFF while frozen
    base.timersEnabled = base.frozen ? false : !!raw.timersEnabled;

    if (raw.stage === "egg" || raw.stage === "baby" || raw.stage === "teen" || raw.stage === "adult") {
      base.stage = raw.stage;
    }

    if (raw.lifespan && typeof raw.lifespan === "object") {
      base.lifespan.totalDays = typeof raw.lifespan.totalDays === "number" ? raw.lifespan.totalDays : base.lifespan.totalDays;
      base.lifespan.ageDays = typeof raw.lifespan.ageDays === "number" ? raw.lifespan.ageDays : 0;
      base.lifespan.bonusDays = typeof raw.lifespan.bonusDays === "number" ? raw.lifespan.bonusDays : 0;
      base.lifespan.penaltyDays = typeof raw.lifespan.penaltyDays === "number" ? raw.lifespan.penaltyDays : 0;
      base.lifespan.missedDaysStreak = typeof raw.lifespan.missedDaysStreak === "number" ? raw.lifespan.missedDaysStreak : 0;
      base.lifespan.immortal = !!raw.lifespan.immortal;
      base.lifespan.alive = base.frozen ? true : (raw.lifespan.alive != null ? !!raw.lifespan.alive : true);
    }

    if (raw.stats && typeof raw.stats === "object") {
      if (!base.frozen) {
        if (typeof raw.stats.hunger === "number") base.stats.hunger = raw.stats.hunger;
        if (typeof raw.stats.happiness === "number") base.stats.happiness = raw.stats.happiness;
        if (typeof raw.stats.health === "number") base.stats.health = raw.stats.health;
      } else {
        // Frozen cat keeps fixed full stats
        base.stats.hunger = 100;
        base.stats.happiness = 100;
        base.stats.health = 100;
      }
    }

    if (raw.genome && typeof raw.genome === "object") {
      if (Array.isArray(raw.genome.color) && raw.genome.color.length === 2) base.genome.color = [raw.genome.color[0], raw.genome.color[1]];
      if (Array.isArray(raw.genome.pattern) && raw.genome.pattern.length === 2) base.genome.pattern = [raw.genome.pattern[0], raw.genome.pattern[1]];
      if (Array.isArray(raw.genome.size) && raw.genome.size.length === 2) base.genome.size = [raw.genome.size[0], raw.genome.size[1]];
      if (Array.isArray(raw.genome.lifespanMod) && raw.genome.lifespanMod.length === 2) base.genome.lifespanMod = [+raw.genome.lifespanMod[0] || 1, +raw.genome.lifespanMod[1] || 1];
      if (Array.isArray(raw.genome.mutationFlags)) base.genome.mutationFlags = raw.genome.mutationFlags.slice(0, 16);
    }

    if (raw.parents && typeof raw.parents === "object") {
      base.parents.motherId = typeof raw.parents.motherId === "string" ? raw.parents.motherId : null;
      base.parents.fatherId = typeof raw.parents.fatherId === "string" ? raw.parents.fatherId : null;
    }

    if (raw.personality && typeof raw.personality === "object") {
      const pKeys = Object.keys(base.personality);
      for (let i = 0; i < pKeys.length; i++) {
        const k = pKeys[i];
        if (typeof raw.personality[k] === "number" && isFinite(raw.personality[k])) {
          base.personality[k] = Math.max(0, Math.min(1, raw.personality[k]));
        }
      }
    }

    if (raw.timestamps && typeof raw.timestamps === "object") {
      if (typeof raw.timestamps.createdAt === "number") base.timestamps.createdAt = raw.timestamps.createdAt;
      if (typeof raw.timestamps.hatchedAt === "number") base.timestamps.hatchedAt = raw.timestamps.hatchedAt;
      if (typeof raw.timestamps.lastSavedAt === "number") base.timestamps.lastSavedAt = raw.timestamps.lastSavedAt;
      if (typeof raw.timestamps.lastCaredAt === "number") base.timestamps.lastCaredAt = raw.timestamps.lastCaredAt;
    }

    if (raw.brainState && typeof raw.brainState === "object") {
      base.brainState = clone(raw.brainState);
    }

    return base;
  }

  // Sequential migration table for future schema upgrades (e.g. MIGRATORS[1] upgrades v1 -> v2)
  const MIGRATORS = {
    0: function migrateV0ToV1(raw, now) {
      // Old save without a creature block -> fresh v1 envelope with default frozen adult cat
      return createDefaultEnvelope(now);
    },
  };

  function migrate(raw, now) {
    const t = now != null ? now : Date.now();
    if (!raw || typeof raw !== "object") {
      return { state: createDefaultEnvelope(t), migrated: true, fromVersion: 0 };
    }
    let ver = typeof raw.schemaVersion === "number" ? (raw.schemaVersion | 0) : 0;
    let cur = raw;
    let migrated = ver < SCHEMA_VERSION;

    while (ver < SCHEMA_VERSION) {
      const fn = MIGRATORS[ver];
      if (typeof fn === "function") {
        cur = fn(cur, t);
      } else {
        cur = createDefaultEnvelope(t);
      }
      ver++;
    }

    const out = {
      schemaVersion: SCHEMA_VERSION,
      activeCreatureId: typeof cur.activeCreatureId === "string" && cur.activeCreatureId ? cur.activeCreatureId : DEFAULT_CAT_ID,
      creatures: {},
      updatedAt: typeof cur.updatedAt === "number" ? cur.updatedAt : t,
    };

    const srcMap = cur.creatures && typeof cur.creatures === "object" ? cur.creatures : {};
    const ids = Object.keys(srcMap);
    for (let i = 0; i < ids.length; i++) {
      const cid = ids[i];
      out.creatures[cid] = normalizeCreature(srcMap[cid], cid, t);
    }
    if (!out.creatures[out.activeCreatureId]) {
      const fallback = createDefaultCreature("cat", { id: out.activeCreatureId, now: t, frozen: true, stage: "adult" });
      out.creatures[fallback.id] = fallback;
    }

    return { state: out, migrated: migrated, fromVersion: typeof raw.schemaVersion === "number" ? raw.schemaVersion : 0 };
  }

  let currentState = null;

  function getStorage(storageOverride) {
    if (storageOverride) return storageOverride;
    try { return root.localStorage || null; } catch (_) { return null; }
  }

  function load(storageOverride) {
    const st = getStorage(storageOverride);
    let parsed = null;
    if (st) {
      try {
        const rawStr = st.getItem(getStorageKey());
        if (rawStr) parsed = JSON.parse(rawStr);
      } catch (_) {
        parsed = null;
      }
    }
    const res = migrate(parsed);
    currentState = res.state;
    if (res.migrated && st) {
      save(currentState, st);
    }
    return currentState;
  }

  function save(stateOverride, storageOverride) {
    const st = getStorage(storageOverride);
    const data = stateOverride || currentState || createDefaultEnvelope();
    const now = Date.now();
    data.schemaVersion = SCHEMA_VERSION;
    data.updatedAt = now;
    const active = data.creatures && data.creatures[data.activeCreatureId];
    if (active && active.timestamps) active.timestamps.lastSavedAt = now;
    currentState = data;
    if (st) {
      try {
        st.setItem(getStorageKey(), JSON.stringify(data));
      } catch (_) {}
    }
    return data;
  }

  function getState() {
    if (!currentState) load();
    return currentState;
  }

  function getActiveCreature() {
    const s = getState();
    return s.creatures[s.activeCreatureId];
  }

  function toJSON() {
    return clone(getState());
  }

  function fromJSON(raw, storageOverride) {
    const res = migrate(raw);
    currentState = res.state;
    save(currentState, storageOverride);
    return currentState;
  }

  function flush(storageOverride) {
    if (!currentState) load(storageOverride);
    return save(currentState, storageOverride);
  }

  function reset(storageOverride) {
    const st = getStorage(storageOverride);
    if (st) {
      try { st.removeItem(getStorageKey()); } catch (_) {}
    }
    currentState = createDefaultEnvelope();
    save(currentState, st);
    return currentState;
  }

  const exported = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    DEFAULT_CAT_ID: DEFAULT_CAT_ID,
    getStorageKey: getStorageKey,
    createDefaultCreature: createDefaultCreature,
    createDefaultEnvelope: createDefaultEnvelope,
    migrate: migrate,
    load: load,
    save: save,
    getState: getState,
    getActiveCreature: getActiveCreature,
    toJSON: toJSON,
    fromJSON: fromJSON,
    flush: flush,
    reset: reset,
  };

  root.YDTB_CREATURE_SAVE = exported;
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
})(typeof window !== "undefined" ? window : globalThis);
