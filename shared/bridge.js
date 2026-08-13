(() => {
  "use strict";

  const script = document.currentScript;
  const gameId = script?.dataset.game || document.documentElement.dataset.game || "";
  const hubPath = script?.dataset.hub || document.documentElement.dataset.hub || "../../index.html";
  const stateApi = window.HeavenState;

  function storage() {
    return stateApi?.isDemo?.() ? sessionStorage : localStorage;
  }

  function write(key, value) {
    try { storage().setItem(key, value); } catch { /* storage is optional in private mode */ }
  }

  function readJson(key, fallback = {}) {
    try { return JSON.parse(storage().getItem(key) || "null") || fallback; } catch { return fallback; }
  }

  function syncIntoLegacy(targetGame = gameId) {
    if (!stateApi) return null;
    const state = stateApi.get();
    if (targetGame === "lesson") {
      const equipped = state.wardrobe.equipped;
      write("wardrobe.viki.crystals", String(state.crystals));
      write("wardrobe.viki.look", equipped.look || "white-gold");
      write("wardrobe.viki.wings", equipped.wings || "silver-angel");
      write("wardrobe.viki.customized", equipped.base ? "no" : "yes");
      write("wardrobe.viki.wings-selected", equipped.wingsSelected ? "yes" : "no");
      write("wardrobe.viki.owned-looks", JSON.stringify(state.wardrobe.purchased.looks));
      write("wardrobe.viki.owned-wings", JSON.stringify(state.wardrobe.purchased.wings));
      write("wardrobe.viki.errors", JSON.stringify(state.errors.lesson));
    }
    if (targetGame === "flight") {
      const save = readJson("heavenlyFlight.v1");
      save.crystals = state.crystals;
      save.soundEnabled ??= state.settings.sfxEnabled;
      write("heavenlyFlight.v1", JSON.stringify(save));
    }
    if (targetGame === "malbonte") write("sn1.crystals", String(state.crystals));
    return state;
  }

  function returnToHub(options = {}) {
    const url = new URL(hubPath, window.location.href);
    url.searchParams.set("return", options.gameId || gameId || "game");
    if (options.completed) url.searchParams.set("completed", "1");
    if (options.checkpoint) url.searchParams.set("checkpoint", options.checkpoint);
    window.location.assign(url.href);
  }

  const api = {
    gameId,
    getState: () => stateApi?.get() || null,
    syncIntoLegacy,
    getCrystals: () => stateApi?.get().crystals ?? 0,
    setCrystals(value) {
      const safeValue = stateApi?.isDemo?.() ? Math.max(999, Number(value) || 0) : value;
      const state = stateApi?.setCrystals(safeValue, `game:${gameId}`);
      syncIntoLegacy();
      return state;
    },
    addCrystals(amount) {
      const state = stateApi?.addCrystals(amount, `game:${gameId}`);
      syncIntoLegacy();
      return state;
    },
    recordErrors(records) { return stateApi?.recordErrors(gameId, records); },
    complete(payload) {
      const result = stateApi?.completeGame(gameId, payload);
      syncIntoLegacy();
      return result;
    },
    returnToHub,
  };

  syncIntoLegacy();
  window.HeavenBridge = Object.freeze(api);
})();
