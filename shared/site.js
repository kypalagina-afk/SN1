(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stateApi = window.HeavenState;
  const renderer = window.VikiRenderer;
  const storyData = window.VIKI_STORY_DATA;
  const achievementsData = window.VIKI_ACHIEVEMENTS || [];
  const characters = window.VIKI_CHARACTERS || {};
  const sceneMap = new Map((storyData?.scenes || []).map((scene) => [scene.id, scene]));

  const screens = new Map($$("[data-screen]").map((screen) => [screen.dataset.screen, screen]));
  const toast = $("#site-toast");
  const purchaseDialog = $("#purchase-dialog");
  const resetDialog = $("#reset-dialog");
  let activeScreen = "start";
  let wardrobeTab = "looks";
  let errorTab = "lesson";
  let pendingPurchase = null;
  let toastTimer = 0;
  let storyRuntime = null;
  let finalRuntime = null;
  let resetMode = "full";
  let achievementQueue = [];
  let achievementShowing = false;
  const isDemo = () => Boolean(stateApi.isDemo?.());

  const gameInfo = {
    lesson: { name: "Урок в Школе Небес", url: "games/lesson/index.html?site=1&autostart=1" },
    flight: { name: "Небесный полёт", url: "games/flight/production/index.html?site=1" },
    malbonte: { name: "Испытание Мальбонте", url: "games/malbonte/production/index.html?site=1" },
  };

  const sceneBackgrounds = {
    mimi_intro: "assets/backgrounds/start-school-clouds.png",
    dino_second_chance: "assets/backgrounds/hub-central-hall.png",
    adi_sami_foreign_guilt: "assets/backgrounds/errors-memory-archive.png",
    lucifer_forbidden_route: "assets/backgrounds/start-school-clouds.png",
    osti_strike_back: "assets/backgrounds/wardrobe-room.png",
    rebecca_unequal_rules: "assets/backgrounds/achievements-gallery.png",
    malbonte_last_question: "assets/backgrounds/final-courtyard-reference.png",
  };

  const finalDialogue = {
    common: [
      ["Ребекка", "Когда ты появилась здесь, ты была Непризнанной. Ты ещё не знала, кем станешь."],
      ["Ребекка", "С тех пор ты прошла все испытания и сделала семь выборов."],
      ["Ребекка", "На экзамене ответы можно сверить с ключами. Здесь каждый ответ был только твоим."],
      ["Ребекка", "И теперь мы знаем, куда они тебя привели."],
      ["Ребекка", "Вики..."],
      ["Ребекка", "Ты..."],
    ],
    angel: [
      ["Дино", "Я почему-то не удивлён."],
      ["Вики", "Совсем?"],
      ["Дино", "Ни капли."],
    ],
    demon: [
      ["Люцифер", "А вот это уже интересно."],
      ["Мими", "Я знала, что эта малышка наша."],
    ],
    balanceBeforeTitle: [
      ["Мими", "Эм..."],
      ["Люцифер", "Вот это уже действительно интересно."],
      ["Мальбонте", "Потому что ты ждала, что одна сторона победит."],
      ["Мальбонте", "А она не отказалась ни от одной части себя."],
    ],
    balance: [
      ["Вики", "Несущая равновесие..."],
      ["Мими", "Звучит ужасно пафосно."],
      ["Мими", "Тебе подходит."],
    ],
  };

  function showToast(message, delay = 2600) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, delay);
  }

  function askReset(mode) {
    resetMode = mode;
    const full = mode === "full";
    $("#reset-kicker").textContent = full ? "Новая игра" : "Новая судьба";
    $("#reset-title").textContent = full ? "Начать всё заново?" : "Прожить новую судьбу?";
    $("#reset-copy").textContent = full
      ? "Сюжет, испытания, достижения, ошибки и гардероб будут сброшены. Кристаллы сохранятся, а Вики вернётся к базовому образу."
      : "Сбросятся только сюжетные решения. Кристаллы, гардероб, достижения, ошибки и результаты испытаний сохранятся.";
    resetDialog.showModal();
  }

  function clearLegacyRunState() {
    ["wardrobe.viki.trial-progress", "wardrobe.viki.errors", "wardrobe.viki.owned-looks", "wardrobe.viki.owned-wings",
      "wardrobe.viki.look", "wardrobe.viki.wings", "wardrobe.viki.customized", "wardrobe.viki.wings-selected",
      "sn1.game3.previousQuestions"].forEach((key) => localStorage.removeItem(key));
    const crystals = stateApi.get().crystals;
    localStorage.setItem("wardrobe.viki.crystals", String(crystals));
    localStorage.setItem("sn1.crystals", String(crystals));
    localStorage.removeItem("heavenlyFlight.v1");
  }

  function showNextAchievement() {
    if (achievementShowing || !achievementQueue.length) return;
    const id = achievementQueue.shift();
    const item = achievementsData.find((entry) => entry.id === id);
    if (!item) { showNextAchievement(); return; }
    achievementShowing = true;
    const overlay = $("#achievement-unlock");
    $("#achievement-unlock-icon").src = `assets/achievements/icons/${item.icon}`;
    $("#achievement-unlock-name").textContent = item.name;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-visible"));
    window.HeavenAudio?.playSfx("achievement");
    window.setTimeout(() => {
      overlay.classList.remove("is-visible");
      window.setTimeout(() => { overlay.hidden = true; achievementShowing = false; showNextAchievement(); }, 450);
    }, 5000);
  }

  function loadDeferredImages(root) {
    const images = $$("img[data-deferred-src]", root);
    return Promise.all(images.map((image) => new Promise((resolve) => {
      const src = image.dataset.deferredSrc;
      if (!src) { resolve(); return; }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        image.removeEventListener("load", finish);
        image.removeEventListener("error", finish);
        delete image.dataset.deferredSrc;
        resolve();
      };
      image.addEventListener("load", finish);
      image.addEventListener("error", finish);
      image.src = src;
      if (image.complete) finish();
    })));
  }

  function activateScreen(name) {
    screens.forEach((screen, key) => {
      const active = key === name;
      screen.hidden = !active;
      screen.classList.toggle("is-active", active);
    });
    activeScreen = name;
    stateApi.update((state) => { state.ui.lastScreen = name; }, "navigation");
    window.scrollTo(0, 0);
    if (name === "hub") renderHub();
    if (name === "wardrobe") renderWardrobe();
    if (name === "achievements") renderAchievements();
    if (name === "errors") renderErrors();
    if (name === "fate") renderFate();
    return true;
  }

  let screenRequestId = 0;
  function setScreen(name) {
    if (!screens.has(name)) return Promise.resolve(false);
    const requestId = ++screenRequestId;
    const screen = screens.get(name);
    if (!screen.querySelector("img[data-deferred-src]")) {
      return Promise.resolve(activateScreen(name));
    }
    return loadDeferredImages(screen).then(() => {
      if (requestId !== screenRequestId) return false;
      return activateScreen(name);
    });
  }

  function updateWallets() {
    const value = stateApi.get().crystals;
    $$('[data-crystals]').forEach((node) => { node.textContent = isDemo() ? "999+" : String(value); });
  }

  function lookLabel(state) {
    if (state.wardrobe.equipped.base) return "Базовый образ";
    const look = renderer.find("looks", state.wardrobe.equipped.look);
    const wings = state.wardrobe.equipped.wingsSelected ? renderer.find("wings", state.wardrobe.equipped.wings) : null;
    return wings ? `${look.name} · ${wings.name}` : `${look.name} · без крыльев`;
  }

  function hasStarted(state) {
    return state.story.choiceCount > 0 || Object.values(state.games).some((game) => game.completed) || state.wardrobe.totalPurchased > 0;
  }

  function renderStart() {
    const state = stateApi.get();
    $("#continue-story").hidden = !hasStarted(state);
    const next = stateApi.nextRequired();
    $("#continue-caption").textContent = next.type === "complete" ? "Вернуться в главный холл" : "Продолжить с сохранённого места";
  }

  function startDemo() {
    stateApi.startDemo();
    document.documentElement.classList.add("is-demo");
    achievementQueue = [];
    startScene("mimi_intro");
  }

  function nextLabel(next) {
    if (next.type === "scene") return sceneMap.get(next.id)?.title || "Продолжить историю";
    if (next.type === "game") return gameInfo[next.id]?.name || "Следующее испытание";
    if (next.type === "final") return "Узнать судьбу Вики";
    return "История завершена";
  }

  function renderHub() {
    const state = stateApi.get();
    const launchLabels = {
      lesson: "Начать урок",
      flight: "Начать полёт",
      malbonte: "Принять вызов",
    };
    updateWallets();
    renderer.render($("#hub-viki"), state.wardrobe.equipped);
    $("#hub-look-name").textContent = lookLabel(state);
    $("#story-diamonds").replaceChildren(...Array.from({ length: 7 }, (_, index) => {
      const diamond = document.createElement("i");
      diamond.classList.toggle("is-done", index < state.story.choiceCount);
      return diamond;
    }));

    Object.entries(state.games).forEach(([id, game]) => {
      const card = $(`[data-game-card="${id}"]`);
      const button = card.querySelector("button");
      const unlocked = id === "lesson" || game.unlocked;
      card.classList.toggle("is-locked", !unlocked);
      card.classList.toggle("is-complete", game.completed);
      button.disabled = !unlocked;
      button.textContent = !unlocked
        ? "Закрыто сюжетом"
        : game.completed
          ? "Пройти ещё раз"
          : launchLabels[id];
    });

    const next = stateApi.nextRequired();
    const storyButton = $("#story-continue");
    storyButton.hidden = next.type === "complete";
    $("#story-continue-title").textContent = nextLabel(next);
    const unlockedCount = state.achievements.unlocked.length;
    $("#achievement-summary").textContent = `${unlockedCount} из 12`;
    const errors = Object.values(state.errors).reduce((sum, list) => sum + list.length, 0);
    $("#error-summary").textContent = errors ? `${errors} сохранено` : "Ошибок пока нет";
    $("#fate-summary").textContent = state.story.pathRevealed ? "Судьба раскрыта" : "Ответ откроется в финале";
    const wardrobeButton = $('[data-open-screen="wardrobe"]');
    wardrobeButton.disabled = !state.wardrobe.unlocked;
    wardrobeButton.querySelector("small").textContent = state.wardrobe.unlocked ? "Образы и крылья" : "Откроется после первого урока";
  }

  function renderWardrobe() {
    const state = stateApi.get();
    updateWallets();
    renderer.render($("#wardrobe-viki"), state.wardrobe.equipped);
    $("#wardrobe-caption").textContent = lookLabel(state);
    $("#equipped-summary").textContent = `Надето: ${lookLabel(state)}`;
    $("#base-look").classList.toggle("is-selected", state.wardrobe.equipped.base);
    $$('[data-wardrobe-tab]').forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.wardrobeTab === wardrobeTab)));
    const owned = new Set(state.wardrobe.purchased[wardrobeTab]);
    const equippedId = wardrobeTab === "looks" ? state.wardrobe.equipped.look : state.wardrobe.equipped.wings;
    const equippedActive = wardrobeTab === "looks" ? !state.wardrobe.equipped.base : state.wardrobe.equipped.wingsSelected && !state.wardrobe.equipped.base;

    $("#wardrobe-items").replaceChildren(...renderer.catalog[wardrobeTab].map((item) => {
      const isOwned = owned.has(item.id);
      const selected = equippedActive && equippedId === item.id;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `wardrobe-item${isOwned ? " is-owned" : " is-locked"}${selected ? " is-selected" : ""}`;
      button.dataset.wardrobeItem = item.id;
      button.innerHTML = `<img class="wardrobe-item__image" src="${item.src}" alt=""><span class="wardrobe-item__name">${item.name}</span><span class="wardrobe-item__status">${isOwned ? "Открыто" : `<img src="games/lesson/assets/ui/crystal-gem-alpha-v1.png" alt=""><strong>${item.price}</strong>`}</span>`;
      if (!isOwned) {
        const lock = document.createElement("span");
        lock.className = "wardrobe-lock";
        lock.setAttribute("aria-hidden", "true");
        button.append(lock);
      }
      return button;
    }));
  }

  async function selectWardrobeItem(id) {
    const state = stateApi.get();
    const item = renderer.find(wardrobeTab, id);
    if (!item) return;
    if (state.wardrobe.purchased[wardrobeTab].includes(id)) {
      stateApi.equip(wardrobeTab, id);
      renderWardrobe();
      showToast(`${item.name} — выбрано.`);
      return;
    }
    if (state.crystals < item.price) {
      showToast(`Не хватает ${item.price - state.crystals} кристаллов.`);
      return;
    }
    pendingPurchase = { category: wardrobeTab, item };
    $("#purchase-preview").src = item.src;
    $("#purchase-name").textContent = item.name;
    $("#purchase-price").textContent = String(item.price);
    await loadDeferredImages(purchaseDialog);
    purchaseDialog.showModal();
  }

  function confirmPurchase() {
    if (!pendingPurchase) return;
    const { category, item } = pendingPurchase;
    const result = stateApi.purchase(category, item.id, item.price);
    if (!result.ok) {
      purchaseDialog.close();
      showToast(result.reason === "crystals" ? `Не хватает ${result.missing} кристаллов.` : "Покупка не выполнена.");
      return;
    }
    stateApi.equip(category, item.id);
    pendingPurchase = null;
    purchaseDialog.close();
    renderWardrobe();
    showToast(`${item.name} добавлен в гардероб ✦`);
  }

  function renderAchievements() {
    const state = stateApi.get();
    const unlocked = new Set(state.achievements.unlocked);
    updateWallets();
    $("#achievement-count").textContent = `${unlocked.size} / 12`;
    $("#achievement-grid").replaceChildren(...achievementsData.map((item) => {
      const open = unlocked.has(item.id);
      const secretLocked = item.id === "path_balance" && !open;
      const collectorSecret = item.id === "fate_collector" && !state.story.discoveredPaths.includes("balance");
      const card = document.createElement("article");
      card.className = `achievement-card${open ? " is-unlocked" : ""}`;
      const name = secretLocked ? (item.lockedName || "???") : item.name;
      const description = secretLocked ? (item.lockedDescription || "Скрытое достижение") : collectorSecret ? "Условие пока скрыто" : item.description;
      card.innerHTML = `<img src="assets/achievements/icons/${item.icon}" alt=""><h3>${name}</h3><p>${description}</p>`;
      return card;
    }));
  }

  function errorWord(record) {
    if (record.completed) return record.completed;
    if (typeof record.before === "string") return `${record.before}${record.correct || "_"}${record.after || ""}`;
    return record.prompt || `Сохранённое слово ${record.id || ""}`;
  }

  function renderErrors() {
    const state = stateApi.get();
    const labels = { lesson: "Урок в Школе Небес", flight: "Небесный полёт", malbonte: "Испытание Мальбонте" };
    updateWallets();
    const allCount = Object.values(state.errors).reduce((sum, list) => sum + list.length, 0);
    $("#error-count").textContent = String(allCount);
    $("#error-tabs").replaceChildren(...Object.entries(labels).map(([id, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.errorTab = id;
      button.classList.toggle("is-active", id === errorTab);
      button.textContent = `${label} · ${state.errors[id].length}`;
      return button;
    }));
    const records = state.errors[errorTab];
    if (!records.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `<h3>Здесь пока тихо</h3><p>Ошибки из этого испытания появятся здесь вместе с объяснениями.</p>`;
      $("#error-list").replaceChildren(empty);
      return;
    }
    $("#error-list").replaceChildren(...records.map((record) => {
      const card = document.createElement("article");
      card.className = "error-card";
      const explanation = record.explanation || record.note || record.rule_short || "Объяснение сохранится после следующего прохождения этой версии испытания.";
      const selected = record.selected || record.chosen || record.wrongAnswers?.join(", ");
      card.innerHTML = `<h3>${errorWord(record)}</h3><p>${explanation}</p>${selected ? `<small>Твой ответ: ${String(selected).toLocaleUpperCase("ru-RU")}</small>` : ""}`;
      return card;
    }));
  }

  function renderFate() {
    const state = stateApi.get();
    updateWallets();
    const container = $("#fate-cards");
    if (!state.story.pathRevealed) {
      $("#fate-title").textContent = "Судьба ещё пишется";
      $("#fate-copy").textContent = "Ответ откроется после последнего испытания. Здесь нет шкалы и подсказок — только последствия твоих решений.";
      const sealed = document.createElement("article");
      sealed.className = "fate-card fate-card--hidden";
      sealed.innerHTML = `<strong>?</strong><p>Путь скрыт</p>`;
      container.replaceChildren(sealed);
      $("#new-fate").hidden = true;
      return;
    }
    $("#fate-title").textContent = "Открытые судьбы Вики";
    $("#fate-copy").textContent = "Каждая судьба остаётся в летописи. Новое прохождение не стирает уже открытые пути.";
    const data = {
      angel: { name: "Ангел", icon: "07-path-angel.png", className: "" },
      demon: { name: "Демон", icon: "08-path-demon.png", className: " fate-card--demon" },
      balance: { name: "Несущая равновесие", icon: "09-hidden-balance.png", className: "" },
    };
    container.replaceChildren(...state.story.discoveredPaths.map((path) => {
      const item = data[path];
      const card = document.createElement("article");
      card.className = `fate-card${item.className}`;
      card.innerHTML = `<img src="assets/achievements/icons/${item.icon}" alt=""><strong>${item.name}</strong>`;
      return card;
    }));
    $("#new-fate").hidden = false;
  }

  function launchGame(id) {
    const state = stateApi.get();
    if (id !== "lesson" && !state.games[id]?.unlocked) {
      showToast("Это испытание откроется по сюжету.");
      return;
    }
    window.location.assign(gameInfo[id].url);
  }

  function skipToChoice() {
    if (!storyRuntime) return;
    const choiceIndex = storyRuntime.steps.findIndex((step, index) => index >= storyRuntime.index && step.type === "choice");
    if (choiceIndex < 0) return;
    storyRuntime.index = choiceIndex;
    renderStoryStep();
  }

  function advanceStory() {
    const next = stateApi.nextRequired();
    if (next.type === "scene") startScene(next.id);
    else if (next.type === "game") launchGame(next.id);
    else if (next.type === "final") startFinal();
    else setScreen("hub");
  }

  function startScene(id) {
    const scene = sceneMap.get(id);
    if (!scene) { showToast("Сюжетная сцена не найдена."); return; }
    storyRuntime = { scene, steps: scene.steps.map((step) => ({ ...step })), index: 0 };
    $("#story-scene-title").textContent = scene.title;
    $("#story-background").style.backgroundImage = `url("${sceneBackgrounds[id]}")`;
    renderer.render($("#story-viki"), stateApi.get().wardrobe.equipped);
    renderStoryPartners(scene);
    window.HeavenAudio?.playMusic("dialogues");
    setScreen("story");
    renderStoryStep();
  }

  function renderStoryPartners(scene) {
    const ids = scene.characters.filter((id) => id !== "viki_dynamic");
    $("#story-partners").replaceChildren(...ids.map((id) => {
      const image = new Image();
      image.className = "story-partner";
      image.dataset.character = characters[id]?.displayName || id;
      image.src = characters[id]?.sprite || `assets/characters/${id}.png`;
      image.alt = characters[id]?.displayName || id;
      return image;
    }));
  }

  function renderStoryStep() {
    if (!storyRuntime) return;
    const step = storyRuntime.steps[storyRuntime.index];
    if (!step || step.type === "transition") { finishScene(); return; }
    const speaker = step.speaker || (step.type === "info" ? "Школа Небес" : "");
    $("#dialogue-speaker").textContent = speaker;
    $("#dialogue-speaker").hidden = !speaker;
    $("#dialogue-text").textContent = step.text || "";
    $("#dialogue-choices").replaceChildren();
    $("#dialogue-next").hidden = step.type === "choice";
    $("#dialogue-next span").textContent = step.button || "Далее";
    const nextChoiceIndex = storyRuntime.steps.findIndex((candidate, index) => index >= storyRuntime.index && candidate.type === "choice");
    $("#story-skip-choice").hidden = !isDemo() || step.type === "choice" || nextChoiceIndex < 0;
    const vikiSpeaking = speaker === "Вики" || step.type === "choice";
    const dialogueBox = $("#dialogue-box");
    dialogueBox.classList.toggle("is-speaker-left", vikiSpeaking);
    dialogueBox.classList.toggle("is-speaker-right", !vikiSpeaking);
    $("#story-viki").classList.toggle("is-speaking", vikiSpeaking);
    $("#story-viki").classList.toggle("is-muted", !vikiSpeaking);
    $$(".story-partner").forEach((image) => {
      const speaking = image.dataset.character === speaker;
      image.classList.toggle("is-speaking", speaking);
      image.classList.toggle("is-muted", !speaking);
    });
    if (step.type === "choice") {
      $("#dialogue-text").textContent = "Что ответит Вики?";
      $("#dialogue-choices").replaceChildren(...step.choices.map((choice) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = choice.label;
        button.addEventListener("click", () => chooseStoryOption(choice));
        return button;
      }));
    }
  }

  function chooseStoryOption(choice) {
    if (!storyRuntime) return;
    const result = stateApi.makeStoryChoice(storyRuntime.scene.id, choice);
    if (!result.saved) return;
    const choiceToast = $("#choice-toast");
    choiceToast.textContent = result.toast;
    choiceToast.dataset.kind = choice.stat;
    choiceToast.classList.add("is-visible");
    window.HeavenAudio?.playSfx(choice.stat);
    window.setTimeout(() => choiceToast.classList.remove("is-visible"), 1800);
    const after = (choice.after || []).map((line) => ({ ...line }));
    storyRuntime.steps.splice(storyRuntime.index, 1, ...after);
    if (!after.length) storyRuntime.index += 1;
    renderStoryStep();
  }

  function nextStoryStep() {
    if (!storyRuntime) return;
    storyRuntime.index += 1;
    renderStoryStep();
  }

  function finishScene() {
    if (!storyRuntime) return;
    const id = storyRuntime.scene.id;
    storyRuntime = null;
    window.HeavenAudio?.playMusic("main");
    advanceStory();
  }

  function finalPathMeta(path) {
    return {
      angel: { title: "Ты — Ангел", asset: "assets/final-viki/viki-final-angel.png" },
      demon: { title: "Ты — Демон", asset: "assets/final-viki/viki-final-demon.png" },
      balance: { title: "Ты — Несущая равновесие", asset: "assets/final-viki/viki-final-balance.png" },
    }[path];
  }

  async function startFinal() {
    const state = stateApi.get();
    if (!state.story.path || state.story.choiceCount !== 7) { showToast("Финал откроется после семи решений."); return; }
    finalRuntime = { phase: "common", index: 0, path: state.story.path, lines: finalDialogue.common };
    renderer.render($("#final-story-viki"), state.wardrobe.equipped);
    $("#final-cast").classList.remove("is-revealed");
    $("#final-viki").removeAttribute("src");
    $("#final-title-card").hidden = true;
    $("#final-dialogue").hidden = false;
    window.HeavenAudio?.playMusic("finalReveal");
    if (await setScreen("final")) renderFinalLine();
  }

  function renderFinalLine() {
    const line = finalRuntime?.lines[finalRuntime.index];
    if (!line) { advanceFinalPhase(); return; }
    $("#final-speaker").textContent = line[0];
    $("#final-text").textContent = line[1];
    const speaker = line[0];
    const vikiSpeaking = speaker === "Вики";
    $("#final-dialogue").classList.toggle("is-speaker-left", vikiSpeaking);
    $("#final-dialogue").classList.toggle("is-speaker-right", !vikiSpeaking);
    $("#final-rebecca").classList.toggle("is-speaking", speaker === "Ребекка");
    $("#final-story-viki").classList.toggle("is-speaking", vikiSpeaking);
    $("#final-viki").classList.toggle("is-speaking", vikiSpeaking);
    $("#final-viki").classList.toggle("is-muted", !vikiSpeaking);
    const guestEntry = Object.entries(characters).find(([, value]) => value.displayName === speaker && speaker !== "Ребекка" && speaker !== "Вики");
    const guests = $("#final-guests");
    if (guestEntry) {
      const image = new Image();
      image.src = guestEntry[1].sprite;
      image.alt = speaker;
      image.className = "final-guest is-speaking";
      guests.replaceChildren(image);
    } else guests.replaceChildren();
    window.HeavenAudio?.playSfx("dialogue");
  }

  function nextFinalLine() {
    if (!finalRuntime) return;
    finalRuntime.index += 1;
    renderFinalLine();
  }

  function spawnFinalParticles(path) {
    const layer = $("#final-particles");
    layer.replaceChildren(...Array.from({ length: path === "balance" ? 30 : 24 }, () => {
      const particle = document.createElement("i");
      particle.style.left = `${35 + Math.random() * 30}%`;
      particle.style.top = `${35 + Math.random() * 38}%`;
      particle.style.setProperty("--dx", `${(Math.random() - .5) * 440}px`);
      particle.style.setProperty("--dy", `${-80 - Math.random() * 360}px`);
      if (path === "demon") particle.style.background = "#ef678b";
      if (path === "balance" && Math.random() > .5) particle.style.background = "#9c6cff";
      return particle;
    }));
  }

  function transformFinal() {
    const meta = finalPathMeta(finalRuntime.path);
    $("#final-dialogue").hidden = true;
    spawnFinalParticles(finalRuntime.path);
    $("#final-viki").src = meta.asset;
    $("#final-cast").classList.remove("path-angel", "path-demon", "path-balance");
    $("#final-cast").classList.add(`path-${finalRuntime.path}`);
    const flash = $("#final-flash");
    flash.classList.remove("is-active");
    void flash.offsetWidth;
    flash.classList.add("is-active");
    window.setTimeout(() => $("#final-cast").classList.add("is-revealed"), 430);
    window.setTimeout(() => {
      if (finalRuntime.path === "balance") {
        finalRuntime.phase = "balance-before";
        finalRuntime.lines = finalDialogue.balanceBeforeTitle;
        finalRuntime.index = 0;
        $("#final-dialogue").hidden = false;
        renderFinalLine();
      } else showFinalTitle();
    }, 1800);
  }

  function showFinalTitle() {
    const meta = finalPathMeta(finalRuntime.path);
    $("#final-dialogue").hidden = true;
    $("#final-path-title").textContent = meta.title;
    const button = $("#final-title-card .celestial-button");
    button.dataset.action = "continue-final-epilogue";
    button.textContent = "Продолжить";
    $("#final-title-card").hidden = false;
    finalRuntime.phase = "title";
  }

  function continueFinalEpilogue() {
    $("#final-title-card").hidden = true;
    finalRuntime.phase = "epilogue";
    finalRuntime.lines = finalDialogue[finalRuntime.path] || [];
    finalRuntime.index = 0;
    if (!finalRuntime.lines.length) { finishFinalEpilogue(); return; }
    $("#final-dialogue").hidden = false;
    renderFinalLine();
  }

  function finishFinalEpilogue() {
    stateApi.revealPath();
    const meta = finalPathMeta(finalRuntime.path);
    $("#final-dialogue").hidden = true;
    $("#final-path-title").textContent = meta.title;
    const button = $("#final-title-card .celestial-button");
    button.dataset.action = "finish-final";
    button.textContent = "Вернуться в Школу Небес";
    $("#final-title-card").hidden = false;
    finalRuntime.phase = "complete";
  }

  function advanceFinalPhase() {
    if (finalRuntime.phase === "common") { transformFinal(); return; }
    if (finalRuntime.phase === "balance-before") { showFinalTitle(); return; }
    if (finalRuntime.phase === "epilogue") { finishFinalEpilogue(); }
  }

  function finishFinal() {
    finalRuntime = null;
    window.HeavenAudio?.playMusic("main");
    setScreen("hub");
    showToast("Новая судьба добавлена в небесную летопись ✦", 3400);
  }

  function handleReturnFromGame() {
    const params = new URLSearchParams(window.location.search);
    const gameId = params.get("return");
    const checkpoint = params.get("checkpoint");
    if (!gameId) return;
    history.replaceState({}, "", window.location.pathname);
    setScreen("hub");
    const state = stateApi.get();
    if (checkpoint === "lesson-final" && !state.story.choices.adi_sami) {
      showToast("Перед итоговой работой тебя ждёт важная встреча ✦", 2200);
      window.setTimeout(() => startScene("adi_sami_foreign_guilt"), 900);
      return;
    }
    if (state.games[gameId]?.completed) {
      showToast(`${gameInfo[gameId]?.name || "Испытание"} завершено. История продолжается ✦`, 2600);
      window.setTimeout(advanceStory, 1300);
    }
    else showToast("Результат сохранён. Ты можешь продолжить позже.");
  }

  document.addEventListener("click", (event) => {
    const gameButton = event.target.closest("[data-launch-game]");
    if (gameButton) { launchGame(gameButton.dataset.launchGame); return; }
    const wardrobeItem = event.target.closest("[data-wardrobe-item]");
    if (wardrobeItem) { selectWardrobeItem(wardrobeItem.dataset.wardrobeItem); return; }
    const wardrobeTabButton = event.target.closest("[data-wardrobe-tab]");
    if (wardrobeTabButton) { wardrobeTab = wardrobeTabButton.dataset.wardrobeTab; renderWardrobe(); return; }
    const errorTabButton = event.target.closest("[data-error-tab]");
    if (errorTabButton) { errorTab = errorTabButton.dataset.errorTab; renderErrors(); return; }
    const screenButton = event.target.closest("[data-open-screen]");
    if (screenButton) {
      if (screenButton.disabled) { showToast("Гардероб откроется после первого урока."); return; }
      setScreen(screenButton.dataset.openScreen); return;
    }
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const actions = {
      home: () => setScreen("start"),
      "back-hub": () => setScreen("hub"),
      "start-story": () => hasStarted(stateApi.get()) ? askReset("full") : advanceStory(),
      "start-demo": startDemo,
      "continue-story": () => setScreen("hub"),
      "advance-story": advanceStory,
      "dialogue-next": nextStoryStep,
      "skip-to-choice": skipToChoice,
      "final-next": nextFinalLine,
      "equip-base": () => { stateApi.equipBase(); renderWardrobe(); showToast("Базовый образ восстановлен."); },
      "new-fate": () => askReset("fate"),
      "continue-final-epilogue": continueFinalEpilogue,
      "finish-final": finishFinal,
    };
    actions[actionButton.dataset.action]?.();
  });

  $("#confirm-purchase").addEventListener("click", confirmPurchase);
  $("#confirm-reset").addEventListener("click", () => {
    if (resetMode === "full") {
      stateApi.resetGameExceptCrystals();
      clearLegacyRunState();
    } else stateApi.resetStory();
    resetDialog.close();
    startScene("mimi_intro");
  });
  purchaseDialog.addEventListener("close", () => { pendingPurchase = null; });
  window.addEventListener("heaven:state", (event) => {
    updateWallets();
    if (activeScreen === "hub") renderHub();
    if (event.detail?.source !== "init" && event.detail?.newlyUnlocked?.length) {
      achievementQueue.push(...event.detail.newlyUnlocked);
      showNextAchievement();
    }
  });

  renderStart();
  document.documentElement.classList.toggle("is-demo", isDemo());
  updateWallets();
  const startupParams = new URLSearchParams(window.location.search);
  const previewScene = startupParams.get("scene");
  const previewScreen = startupParams.get("screen");
  if (previewScene && sceneMap.has(previewScene)) startScene(previewScene);
  else if (previewScreen && screens.has(previewScreen)) setScreen(previewScreen);
  else handleReturnFromGame();
})();
