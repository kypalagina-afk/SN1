(() => {
  "use strict";

  const STORAGE_KEY = "heaven.shared.v2";
  const DEMO_FLAG_KEY = "heaven.demo.active";
  const DEMO_STORAGE_KEY = "heaven.demo.shared.v1";
  const DEMO_CRYSTALS = 999;
  const SCHEMA_VERSION = 2;
  const CHOICE_KEYS = ["mimi", "dino", "adi_sami", "lucifer", "osti", "rebecca", "malbonte"];
  const SCENE_TO_CHOICE = {
    mimi_intro: "mimi",
    dino_second_chance: "dino",
    adi_sami_foreign_guilt: "adi_sami",
    lucifer_forbidden_route: "lucifer",
    osti_strike_back: "osti",
    rebecca_unequal_rules: "rebecca",
    malbonte_last_question: "malbonte",
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  function defaults() {
    return {
      schemaVersion: SCHEMA_VERSION,
      crystals: 0,
      story: {
        angelPoints: 0,
        demonPoints: 0,
        choices: Object.fromEntries(CHOICE_KEYS.map((key) => [key, null])),
        choiceCount: 0,
        path: null,
        pathRevealed: false,
        discoveredPaths: [],
        finalSceneWatched: false,
      },
      games: {
        lesson: { unlocked: true, completed: false, perfectEver: false, runs: 0 },
        flight: { unlocked: false, completed: false, perfectEver: false, runs: 0 },
        malbonte: { unlocked: false, completed: false, perfectEver: false, runs: 0 },
      },
      wardrobe: {
        unlocked: false,
        purchased: { looks: [], wings: [] },
        equipped: {
          base: true,
          look: "white-gold",
          wings: "silver-angel",
          wingsSelected: false,
        },
        totalPurchased: 0,
      },
      errors: { lesson: [], flight: [], malbonte: [] },
      achievements: { unlocked: [] },
      settings: {
        musicEnabled: true,
        musicVolume: 0.55,
        sfxEnabled: true,
        sfxVolume: 0.7,
      },
      ui: { lastScreen: "start" },
      meta: { legacyMigrated: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    };
  }

  function safeParse(value, fallback = null) {
    try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
  }

  function readLocal(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function writeLocal(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }

  function readSession(key) {
    try { return sessionStorage.getItem(key); } catch { return null; }
  }

  function writeSession(key, value) {
    try { sessionStorage.setItem(key, value); return true; } catch { return false; }
  }

  function mergeState(candidate) {
    const base = defaults();
    if (!candidate || typeof candidate !== "object") return base;
    const merged = {
      ...base,
      ...candidate,
      story: { ...base.story, ...(candidate.story || {}) },
      games: {
        lesson: { ...base.games.lesson, ...(candidate.games?.lesson || {}) },
        flight: { ...base.games.flight, ...(candidate.games?.flight || {}) },
        malbonte: { ...base.games.malbonte, ...(candidate.games?.malbonte || {}) },
      },
      wardrobe: {
        ...base.wardrobe,
        ...(candidate.wardrobe || {}),
        purchased: { ...base.wardrobe.purchased, ...(candidate.wardrobe?.purchased || {}) },
        equipped: { ...base.wardrobe.equipped, ...(candidate.wardrobe?.equipped || {}) },
      },
      errors: { ...base.errors, ...(candidate.errors || {}) },
      achievements: { ...base.achievements, ...(candidate.achievements || {}) },
      settings: { ...base.settings, ...(candidate.settings || {}) },
      ui: { ...base.ui, ...(candidate.ui || {}) },
      meta: { ...base.meta, ...(candidate.meta || {}) },
    };
    merged.story.choices = { ...base.story.choices, ...(candidate.story?.choices || {}) };
    merged.story.discoveredPaths = [...new Set(merged.story.discoveredPaths || [])];
    merged.wardrobe.purchased.looks = [...new Set(merged.wardrobe.purchased.looks || [])];
    merged.wardrobe.purchased.wings = [...new Set(merged.wardrobe.purchased.wings || [])];
    merged.wardrobe.totalPurchased = merged.wardrobe.purchased.looks.length + merged.wardrobe.purchased.wings.length;
    for (const gameId of ["lesson", "flight", "malbonte"]) {
      merged.errors[gameId] = Array.isArray(merged.errors[gameId]) ? merged.errors[gameId] : [];
    }
    merged.achievements.unlocked = [...new Set(merged.achievements.unlocked || [])];
    merged.crystals = Math.max(0, Number.parseInt(merged.crystals, 10) || 0);
    merged.settings.musicVolume = Math.min(1, Math.max(0, Number(merged.settings.musicVolume) || 0));
    return merged;
  }

  function migrateLegacy(state) {
    if (state.meta.legacyMigrated) return state;
    const lessonCrystals = Number.parseInt(readLocal("wardrobe.viki.crystals") || "0", 10) || 0;
    const flightSave = safeParse(readLocal("heavenlyFlight.v1"), {});
    const malbonteCrystals = Number.parseInt(readLocal("sn1.crystals") || "0", 10) || 0;
    state.crystals = Math.max(state.crystals, lessonCrystals, Number(flightSave.crystals) || 0, malbonteCrystals);

    const ownedLooks = safeParse(readLocal("wardrobe.viki.owned-looks"), []);
    const ownedWings = safeParse(readLocal("wardrobe.viki.owned-wings"), []);
    state.wardrobe.purchased.looks = [...new Set([...state.wardrobe.purchased.looks, ...(Array.isArray(ownedLooks) ? ownedLooks : [])])];
    state.wardrobe.purchased.wings = [...new Set([...state.wardrobe.purchased.wings, ...(Array.isArray(ownedWings) ? ownedWings : [])])];
    state.wardrobe.equipped.look = readLocal("wardrobe.viki.look") || state.wardrobe.equipped.look;
    state.wardrobe.equipped.wings = readLocal("wardrobe.viki.wings") || state.wardrobe.equipped.wings;
    state.wardrobe.equipped.base = readLocal("wardrobe.viki.customized") !== "yes";
    state.wardrobe.equipped.wingsSelected = readLocal("wardrobe.viki.wings-selected") === "yes";
    state.wardrobe.totalPurchased = state.wardrobe.purchased.looks.length + state.wardrobe.purchased.wings.length;
    if (state.wardrobe.totalPurchased > 0) state.wardrobe.unlocked = true;

    const lessonErrors = safeParse(readLocal("wardrobe.viki.errors"), []);
    if (Array.isArray(lessonErrors) && lessonErrors.length) state.errors.lesson = lessonErrors;
    if (Array.isArray(flightSave.errorIds) && flightSave.errorIds.length) {
      state.errors.flight = flightSave.errorIds.map((id) => ({ id, imported: true }));
    }
    state.games.flight.perfectEver ||= false;
    state.meta.legacyMigrated = true;
    return state;
  }

  let demoActive = readSession(DEMO_FLAG_KEY) === "1";
  const demoSeed = () => {
    const state = defaults();
    state.crystals = DEMO_CRYSTALS;
    state.meta.legacyMigrated = true;
    return state;
  };
  let current = demoActive
    ? mergeState(safeParse(readSession(DEMO_STORAGE_KEY), demoSeed()))
    : migrateLegacy(mergeState(safeParse(readLocal(STORAGE_KEY))));
  if (demoActive) current.crystals = Math.max(DEMO_CRYSTALS, current.crystals);

  function calculatePath(story) {
    if (story.angelPoints + story.demonPoints !== 7) return null;
    if (story.angelPoints >= 5) return "angel";
    if (story.demonPoints >= 5) return "demon";
    return "balance";
  }

  function evaluateAchievements(state) {
    const unlocked = new Set(state.achievements.unlocked);
    if (state.story.choiceCount >= 1) unlocked.add("first_choice");
    if (state.wardrobe.totalPurchased >= 1) unlocked.add("first_purchase");
    if (state.wardrobe.totalPurchased >= 10) unlocked.add("wardrobe_complete");
    if (state.games.lesson.perfectEver) unlocked.add("perfect_lesson");
    if (state.games.flight.perfectEver) unlocked.add("perfect_flight");
    if (state.games.malbonte.perfectEver) unlocked.add("perfect_malbonte");
    if (state.story.discoveredPaths.includes("angel")) unlocked.add("path_angel");
    if (state.story.discoveredPaths.includes("demon")) unlocked.add("path_demon");
    if (state.story.discoveredPaths.includes("balance")) unlocked.add("path_balance");
    if (["angel", "demon", "balance"].every((path) => state.story.discoveredPaths.includes(path))) unlocked.add("fate_collector");
    if (["perfect_lesson", "perfect_flight", "perfect_malbonte"].every((id) => unlocked.has(id))) unlocked.add("heavenly_honor");
    const legendRequirements = [
      "first_choice", "first_purchase", "wardrobe_complete", "perfect_lesson", "perfect_flight",
      "perfect_malbonte", "path_angel", "path_demon", "path_balance", "fate_collector", "heavenly_honor",
    ];
    if (legendRequirements.every((id) => unlocked.has(id))) unlocked.add("school_legend");
    state.achievements.unlocked = [...unlocked];
    return state;
  }

  function persist(next, source = "site") {
    const before = new Set(current?.achievements?.unlocked || []);
    current = evaluateAchievements(mergeState(next));
    if (demoActive) current.crystals = Math.max(DEMO_CRYSTALS, current.crystals);
    const newlyUnlocked = current.achievements.unlocked.filter((id) => !before.has(id));
    current.meta.updatedAt = new Date().toISOString();
    if (demoActive) writeSession(DEMO_STORAGE_KEY, JSON.stringify(current));
    else writeLocal(STORAGE_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent("heaven:state", {
      detail: { state: clone(current), source, newlyUnlocked },
    }));
    return clone(current);
  }

  function update(mutator, source) {
    const next = clone(current);
    mutator(next);
    return persist(next, source);
  }

  function dedupeErrors(records) {
    const map = new Map();
    records.forEach((record, index) => {
      if (!record || typeof record !== "object") return;
      const key = record.id || record.memoryId || `${record.before || record.prompt || "error"}-${record.after || ""}-${index}`;
      map.set(String(key), { ...record, id: String(key) });
    });
    return [...map.values()];
  }

  const api = {
    key: STORAGE_KEY,
    isDemo: () => demoActive,
    startDemo() {
      demoActive = true;
      writeSession(DEMO_FLAG_KEY, "1");
      current = demoSeed();
      return persist(current, "demo:start");
    },
    get: () => clone(current),
    save: (state, source = "site") => persist(state, source),
    update,
    setCrystals(value, source = "game") {
      return update((state) => { state.crystals = Math.max(0, Math.round(Number(value) || 0)); }, source);
    },
    addCrystals(amount, source = "game") {
      return update((state) => { state.crystals = Math.max(0, state.crystals + Math.round(Number(amount) || 0)); }, source);
    },
    recordErrors(gameId, records) {
      if (!current.errors[gameId]) return api.get();
      return update((state) => {
        state.errors[gameId] = dedupeErrors([...(state.errors[gameId] || []), ...(records || [])]);
      }, `errors:${gameId}`);
    },
    completeGame(gameId, payload = {}) {
      if (!current.games[gameId]) return api.get();
      return update((state) => {
        const game = state.games[gameId];
        game.completed = payload.completed !== false;
        game.runs = (game.runs || 0) + 1;
        game.perfectEver ||= Boolean(payload.perfectRun);
        game.lastResult = {
          earnedCrystals: Number(payload.earnedCrystals) || 0,
          perfectRun: Boolean(payload.perfectRun),
          completedAt: new Date().toISOString(),
        };
        if (Array.isArray(payload.errors)) {
          state.errors[gameId] = dedupeErrors([...(state.errors[gameId] || []), ...payload.errors]);
        }
        if (gameId === "lesson" && game.completed) state.wardrobe.unlocked = true;
      }, `complete:${gameId}`);
    },
    makeStoryChoice(sceneId, choice) {
      const key = SCENE_TO_CHOICE[sceneId];
      if (!key || !choice || !["angel", "demon"].includes(choice.stat)) return { saved: false, state: api.get() };
      if (current.story.choices[key]) return { saved: false, state: api.get() };
      const next = update((state) => {
        state.story.choices[key] = choice.id;
        state.story[`${choice.stat}Points`] += 1;
        state.story.choiceCount = Object.values(state.story.choices).filter(Boolean).length;
        if (key === "lucifer") state.games.flight.unlocked = true;
        if (key === "rebecca") state.games.malbonte.unlocked = true;
        if (key === "malbonte") state.story.path = calculatePath(state.story);
      }, `choice:${sceneId}`);
      return { saved: true, toast: `+1 ${choice.stat === "angel" ? "Ангел" : "Демон"}`, state: next };
    },
    revealPath() {
      return update((state) => {
        const path = calculatePath(state.story);
        if (!path) return;
        state.story.path = path;
        state.story.pathRevealed = true;
        state.story.finalSceneWatched = true;
        state.story.discoveredPaths = [...new Set([...state.story.discoveredPaths, path])];
      }, "final-reveal");
    },
    purchase(category, itemId, price) {
      if (!current.wardrobe.purchased[category]) return { ok: false, reason: "category" };
      if (current.wardrobe.purchased[category].includes(itemId)) return { ok: true, alreadyOwned: true, state: api.get() };
      if (current.crystals < price) return { ok: false, reason: "crystals", missing: price - current.crystals };
      const state = update((next) => {
        next.crystals -= price;
        next.wardrobe.purchased[category].push(itemId);
        next.wardrobe.totalPurchased = next.wardrobe.purchased.looks.length + next.wardrobe.purchased.wings.length;
      }, "wardrobe:purchase");
      return { ok: true, state };
    },
    equip(category, itemId) {
      return update((state) => {
        if (category === "looks") {
          state.wardrobe.equipped.base = false;
          state.wardrobe.equipped.look = itemId;
        } else if (category === "wings") {
          state.wardrobe.equipped.wings = itemId;
          state.wardrobe.equipped.wingsSelected = true;
        }
      }, "wardrobe:equip");
    },
    equipBase() {
      return update((state) => {
        state.wardrobe.equipped.base = true;
        state.wardrobe.equipped.wingsSelected = false;
      }, "wardrobe:base");
    },
    resetStory() {
      return update((state) => {
        state.story.angelPoints = 0;
        state.story.demonPoints = 0;
        state.story.choices = Object.fromEntries(CHOICE_KEYS.map((key) => [key, null]));
        state.story.choiceCount = 0;
        state.story.path = null;
        state.story.pathRevealed = false;
        state.story.finalSceneWatched = false;
      }, "story:reset");
    },
    resetGameExceptCrystals() {
      const keptCrystals = current.crystals;
      const keptSettings = clone(current.settings);
      const fresh = defaults();
      fresh.crystals = keptCrystals;
      fresh.settings = keptSettings;
      fresh.meta.legacyMigrated = true;
      return persist(fresh, "game:full-reset");
    },
    nextRequired() {
      const state = current;
      if (!state.story.choices.mimi) return { type: "scene", id: "mimi_intro" };
      if (!state.story.choices.dino) return { type: "scene", id: "dino_second_chance" };
      if (!state.games.lesson.completed) return { type: "game", id: "lesson" };
      if (!state.story.choices.adi_sami) return { type: "scene", id: "adi_sami_foreign_guilt" };
      if (!state.story.choices.lucifer) return { type: "scene", id: "lucifer_forbidden_route" };
      if (!state.games.flight.completed) return { type: "game", id: "flight" };
      if (!state.story.choices.osti) return { type: "scene", id: "osti_strike_back" };
      if (!state.story.choices.rebecca) return { type: "scene", id: "rebecca_unequal_rules" };
      if (!state.games.malbonte.completed) return { type: "game", id: "malbonte" };
      if (!state.story.choices.malbonte) return { type: "scene", id: "malbonte_last_question" };
      if (!state.story.pathRevealed) return { type: "final", id: state.story.path };
      return { type: "complete", id: state.story.path };
    },
  };

  current = persist(current, "init");
  window.HeavenState = Object.freeze(api);
})();
