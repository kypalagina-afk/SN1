(() => {
  "use strict";

  const siteParams = new URLSearchParams(window.location.search);
  const siteMode = siteParams.get("site") === "1";
  const demoMode = siteMode && Boolean(window.HeavenState?.isDemo?.());

  const screens = new Map(
    [...document.querySelectorAll(".screen")].map((screen) => [screen.id.replace("screen-", ""), screen]),
  );
  const toast = document.querySelector("#toast");
  const soundToggle = document.querySelector("#sound-toggle");
  const answerButtons = document.querySelector("#answer-buttons");
  const feedback = document.querySelector("#answer-feedback");
  const wordBefore = document.querySelector("#word-before");
  const letterGap = document.querySelector("#letter-gap");
  const wordAfter = document.querySelector("#word-after");
  const finishDemo = document.querySelector("#finish-demo");
  const classroom = document.querySelector("#screen-classroom");
  const roundLabel = document.querySelector("#round-label");
  const questionProgress = document.querySelector("#question-progress");
  const miniCrystals = document.querySelector("#mini-crystals");
  const continueButton = document.querySelector("#continue-button");
  const continueProgress = document.querySelector("#continue-progress");
  const journeyMap = document.querySelector("#journey-map");
  const routeMini = document.querySelector("#route-mini");
  const comboBadge = document.querySelector("#combo-badge");
  const baseLookButton = document.querySelector("#base-look-button");
  const crystalDisplays = [...document.querySelectorAll("#crystal-count, [data-crystal-mirror]")];
  const crystalReward = document.querySelector("#crystal-reward");
  const finalCrystalReward = document.querySelector("#final-crystal-reward");
  const finalPanel = document.querySelector(".final-panel");
  const finalRowsElement = document.querySelector("#final-rows");
  const finalFeedback = document.querySelector("#final-feedback");
  const checkFinalButton = document.querySelector("#check-final");
  const finishFinalButton = document.querySelector("#finish-final");
  const wardrobeItems = document.querySelector("#wardrobe-items");
  const wardrobeSelection = document.querySelector("#wardrobe-selection");
  const wardrobeCaption = document.querySelector("#wardrobe-caption");
  const wardrobeTabs = [...document.querySelectorAll("[data-wardrobe-tab]")];
  const mainVikiBase = document.querySelector("#main-viki-base");
  const mainVikiLook = document.querySelector("#main-viki-look");
  const mainVikiWings = document.querySelector("#main-viki-wings");
  const wardrobeVikiBase = document.querySelector("#wardrobe-viki-base");
  const wardrobeVikiLook = document.querySelector("#wardrobe-viki-look");
  const wardrobeVikiWings = document.querySelector("#wardrobe-viki-wings");
  const lessonVikiBase = document.querySelector("#lesson-viki-base");
  const lessonVikiLook = document.querySelector("#lesson-viki-look");
  const lessonVikiWings = document.querySelector("#lesson-viki-wings");
  const taskCard = document.querySelector(".task-card");
  const errorsTitle = document.querySelector("#errors-title");
  const errorsSummary = document.querySelector("#errors-summary");
  const errorsList = document.querySelector("#errors-list");
  const repeatErrorsButton = document.querySelector("#repeat-errors");
  const purchaseDialog = document.querySelector("#purchase-dialog");
  const purchasePreview = document.querySelector("#purchase-preview");
  const purchaseName = document.querySelector("#purchase-name");
  const purchasePrice = document.querySelector("#purchase-price");
  const lessonLoading = document.querySelector("#lesson-loading");
  const lessonLoadingText = document.querySelector("#lesson-loading-text");
  const lessonLoadingRetry = document.querySelector("#lesson-loading-retry");

  const wardrobe = {
    looks: [
      {
        id: "white-gold",
        price: 55,
        name: "Оголённая сталь",
        src: "assets/characters/viki1/ChatGPT Image 10 авг. 2026 г., 23_38_25 (1).png",
      },
      {
        id: "fire",
        price: 125,
        name: "Жерло вулкана",
        src: "assets/characters/viki1/ChatGPT Image 10 авг. 2026 г., 23_38_26 (2).png",
      },
      {
        id: "storm",
        price: 80,
        name: "Спокойное море",
        src: "assets/characters/viki1/ChatGPT Image 10 авг. 2026 г., 23_38_27 (3).png",
      },
      {
        id: "dark-compass",
        price: 105,
        name: "Дева гнева",
        src: "assets/characters/viki1/ChatGPT Image 10 авг. 2026 г., 23_38_27 (4).png",
      },
      {
        id: "silver-stars",
        price: 160,
        name: "Звёздное сияние",
        src: "assets/characters/viki1/ChatGPT Image 10 авг. 2026 г., 23_41_32.png",
      },
    ],
    wings: [
      {
        id: "silver-angel",
        price: 45,
        name: "Серебряные ангельские",
        src: "assets/characters/viki/v2/wings/wings-silver-angel.png",
      },
      {
        id: "black-moon",
        price: 70,
        name: "Чёрная луна",
        src: "assets/characters/viki/v2/wings/wings-black-moon.png",
      },
      {
        id: "balance",
        price: 95,
        name: "Равновесие",
        src: "assets/characters/viki/v2/wings/wings-light-dark.png",
      },
      {
        id: "gold-guardians",
        price: 130,
        name: "Золотые стражи",
        src: "assets/characters/viki/v2/wings/wings-gold-dragon.png",
      },
      {
        id: "ice-fire",
        price: 180,
        name: "Лёд и пламя",
        src: "assets/characters/viki/v2/wings/wings-ice-fire-phoenix.png",
      },
    ],
  };

  const questionBank = [
    { before: "Избирательная к", after: "мпания", choices: ["а", "о"], correct: "а", explanation: "Избирательная кампания — комплекс мероприятий." },
    { before: "Военная к", after: "мпания 1812 г.", choices: ["а", "о"], correct: "а", explanation: "Военная кампания — действия, связанные с войной." },
    { before: "Акционерная к", after: "мпания", choices: ["а", "о"], correct: "о", explanation: "Компания — организация или объединение людей." },
    { before: "Заск", after: "чи на вокзал", choices: ["а", "о"], correct: "о", explanation: "Заскочить — совершить действие один раз." },
    { before: "Проск", after: "чи на коне", choices: ["а", "о"], correct: "а", explanation: "Проскакать — от слова «скакать»: движение продолжается некоторое время." },
    { before: "Заск", after: "чи по комнате", choices: ["а", "о"], correct: "а", explanation: "Заскакать — начать скакать, совершать действие много раз." },
    { before: "Проск", after: "чи незаметно", choices: ["а", "о"], correct: "о", explanation: "Проскочить — совершить действие один раз." },
    { before: "Ст", after: "чать клинья юбки", choices: ["а", "о"], correct: "а", explanation: "Стачать — значит сшить; проверочное слово «стачка»." },
    { before: "Доск", after: "нально", choices: ["а", "о"], correct: "о", explanation: "«Досконально» — словарное слово: очень внимательно, глубоко." },
    { before: "Утр", after: "мбовать", choices: ["а", "о"], correct: "а", explanation: "«Утрамбовать» — словарное слово; в нём нет «тромба»." },
    { before: "Нав", after: "ждение", choices: ["а", "о"], correct: "а", explanation: "«Наваждение» — словарное слово." },
    { before: "Кошка ок", after: "тилась", choices: ["а", "о"], correct: "о", explanation: "Проверочное слово — «кот»." },
    { before: "Ижд", after: "венец", choices: ["и", "е"], correct: "и", explanation: "«Иждивенец» — словарное слово: и ждИ венец." },
    { before: "См", after: "тение", choices: ["и", "е", "я"], correct: "я", explanation: "Смятение: мЯтые чувства, сумЯтица." },
    { before: "Д", after: "виденды", choices: ["и", "е"], correct: "и", explanation: "«Дивиденды» — словарное слово." },
    { before: "Поч", after: "татели таланта", choices: ["и", "е"], correct: "и", explanation: "В корне ЧЕТ–ЧИТ пишется И, если после корня есть суффикс А." },
    { before: "Выст", after: "лка", choices: ["и", "е"], correct: "и", explanation: "«Выстилка» образовано от слова «выстилать» и является исключением." },
    { before: "Прор", after: "дить всходы", choices: ["е", "я"], correct: "е", explanation: "Проредить — сделать всходы реже." },
    { before: "Прист", after: "жной конь", choices: ["и", "е", "я"], correct: "я", explanation: "Пристяжной — от слов «стяжка», «пристяжка»." },
    { before: "Т", after: "снёный переплёт", choices: ["и", "е"], correct: "и", explanation: "Тиснёный — от слов «оттиск», «тиск»." },
    { before: "Экстр", after: "мальный", choices: ["и", "е"], correct: "е", explanation: "«Экстремальный» — словарное слово; его нельзя проверять словом «экстрим»." },
    { before: "Ст", after: "пендия", choices: ["и", "е"], correct: "и", explanation: "«Стипендия» — словарное слово: деньги за Интеллект." },
  ];

  const finalExamRows = [
    {
      correctRow: true,
      words: [
        { before: "разр", after: "жённый воздух", correct: ["е"], note: "Разрежённый — от слова «редкий»: воздух стал реже." },
        { before: "пол", after: "мический", correct: ["е"], note: "Полемический — словарное слово, образованное от «полемика»." },
        { before: "прор", after: "дить всходы", correct: ["е"], note: "Проредить — сделать всходы реже." },
      ],
    },
    {
      correctRow: true,
      words: [
        { before: "старый углеж", after: "г", correct: ["о"], note: "Углежог — тот, кто выжигает уголь." },
        { before: "совершить подж", after: "г", correct: ["о"], note: "Поджог — существительное, называющее действие." },
        { before: "об", after: "няние", correct: ["о"], note: "Обоняние — способность различать запахи; написание нужно запомнить." },
      ],
    },
    {
      correctRow: false,
      words: [
        { before: "он подж", after: "г дом", correct: ["е", "ё"], displayCorrect: "ё", note: "Поджёг — форма глагола «поджечь»." },
        { before: "просв", after: "щение", correct: ["е"], note: "Просвещение связано со словами «свет» и «просветить»." },
        { before: "взошла оз", after: "мь", correct: ["и"], note: "Озимь — озимые посевы; написание нужно запомнить." },
      ],
    },
    {
      correctRow: true,
      words: [
        { before: "об", after: "яние", correct: ["а"], note: "Обаяние — привлекательность; не путай с обонянием." },
        { before: "посевная к", after: "мпания", correct: ["а"], note: "Кампания — комплекс мероприятий: посевная, военная, избирательная." },
        { before: "г", after: "ревой дым", correct: ["а"], note: "Гаревой — от слова «гарь»." },
      ],
    },
    {
      correctRow: true,
      words: [
        { before: "разр", after: "женный телефон", correct: ["я"], note: "Разряженный — от слова «разряд»: заряд закончился." },
        { before: "неув", after: "дающий", correct: ["я"], note: "Неувядающий — от глагола «увядать»." },
        { before: "посв", after: "щение в студенты", correct: ["я"], note: "Посвящение — от глагола «посвятить»." },
      ],
    },
  ];

  let currentScreen = null;
  let toastTimer = 0;
  let wrongAttempt = false;
  let cardFinished = false;
  let trialActive = false;
  let finalActive = false;
  let currentQuestionIndex = 0;
  let trialQuestions = [];
  let finalRewardGranted = false;
  let trialMode = "standard";
  let errorFilter = "all";
  let errorRecords = [];
  let pendingPurchase = null;
  let comboCount = 0;
  let currentWrongAnswers = [];
  let runMistakeIds = new Set();
  let reactionTimer = 0;
  const trialProgressKey = "wardrobe.viki.trial-progress";

  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Локальный file://-режим некоторых браузеров может запрещать хранилище.
    }
  }

  function removePreference(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // В локальном file://-режиме хранилище иногда недоступно.
    }
  }

  function readOwnedCollection(key) {
    try {
      const value = JSON.parse(readPreference(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  const preferences = {
    soundEnabled: readPreference("wardrobe.prototype.sound") !== "off",
    look: readPreference("wardrobe.viki.look") || "white-gold",
    wings: readPreference("wardrobe.viki.wings") || "silver-angel",
    customized: readPreference("wardrobe.viki.customized") === "yes",
    wingsSelected: readPreference("wardrobe.viki.wings-selected") === "yes",
    crystals: siteMode
      ? Math.max(demoMode ? 999 : 0, Number(window.HeavenBridge?.getCrystals?.()) || 0)
      : Number.parseInt(readPreference("wardrobe.viki.crystals") || "0", 10) || 0,
  };

  const ownedWardrobe = {
    looks: new Set(readOwnedCollection("wardrobe.viki.owned-looks")),
    wings: new Set(readOwnedCollection("wardrobe.viki.owned-wings")),
  };

  errorRecords = readOwnedCollection("wardrobe.viki.errors").filter(
    (record) => record && typeof record.before === "string" && typeof record.after === "string",
  );

  if (preferences.customized && !ownedWardrobe.looks.has(preferences.look)) {
    preferences.customized = false;
  }
  if (preferences.wingsSelected && !ownedWardrobe.wings.has(preferences.wings)) {
    preferences.wingsSelected = false;
  }

  if (!window.HeavenAssetLoader || !window.LESSON_ASSETS || !window.LESSON_ASSET_BUNDLES) {
    lessonLoadingText.textContent = "Не удалось подключить загрузчик ресурсов.";
    throw new Error("Lesson asset loader is unavailable");
  }

  const lessonBundles = window.LESSON_ASSET_BUNDLES;
  const assetEntries = new Map(Object.values(window.LESSON_ASSETS).map((entry) => [entry.url, entry]));
  let warmingBundle = null;
  let retryResolver = null;

  function showLoadingOverlay() {
    lessonLoading.hidden = false;
    lessonLoading.classList.add("screen--active");
  }

  function hideLoadingOverlay() {
    lessonLoading.classList.remove("screen--active");
    lessonLoading.hidden = true;
    lessonLoadingRetry.hidden = true;
  }

  const loadingScreen = window.HeavenAssetLoader.createLoadingScreen({
    element: lessonLoading,
    textElement: lessonLoadingText,
    show: showLoadingOverlay,
    defaultText: "Собираем энергию…",
  });
  const assetLoader = window.HeavenAssetLoader.create({ bundles: lessonBundles, screen: loadingScreen });

  lessonLoadingRetry.addEventListener("click", () => {
    const resolve = retryResolver;
    retryResolver = null;
    lessonLoadingRetry.hidden = true;
    resolve?.();
  });

  async function ensureLessonBundle(name) {
    if (assetLoader.isReady(name)) return;
    while (!assetLoader.isReady(name)) {
      try {
        await assetLoader.ensure(name, { message: "Собираем энергию…" });
      } catch (error) {
        console.error(error);
        showLoadingOverlay();
        lessonLoadingText.textContent = "Не удалось загрузить ресурсы. Проверь соединение и попробуй снова.";
        lessonLoadingRetry.hidden = false;
        await new Promise((resolve) => { retryResolver = resolve; });
      }
    }
    hideLoadingOverlay();
    if (warmingBundle === name) warmingBundle = null;
  }

  function warmNextLessonBundle(name) {
    if (!name || assetLoader.isReady(name)) return;
    if (warmingBundle && warmingBundle !== name) return;
    warmingBundle = name;
    assetLoader.warm(name).finally(() => {
      if (warmingBundle === name) warmingBundle = null;
    });
  }

  let wardrobeTab = "looks";

  function selectedItem(category) {
    const selectedId = preferences[category === "looks" ? "look" : "wings"];
    return wardrobe[category].find((item) => item.id === selectedId) || wardrobe[category][0];
  }

  function currentVikiEntries() {
    if (!preferences.customized) return [window.LESSON_ASSETS.baseViki];
    const entries = [assetEntries.get(selectedItem("looks").src)];
    if (preferences.wingsSelected) entries.push(assetEntries.get(selectedItem("wings").src));
    return entries.filter(Boolean);
  }

  function vikiBundleName(prefix, coreBundle) {
    const key = preferences.customized
      ? `${preferences.look}-${preferences.wingsSelected ? preferences.wings : "no-wings"}`
      : "base";
    const name = `${prefix}-${key}`;
    if (!lessonBundles[name]) lessonBundles[name] = [...lessonBundles[coreBundle], ...currentVikiEntries()];
    return name;
  }

  function wardrobeBundleName(tab = wardrobeTab) {
    const key = preferences.customized
      ? `${preferences.look}-${preferences.wingsSelected ? preferences.wings : "no-wings"}`
      : "base";
    const name = `lesson-wardrobe-${tab}-${key}`;
    if (!lessonBundles[name]) {
      lessonBundles[name] = [
        ...lessonBundles["lesson-wardrobe-core"],
        ...lessonBundles[`lesson-wardrobe-${tab}`],
        ...currentVikiEntries(),
      ];
    }
    return name;
  }

  function bundleForScreen(name) {
    return {
      start: "lesson-start",
      main: vikiBundleName("lesson-hall", "lesson-hall-core"),
      intro: "lesson-intro",
      classroom: vikiBundleName("lesson-classroom", "lesson-classroom-core"),
      wardrobe: wardrobeBundleName(),
      final: "lesson-final",
      errors: "lesson-errors",
    }[name];
  }

  function updateViki(scope = currentScreen ? screens.get(currentScreen) : null) {
    const look = selectedItem("looks");
    const wings = selectedItem("wings");
    const showBase = !preferences.customized;
    const showWings = !showBase && preferences.wingsSelected;
    const inScope = (image) => image && (!scope || scope.contains(image));

    [mainVikiBase, wardrobeVikiBase, lessonVikiBase].filter(inScope).forEach((image) => {
      image.hidden = !showBase;
      if (showBase) image.src = window.LESSON_ASSETS.baseViki.url;
      else image.removeAttribute("src");
    });

    [mainVikiLook, wardrobeVikiLook, lessonVikiLook].filter(inScope).forEach((image) => {
      image.alt = `Вики: ${look.name}`;
      image.hidden = showBase;
      if (!showBase) image.src = look.src;
      else image.removeAttribute("src");
    });
    [mainVikiWings, wardrobeVikiWings, lessonVikiWings].filter(inScope).forEach((image) => {
      image.dataset.wingId = wings.id;
      image.hidden = !showWings;
      if (showWings) image.src = wings.src;
      else image.removeAttribute("src");
    });

    wardrobeCaption.textContent = showBase ? "Базовый образ Вики" : showWings ? `${look.name} · ${wings.name}` : look.name;
    wardrobeSelection.textContent = showBase
      ? "Надето: базовое сатиновое платье + серые крылья"
      : showWings
        ? `Надето: ${look.name} + ${wings.name}`
        : `Надето: ${look.name} · крылья пока не выбраны`;
    baseLookButton.setAttribute("aria-pressed", String(showBase));
    baseLookButton.classList.toggle("is-selected", showBase);
  }

  function updateCrystalBalance() {
    crystalDisplays.forEach((display) => {
      display.textContent = demoMode ? "999+" : String(preferences.crystals);
    });
  }

  function showCrystalReward(amount, target = crystalReward) {
    if (!target) return;
    target.textContent = `+${amount}`;
    target.classList.remove("is-showing");
    void target.offsetWidth;
    target.classList.add("is-showing");
  }

  function saveOwnedWardrobe(category) {
    savePreference(`wardrobe.viki.owned-${category}`, JSON.stringify([...ownedWardrobe[category]]));
  }

  function renderWardrobe() {
    const selectionKey = wardrobeTab === "looks" ? "look" : "wings";
    wardrobeItems.replaceChildren(
      ...wardrobe[wardrobeTab].map((item) => {
        const button = document.createElement("button");
        const image = document.createElement("img");
        const label = document.createElement("span");
        const status = document.createElement("span");
        const lock = document.createElement("span");
        const priceIcon = document.createElement("img");
        const owned = ownedWardrobe[wardrobeTab].has(item.id);
        const selected = selectionKey === "look"
          ? preferences.customized && preferences.look === item.id
          : preferences.wingsSelected && preferences.wings === item.id;

        button.type = "button";
        button.className = `wardrobe-item${selected ? " is-selected" : ""}${owned ? " is-owned" : " is-locked"}`;
        button.dataset.wardrobeItem = item.id;
        button.setAttribute("aria-pressed", String(selected));
        button.setAttribute("aria-label", owned ? `${item.name}, открыто` : `${item.name}, купить за ${item.price} кристаллов`);
        image.src = item.src;
        image.alt = "";
        image.className = "wardrobe-item__image";
        label.textContent = item.name;
        label.className = "wardrobe-item__name";
        status.className = "wardrobe-item__status";
        lock.className = "wardrobe-item__lock";
        lock.setAttribute("aria-hidden", "true");
        priceIcon.src = "assets/ui/crystal-gem-alpha-v1.png";
        priceIcon.alt = "";
        priceIcon.className = "wardrobe-item__price-icon";
        if (owned) {
          status.textContent = "Открыто";
        } else {
          const value = document.createElement("strong");
          value.textContent = String(item.price);
          status.append(priceIcon, value);
        }
        button.append(image, lock, label, status);
        return button;
      }),
    );

    wardrobeTabs.forEach((tab) => {
      const active = tab.dataset.wardrobeTab === wardrobeTab;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    wardrobeItems.setAttribute("aria-labelledby", wardrobeTab === "looks" ? "tab-looks" : "tab-wings");
  }

  function selectWardrobeItem(id) {
    const item = wardrobe[wardrobeTab].find((candidate) => candidate.id === id);
    if (!item) return;

    if (!ownedWardrobe[wardrobeTab].has(id)) {
      if (preferences.crystals < item.price) {
        const missing = item.price - preferences.crystals;
        showToast(`Не хватает ${missing} кристаллов. Заработай их в испытании.`);
        return;
      }
      openPurchaseDialog(wardrobeTab, item);
      return;
    }

    equipWardrobeItem(wardrobeTab, item);
  }

  function equipWardrobeItem(category, item) {
    const selectionKey = category === "looks" ? "look" : "wings";

    preferences[selectionKey] = item.id;
    savePreference(`wardrobe.viki.${selectionKey}`, item.id);
    if (selectionKey === "look") {
      preferences.customized = true;
      savePreference("wardrobe.viki.customized", "yes");
    } else {
      preferences.wingsSelected = true;
      savePreference("wardrobe.viki.wings-selected", "yes");
    }
    window.HeavenState?.equip?.(category, item.id);
    updateViki();
    renderWardrobe();
  }

  function openPurchaseDialog(category, item) {
    pendingPurchase = { category, item };
    purchasePreview.src = item.src;
    purchasePreview.alt = item.name;
    purchaseName.textContent = item.name;
    purchasePrice.textContent = String(item.price);
    if (typeof purchaseDialog.showModal === "function") purchaseDialog.showModal();
    else purchaseDialog.setAttribute("open", "");
  }

  function closePurchaseDialog() {
    pendingPurchase = null;
    if (typeof purchaseDialog.close === "function") purchaseDialog.close();
    else purchaseDialog.removeAttribute("open");
  }

  function confirmPurchase() {
    if (!pendingPurchase) return;
    const { category, item } = pendingPurchase;
    if (ownedWardrobe[category].has(item.id)) {
      closePurchaseDialog();
      equipWardrobeItem(category, item);
      return;
    }
    if (preferences.crystals < item.price) {
      closePurchaseDialog();
      showToast("Баланс изменился — кристаллов для покупки уже не хватает.");
      return;
    }

    if (!demoMode) {
      const purchase = window.HeavenState?.purchase?.(category, item.id, item.price);
      if (purchase && !purchase.ok) {
        closePurchaseDialog();
        showToast(purchase.reason === "crystals" ? "Баланс изменился — кристаллов для покупки уже не хватает." : "Покупка не выполнена.");
        return;
      }
      preferences.crystals = purchase?.state?.crystals ?? preferences.crystals - item.price;
    }
    ownedWardrobe[category].add(item.id);
    saveOwnedWardrobe(category);
    savePreference("wardrobe.viki.crystals", String(preferences.crystals));
    if (!window.HeavenState?.purchase) window.HeavenBridge?.setCrystals(preferences.crystals);
    updateCrystalBalance();
    closePurchaseDialog();
    equipWardrobeItem(category, item);
    playVikiReaction("purchase");
    showToast(`${item.name} добавлен в гардероб.`);
  }

  function selectBaseLook() {
    preferences.customized = false;
    preferences.wingsSelected = false;
    savePreference("wardrobe.viki.customized", "no");
    savePreference("wardrobe.viki.wings-selected", "no");
    window.HeavenState?.equipBase?.();
    updateViki();
    renderWardrobe();
    showToast("Базовый образ Вики восстановлен.");
  }

  async function prepareScreen(name) {
    const bundle = bundleForScreen(name);
    if (bundle) await ensureLessonBundle(bundle);
    const screen = screens.get(name);
    if (!screen) return;
    assetLoader.hydrate(screen);
    if (["main", "wardrobe", "classroom"].includes(name)) updateViki(screen);
    if (name === "wardrobe") {
      assetLoader.hydrate(purchaseDialog);
      renderWardrobe();
    }
    if (name === "errors") renderErrors();
  }

  async function openLessonScreen(name, { warm } = {}) {
    await prepareScreen(name);
    setScreen(name);
    if (warm) warmNextLessonBundle(typeof warm === "function" ? warm() : warm);
  }

  async function openWardrobeTab(tab) {
    wardrobeTab = tab;
    await ensureLessonBundle(wardrobeBundleName(tab));
    updateViki(screens.get("wardrobe"));
    renderWardrobe();
  }

  async function revealInitialScreen(name, { warm } = {}) {
    await prepareScreen(name);
    const next = screens.get(name);
    next.hidden = false;
    next.classList.add("is-active");
    currentScreen = name;
    document.title = name === "start" ? "Гардероб" : `Гардероб — ${screenTitle(name)}`;
    hideLoadingOverlay();
    if (warm) warmNextLessonBundle(typeof warm === "function" ? warm() : warm);
  }

  function setScreen(name) {
    const next = screens.get(name);
    if (!next || name === currentScreen) return;

    const active = screens.get(currentScreen);
    next.hidden = false;
    requestAnimationFrame(() => {
      active?.classList.remove("is-active");
      next.classList.add("is-active");
    });

    window.setTimeout(() => {
      if (active && active !== next) active.hidden = true;
    }, 520);

    currentScreen = name;
    document.title = name === "start" ? "Гардероб" : `Гардероб — ${screenTitle(name)}`;
  }

  function screenTitle(name) {
    return {
      main: "Главный экран",
      wardrobe: "Гардероб",
      intro: "Испытание",
      classroom: "Учебный класс",
      final: "Итоговое испытание",
      errors: "Мои ошибки",
    }[name] ?? "Гардероб";
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function saveErrors() {
    savePreference("wardrobe.viki.errors", JSON.stringify(errorRecords));
    window.HeavenBridge?.recordErrors(errorRecords);
  }

  function questionId(question) {
    return `${question.before}__${question.after}`;
  }

  function recordError(question, wrongAnswer) {
    const id = questionId(question);
    if (trialMode === "standard") runMistakeIds.add(id);
    let record = errorRecords.find((item) => item.id === id);
    if (!record) {
      record = {
        id,
        before: question.before,
        after: question.after,
        correct: question.correct,
        choices: [...question.choices],
        explanation: question.explanation,
        attempts: 0,
        wrongAnswers: [],
        needsReview: true,
        reviewed: false,
      };
      errorRecords.unshift(record);
    }
    record.attempts = Number(record.attempts || 0) + 1;
    record.wrongAnswers = [...new Set([...(record.wrongAnswers || []), wrongAnswer])];
    record.needsReview = true;
    record.reviewed = false;
    saveErrors();
  }

  function renderErrors() {
    const visible = errorRecords.filter((record) => {
      if (errorFilter === "needs") return record.needsReview !== false;
      if (errorFilter === "reviewed") return record.reviewed === true;
      return true;
    });
    const needsCount = errorRecords.filter((record) => record.needsReview !== false).length;

    errorsTitle.textContent = errorRecords.length ? "Слова для повторения" : "Здесь пока тихо";
    errorsSummary.textContent = errorRecords.length
      ? `В хранилище: ${errorRecords.length}. Сейчас стоит повторить: ${needsCount}. Каждая карточка хранит правильное написание и объяснение.`
      : "Здесь появятся все слова, в которых была допущена ошибка — даже если затем ответ исправлен.";
    repeatErrorsButton.disabled = needsCount === 0;

    document.querySelectorAll("[data-error-filter]").forEach((button) => {
      button.classList.toggle("is-selected", button.dataset.errorFilter === errorFilter);
      const count = button.dataset.errorFilter === "all"
        ? errorRecords.length
        : button.dataset.errorFilter === "needs"
          ? needsCount
          : errorRecords.filter((record) => record.reviewed === true).length;
      button.textContent = `${button.dataset.errorFilter === "all" ? "Все" : button.dataset.errorFilter === "needs" ? "Требуют повторения" : "Повторены"} · ${count}`;
    });

    errorsList.replaceChildren(
      ...visible.map((record) => {
        const card = document.createElement("article");
        const word = document.createElement("h3");
        const correct = document.createElement("span");
        const answerLine = document.createElement("p");
        const wrong = document.createElement("span");
        const explanation = document.createElement("div");
        const explanationLabel = document.createElement("strong");
        const explanationText = document.createElement("p");
        const meta = document.createElement("div");
        const status = document.createElement("span");
        const attempts = document.createElement("span");
        card.className = `memory-card${record.reviewed ? " is-reviewed" : ""}`;
        correct.className = "memory-card__correct";
        correct.textContent = String(record.correct);
        wrong.className = "memory-card__wrong";
        wrong.textContent = (record.wrongAnswers || []).join(", ").toLocaleUpperCase("ru-RU") || "?";
        word.append(record.before, correct, record.after);
        answerLine.className = "memory-card__answer";
        answerLine.append("Твой ответ: ", wrong);
        explanation.className = "memory-card__explanation";
        explanationLabel.textContent = "Почему так";
        explanationText.textContent = record.explanation;
        explanation.append(explanationLabel, explanationText);
        meta.className = "memory-card__meta";
        status.textContent = record.reviewed ? "Повторено" : "Нужно повторить";
        attempts.textContent = `Ошибок: ${record.attempts || 1}`;
        meta.append(status, attempts);
        card.append(word, answerLine, explanation, meta);
        return card;
      }),
    );

    if (!visible.length && errorRecords.length) {
      const empty = document.createElement("p");
      empty.className = "errors-list__empty";
      empty.textContent = "В этой части хранилища пока пусто.";
      errorsList.append(empty);
    }
  }

  async function repeatErrors() {
    const questions = errorRecords
      .filter((record) => record.needsReview !== false)
      .map((record) => ({
        before: record.before,
        after: record.after,
        correct: record.correct,
        choices: Array.isArray(record.choices) && record.choices.length
          ? record.choices
          : [...new Set([...(record.wrongAnswers || []), record.correct])],
        explanation: record.explanation,
        memoryId: record.id,
      }));
    if (!questions.length) {
      showToast("Все воспоминания уже повторены.");
      return;
    }
    await prepareScreen("classroom");
    startTrial(questions);
    setScreen("classroom");
  }

  function updateSoundButton() {
    soundToggle.setAttribute("aria-pressed", String(preferences.soundEnabled));
    soundToggle.setAttribute("aria-label", preferences.soundEnabled ? "Выключить звуки" : "Включить звуки");
    soundToggle.querySelector("span").textContent = preferences.soundEnabled ? "♪" : "×";
  }

  function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function savedFinalInputs() {
    return {
      letters: [...finalRowsElement.querySelectorAll("select")].map((select) => select.value),
      rows: [...finalRowsElement.querySelectorAll("[data-final-row-choice]")].map((checkbox) => checkbox.checked),
    };
  }

  function saveTrialProgress() {
    if (trialMode !== "standard" || (!trialActive && !finalActive)) return;
    const stage = finalActive ? "final" : "cards";
    savePreference(trialProgressKey, JSON.stringify({
      version: 1,
      stage,
      questions: trialQuestions,
      currentQuestionIndex,
      cardFinished,
      wrongAttempt,
      wrongAnswers: currentWrongAnswers,
      comboCount,
      runMistakeIds: [...runMistakeIds],
      finalInputs: stage === "final" ? savedFinalInputs() : null,
    }));
    syncContinuationUI();
  }

  function clearTrialProgress() {
    removePreference(trialProgressKey);
    syncContinuationUI();
  }

  function readTrialProgress() {
    try {
      const value = JSON.parse(readPreference(trialProgressKey) || "null");
      if (!value || value.version !== 1) return null;
      if (!Array.isArray(value.questions) || value.questions.length !== 15) return null;
      if (!value.questions.every((question) => question && typeof question.before === "string" && Array.isArray(question.choices))) return null;
      if (!Number.isInteger(value.currentQuestionIndex) || value.currentQuestionIndex < 0 || value.currentQuestionIndex >= value.questions.length) return null;
      if (value.stage !== "cards" && value.stage !== "final") return null;
      return value;
    } catch {
      return null;
    }
  }

  function syncContinuationUI() {
    const progress = readTrialProgress();
    continueButton.hidden = !progress;
    if (!progress) return;
    if (progress.stage === "final") {
      continueButton.querySelector("span").textContent = "Продолжить испытание";
      continueProgress.textContent = "Небесные врата · итоговое задание";
      return;
    }
    const round = Math.floor(progress.currentQuestionIndex / 5) + 1;
    continueButton.querySelector("span").textContent = "Продолжить испытание";
    continueProgress.textContent = `Раунд ${round} · ${progress.currentQuestionIndex + 1} из ${progress.questions.length}`;
  }

  function updateRouteProgress(step = finalActive ? 3 : Math.min(2, Math.floor(currentQuestionIndex / 5))) {
    const applyState = (element, index) => {
      element.classList.toggle("is-complete", index < step);
      element.classList.toggle("is-current", index === step);
    };
    journeyMap?.querySelectorAll("[data-route-step]").forEach((element, index) => applyState(element, index));
    routeMini?.querySelectorAll("[data-mini-route]").forEach((element, index) => applyState(element, index));
    routeMini?.querySelectorAll("i").forEach((line, index) => line.classList.toggle("is-complete", index < step));
  }

  function updateComboBadge() {
    if (!comboBadge) return;
    comboBadge.hidden = comboCount < 2;
    comboBadge.classList.toggle("is-blazing", comboCount >= 4);
    comboBadge.querySelector("strong").textContent = `Серия ×${comboCount}`;
  }

  function playVikiReaction(type) {
    window.clearTimeout(reactionTimer);
    const screen = screens.get(currentScreen);
    const stack = screen?.querySelector(".viki-stack");
    if (!stack) return;
    stack.classList.remove("is-reacting-correct", "is-reacting-error", "is-reacting-purchase", "is-reacting-victory");
    void stack.offsetWidth;
    stack.classList.add(`is-reacting-${type}`);
    reactionTimer = window.setTimeout(() => stack.classList.remove(`is-reacting-${type}`), type === "victory" ? 2400 : 1400);
  }

  function restoreAnsweredCard(question) {
    const correctButton = answerButtons.querySelector(`[data-answer="${question.correct}"]`);
    if (cardFinished) {
      letterGap.textContent = question.correct;
      correctButton?.classList.add("is-correct");
      answerButtons.querySelectorAll("button").forEach((button) => { button.disabled = true; });
      feedback.className = "answer-feedback is-visible";
      feedback.innerHTML = `<strong>Ответ сохранён.</strong><br>${question.explanation}`;
      finishDemo.classList.add("is-visible");
      finishDemo.disabled = false;
      finishDemo.setAttribute("aria-hidden", "false");
      return;
    }
    if (wrongAttempt) {
      currentWrongAnswers.forEach((answer) => {
        const button = answerButtons.querySelector(`[data-answer="${answer}"]`);
        button?.classList.add("is-wrong");
        if (button) button.disabled = true;
      });
      feedback.className = "answer-feedback is-error is-visible";
      feedback.innerHTML = `<strong>Правильный ответ: ${question.correct.toLocaleUpperCase("ru-RU")}.</strong><br>${question.explanation} Теперь выбери верную букву.`;
    }
  }

  function restoreTrialProgress() {
    const progress = readTrialProgress();
    if (!progress) {
      syncContinuationUI();
      updateRouteProgress(0);
      return false;
    }
    trialMode = "standard";
    trialQuestions = progress.questions;
    currentQuestionIndex = progress.currentQuestionIndex;
    comboCount = Math.max(0, Number(progress.comboCount) || 0);
    runMistakeIds = new Set(Array.isArray(progress.runMistakeIds) ? progress.runMistakeIds : []);
    trialActive = progress.stage === "cards";
    finalActive = progress.stage === "final";
    if (trialActive) {
      const savedFinished = progress.cardFinished === true;
      const savedWrong = progress.wrongAttempt === true;
      const savedWrongAnswers = Array.isArray(progress.wrongAnswers) ? progress.wrongAnswers : [];
      renderQuestion();
      cardFinished = savedFinished;
      wrongAttempt = savedWrong;
      currentWrongAnswers = savedWrongAnswers;
      restoreAnsweredCard(trialQuestions[currentQuestionIndex]);
    } else {
      renderFinalExam();
      const inputs = progress.finalInputs || {};
      [...finalRowsElement.querySelectorAll("select")].forEach((select, index) => { select.value = inputs.letters?.[index] || ""; });
      [...finalRowsElement.querySelectorAll("[data-final-row-choice]")].forEach((checkbox, index) => { checkbox.checked = inputs.rows?.[index] === true; });
      updateFinalAvailability();
    }
    updateComboBadge();
    updateRouteProgress();
    syncContinuationUI();
    return true;
  }

  function startTrial(reviewQuestions = null) {
    trialMode = reviewQuestions ? "errors" : "standard";
    trialQuestions = reviewQuestions ? [...reviewQuestions] : shuffle(questionBank).slice(0, 15);
    currentQuestionIndex = 0;
    trialActive = true;
    finalActive = false;
    comboCount = 0;
    currentWrongAnswers = [];
    if (!reviewQuestions) runMistakeIds = new Set();
    renderQuestion();
    if (trialMode === "standard") saveTrialProgress();
  }

  function renderQuestion() {
    const question = trialQuestions[currentQuestionIndex];
    if (!question) return;

    wrongAttempt = false;
    cardFinished = false;
    currentWrongAnswers = [];
    taskCard.classList.remove("is-refreshing");
    void taskCard.offsetWidth;
    taskCard.classList.add("is-refreshing");
    wordBefore.textContent = question.before;
    letterGap.textContent = "_";
    wordAfter.textContent = question.after;
    feedback.className = "answer-feedback is-placeholder is-visible";
    feedback.textContent = "После ответа здесь появится объяснение.";
    finishDemo.classList.remove("is-visible");
    finishDemo.disabled = true;
    finishDemo.setAttribute("aria-hidden", "true");
    finishDemo.textContent = demoMode ? "Завершить испытание" : currentQuestionIndex === trialQuestions.length - 1
      ? trialMode === "errors" ? "Завершить повторение" : "К итоговому заданию"
      : "Следующее задание";
    classroom.classList.remove("is-shaking");
    answerButtons.replaceChildren(
      ...question.choices.map((choice) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.answer = choice;
        button.textContent = choice.toLocaleUpperCase("ru-RU");
        return button;
      }),
    );
    answerButtons.style.setProperty("--answer-count", String(question.choices.length));

    const roundNumber = Math.floor(currentQuestionIndex / 5) + 1;
    const positionInRound = currentQuestionIndex % 5;
    roundLabel.textContent = trialMode === "errors" ? "Повторение" : `Раунд ${roundNumber}`;
    questionProgress.textContent = `${currentQuestionIndex + 1} из ${trialQuestions.length}`;
    miniCrystals.replaceChildren(
      ...Array.from({ length: 5 }, (_, index) => {
        const marker = document.createElement("span");
        marker.textContent = "◆";
        if (index < positionInRound) marker.className = "is-complete";
        if (index === positionInRound) marker.className = "is-current";
        return marker;
      }),
    );
    updateComboBadge();
    updateRouteProgress();
  }

  function answerCard(answer, button) {
    if (cardFinished) return;
    const question = trialQuestions[currentQuestionIndex];
    if (!question) return;

    if (answer !== question.correct) {
      wrongAttempt = true;
      comboCount = 0;
      currentWrongAnswers = [...new Set([...currentWrongAnswers, answer])];
      recordError(question, answer);
      button.classList.add("is-wrong");
      button.disabled = true;
      feedback.className = "answer-feedback is-error is-visible";
      feedback.replaceChildren();
      const title = document.createElement("strong");
      title.textContent = `Правильный ответ: ${question.correct.toLocaleUpperCase("ru-RU")}.`;
      feedback.append(title, document.createElement("br"), `${question.explanation} Теперь выбери верную букву.`);
      classroom.classList.remove("is-shaking");
      void classroom.offsetWidth;
      classroom.classList.add("is-shaking");
      updateComboBadge();
      playVikiReaction("error");
      saveTrialProgress();
      return;
    }

    cardFinished = true;
    comboCount = wrongAttempt ? 0 : comboCount + 1;
    letterGap.textContent = question.correct;
    button.classList.add("is-correct");
    answerButtons.querySelectorAll("button").forEach((option) => {
      option.disabled = true;
    });
    const reward = trialMode === "errors" ? 0 : wrongAttempt ? 1 : 2;
    if (reward > 0) {
      preferences.crystals += reward;
      savePreference("wardrobe.viki.crystals", String(preferences.crystals));
      window.HeavenBridge?.setCrystals(preferences.crystals);
      updateCrystalBalance();
      showCrystalReward(reward);
    }
    feedback.className = "answer-feedback is-visible";
    feedback.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = trialMode === "errors"
      ? "Воспоминание восстановлено."
      : wrongAttempt ? "Исправлено после объяснения." : "Верно с первой попытки.";
    feedback.append(title);
    if (reward > 0) {
      const rewardBadge = document.createElement("span");
      const rewardIcon = document.createElement("img");
      const rewardValue = document.createElement("b");
      rewardBadge.className = "inline-crystal-reward";
      rewardIcon.src = "assets/ui/crystal-gem-alpha-v1.png";
      rewardIcon.alt = "";
      rewardValue.textContent = `+${reward}`;
      rewardBadge.append(rewardIcon, rewardValue);
      feedback.append(rewardBadge);
    }
    feedback.append(document.createElement("br"), question.explanation);
    taskCard.classList.remove("is-rewarding");
    void taskCard.offsetWidth;
    taskCard.classList.add("is-rewarding");
    finishDemo.classList.add("is-visible");
    finishDemo.disabled = false;
    finishDemo.setAttribute("aria-hidden", "false");
    updateComboBadge();
    playVikiReaction("correct");
    saveTrialProgress();
  }

  async function advanceTrial() {
    if (!cardFinished) return;
    if (currentQuestionIndex < trialQuestions.length - 1) {
      currentQuestionIndex += 1;
      renderQuestion();
      saveTrialProgress();
      return;
    }

    if (trialMode === "errors") {
      const reviewedIds = new Set(trialQuestions.map((question) => question.memoryId));
      errorRecords.forEach((record) => {
        if (reviewedIds.has(record.id)) {
          record.needsReview = false;
          record.reviewed = true;
        }
      });
      saveErrors();
      trialActive = false;
      await prepareScreen("errors");
      renderErrors();
      showToast("Повторение завершено. Воспоминания стали яснее.");
      setScreen("errors");
      return;
    }

    finalActive = true;
    renderFinalExam();
    saveTrialProgress();
    if (siteMode && !window.HeavenBridge?.getState()?.story?.choices?.adi_sami) {
      window.HeavenBridge?.returnToHub({ checkpoint: "lesson-final" });
      return;
    }
    await prepareScreen("final");
    showToast("Основные карточки пройдены. Впереди итоговое задание!");
    setScreen("final");
  }

  function renderFinalExam() {
    finalRewardGranted = false;
    finalPanel.classList.remove("is-complete");
    finalFeedback.className = "final-feedback";
    finalFeedback.textContent = "Заполни все 15 пропусков и отметь хотя бы один ряд.";
    finishFinalButton.classList.remove("is-visible");
    finishFinalButton.disabled = true;
    finishFinalButton.setAttribute("aria-hidden", "true");
    checkFinalButton.disabled = true;
    checkFinalButton.hidden = false;

    const letters = ["а", "е", "ё", "и", "о", "я"];
    finalRowsElement.replaceChildren(
      ...finalExamRows.map((row, rowIndex) => {
        const rowElement = document.createElement("div");
        const selector = document.createElement("label");
        const checkbox = document.createElement("input");
        const number = document.createElement("span");

        rowElement.className = "final-row";
        rowElement.dataset.finalRow = String(rowIndex);
        selector.className = "final-row__selector";
        selector.setAttribute("aria-label", `Отметить ряд ${rowIndex + 1}`);
        checkbox.type = "checkbox";
        checkbox.dataset.finalRowChoice = String(rowIndex);
        number.textContent = String(rowIndex + 1);
        selector.append(checkbox, number);
        rowElement.append(selector);

        row.words.forEach((word, wordIndex) => {
          const wordElement = document.createElement("span");
          const select = document.createElement("select");
          wordElement.className = "final-word";
          select.dataset.finalLetter = `${rowIndex}-${wordIndex}`;
          select.setAttribute("aria-label", `Буква в слове ${rowIndex + 1}.${wordIndex + 1}`);
          select.append(new Option("—", ""), ...letters.map((letter) => new Option(letter.toLocaleUpperCase("ru-RU"), letter)));
          wordElement.append(word.before, select, word.after);
          rowElement.append(wordElement);
        });
        return rowElement;
      }),
    );
    updateRouteProgress(3);
  }

  function updateFinalAvailability() {
    const selects = [...finalRowsElement.querySelectorAll("select")];
    const checkedRows = finalRowsElement.querySelectorAll("[data-final-row-choice]:checked");
    checkFinalButton.disabled = !selects.every((select) => select.value) || checkedRows.length === 0;
  }

  function checkFinalExam() {
    if (checkFinalButton.disabled) return;
    const selects = [...finalRowsElement.querySelectorAll("select")];
    const rowChoices = [...finalRowsElement.querySelectorAll("[data-final-row-choice]")];
    let correctLetters = 0;
    let correctRows = 0;
    const mistakes = [];

    selects.forEach((select) => {
      const [rowIndex, wordIndex] = select.dataset.finalLetter.split("-").map(Number);
      const word = finalExamRows[rowIndex].words[wordIndex];
      const correct = word.correct.includes(select.value);
      select.classList.toggle("is-wrong", !correct);
      if (correct) correctLetters += 1;
      else {
        const correctLetter = word.displayCorrect || word.correct[0];
        mistakes.push({ word, chosen: select.value, correctLetter });
        recordError(
          {
            before: word.before,
            after: word.after,
            correct: correctLetter,
            choices: ["а", "е", "ё", "и", "о", "я"],
            explanation: word.note,
          },
          select.value,
        );
        select.value = correctLetter;
      }
      select.disabled = true;
    });

    rowChoices.forEach((checkbox, rowIndex) => {
      const correct = checkbox.checked === finalExamRows[rowIndex].correctRow;
      checkbox.closest(".final-row").classList.toggle("is-wrong", !correct);
      if (correct) correctRows += 1;
      checkbox.disabled = true;
    });

    finalFeedback.replaceChildren();
    if (correctLetters === 15 && correctRows === 5) {
      if (!finalRewardGranted) {
        preferences.crystals += 12;
        finalRewardGranted = true;
        savePreference("wardrobe.viki.crystals", String(preferences.crystals));
        window.HeavenBridge?.setCrystals(preferences.crystals);
        updateCrystalBalance();
        showCrystalReward(12, finalCrystalReward);
      }
      const success = document.createElement("strong");
      success.textContent = "Итоговое задание выполнено. Верные ряды: 1, 2, 4 и 5.";
      finalFeedback.append(success);
    } else {
      finalFeedback.classList.add("has-mistakes");
      const heading = document.createElement("strong");
      const summary = document.createElement("p");
      const list = document.createElement("div");
      heading.textContent = "Разбор итогового испытания";
      summary.textContent = `Верных букв: ${correctLetters} из 15. Верно определённых рядов: ${correctRows} из 5. Переделывать задание не нужно — разберём каждую неточность.`;
      list.className = "final-mistake-list";
      mistakes.forEach(({ word, chosen, correctLetter }) => {
        const item = document.createElement("article");
        const title = document.createElement("h3");
        const note = document.createElement("p");
        item.className = "final-mistake";
        title.textContent = `${word.before}${correctLetter}${word.after}`;
        note.textContent = `Выбрано: ${chosen.toLocaleUpperCase("ru-RU")}. ${word.note}`;
        item.append(title, note);
        list.append(item);
      });
      const wrongRows = rowChoices
        .map((checkbox, index) => checkbox.checked === finalExamRows[index].correctRow ? null : index + 1)
        .filter(Boolean);
      if (wrongRows.length) {
        const rowNote = document.createElement("p");
        rowNote.className = "final-row-correction";
        rowNote.textContent = `В выборе рядов есть неточность: ${wrongRows.join(", ")}. Правильные ряды — 1, 2, 4 и 5.`;
        list.append(rowNote);
      }
      finalFeedback.append(heading, summary, list);
    }

    checkFinalButton.hidden = true;
    finalPanel.classList.add("is-complete");
    finishFinalButton.classList.add("is-visible");
    finishFinalButton.disabled = false;
    finishFinalButton.setAttribute("aria-hidden", "false");
    trialActive = false;
    finalActive = false;
    clearTrialProgress();
  }

  async function finishTrial() {
    trialActive = false;
    finalActive = false;
    clearTrialProgress();
    window.HeavenBridge?.complete({
      completed: true,
      perfectRun: runMistakeIds.size === 0,
      errors: errorRecords.filter((record) => runMistakeIds.has(record.id)),
    });
    if (siteMode) {
      window.HeavenBridge?.returnToHub({ completed: true });
      return;
    }
    await prepareScreen("main");
    showToast("Испытание полностью завершено!");
    setScreen("main");
    playVikiReaction("victory");
  }

  function finishDemoTrial() {
    if (!demoMode || !cardFinished) return;
    trialActive = false;
    finalActive = false;
    clearTrialProgress();
    window.HeavenBridge?.complete({
      completed: true,
      perfectRun: runMistakeIds.size === 0,
      errors: errorRecords.filter((record) => runMistakeIds.has(record.id)),
    });
    window.HeavenBridge?.returnToHub({ completed: true });
  }

  document.addEventListener("click", async (event) => {
    const errorFilterButton = event.target.closest("[data-error-filter]");
    if (errorFilterButton) {
      errorFilter = errorFilterButton.dataset.errorFilter;
      renderErrors();
      return;
    }

    const wardrobeItem = event.target.closest("[data-wardrobe-item]");
    if (wardrobeItem) {
      selectWardrobeItem(wardrobeItem.dataset.wardrobeItem);
      return;
    }

    const wardrobeTabButton = event.target.closest("[data-wardrobe-tab]");
    if (wardrobeTabButton) {
      await openWardrobeTab(wardrobeTabButton.dataset.wardrobeTab);
      return;
    }

    const answer = event.target.closest("[data-answer]");
    if (answer) {
      answerCard(answer.dataset.answer, answer);
      return;
    }

    const control = event.target.closest("[data-action]");
    if (!control) return;

    const action = control.dataset.action;
    const actions = {
      "enter-school": () => openLessonScreen("main"),
      home: () => siteMode ? window.HeavenBridge?.returnToHub() : openLessonScreen("start"),
      "go-main": () => siteMode ? window.HeavenBridge?.returnToHub() : openLessonScreen("main"),
      "start-trial": () => openLessonScreen("intro", { warm: () => bundleForScreen("classroom") }),
      "open-classroom": async () => {
        await prepareScreen("classroom");
        startTrial();
        setScreen("classroom");
        warmNextLessonBundle("lesson-final");
      },
      "finish-demo": demoMode ? finishDemoTrial : advanceTrial,
      "check-final": checkFinalExam,
      "finish-final": finishTrial,
      "open-wardrobe": () => openLessonScreen("wardrobe"),
      "open-errors": () => openLessonScreen("errors"),
      "repeat-errors": repeatErrors,
      "cancel-purchase": closePurchaseDialog,
      "confirm-purchase": confirmPurchase,
      "select-base": selectBaseLook,
      "toggle-sound": () => {
        preferences.soundEnabled = !preferences.soundEnabled;
        savePreference("wardrobe.prototype.sound", preferences.soundEnabled ? "on" : "off");
        updateSoundButton();
        showToast(preferences.soundEnabled ? "Звуки включены" : "Звуки выключены");
      },
      continue: async () => {
        if (finalActive) await openLessonScreen("final");
        else if (trialActive) await openLessonScreen("classroom", { warm: "lesson-final" });
      },
    };

    try {
      await actions[action]?.();
    } catch (error) {
      console.error(error);
    }
  });

  document.addEventListener("change", (event) => {
    const select = event.target.closest("[data-final-letter]");
    const rowChoice = event.target.closest("[data-final-row-choice]");
    if (!select && !rowChoice) return;
    select?.classList.remove("is-wrong");
    (select || rowChoice).closest(".final-row")?.classList.remove("is-wrong");
    updateFinalAvailability();
    saveTrialProgress();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && purchaseDialog.open) {
      closePurchaseDialog();
      return;
    }
    if (event.key === "Escape" && currentScreen !== "start") {
      openLessonScreen("main").catch(console.error);
    }
  });

  const previewParams = new URLSearchParams(window.location.search);
  const previewLook = previewParams.get("look");
  const previewWings = previewParams.get("wings");
  const previewScreen = previewParams.get("screen");
  const previewCardState = previewParams.get("card");
  const previewFinalState = previewParams.get("final");
  const previewErrorsState = previewParams.get("errors");
  const previewTab = previewParams.get("tab");
  const previewPurchase = previewParams.get("purchase");
  const previewBuy = previewParams.get("buy");
  const previewCrystals = Number.parseInt(previewParams.get("crystals") || "", 10);
  if (Number.isFinite(previewCrystals)) {
    preferences.crystals = Math.max(0, previewCrystals);
  }
  if (wardrobe.looks.some((item) => item.id === previewLook)) {
    preferences.look = previewLook;
    preferences.customized = true;
    ownedWardrobe.looks.add(previewLook);
  }
  if (wardrobe.wings.some((item) => item.id === previewWings)) {
    preferences.wings = previewWings;
    preferences.wingsSelected = true;
    ownedWardrobe.wings.add(previewWings);
  }
  if (previewTab === "looks" || previewTab === "wings") {
    wardrobeTab = previewTab;
  }
  if (previewErrorsState === "demo" || previewErrorsState === "full") {
    errorRecords = questionBank.slice(0, previewErrorsState === "full" ? 16 : 3).map((question, index) => ({
      id: questionId(question),
      ...question,
      attempts: index + 1,
      wrongAnswers: [question.choices.find((choice) => choice !== question.correct)],
      needsReview: index !== 2,
      reviewed: index === 2,
    }));
  }

  async function boot() {
    updateSoundButton();
    updateCrystalBalance();
    restoreTrialProgress();

    let initialScreen = "start";
    if (previewScreen && screens.has(previewScreen) && previewScreen !== "start") initialScreen = previewScreen;
    else if (siteMode) initialScreen = trialActive ? "classroom" : finalActive ? "final" : "intro";

    await prepareScreen(initialScreen);

    if (previewScreen === "classroom") {
      startTrial();
      const question = trialQuestions[currentQuestionIndex];
      if (previewCardState === "correct") {
        const button = answerButtons.querySelector(`[data-answer="${question.correct}"]`);
        answerCard(question.correct, button);
      }
      if (previewCardState === "wrong") {
        const button = [...answerButtons.querySelectorAll("[data-answer]")].find((option) => option.dataset.answer !== question.correct);
        answerCard(button.dataset.answer, button);
      }
      if (previewCardState === "corrected") {
        const wrongButton = [...answerButtons.querySelectorAll("[data-answer]")].find((option) => option.dataset.answer !== question.correct);
        answerCard(wrongButton.dataset.answer, wrongButton);
        const correctButton = answerButtons.querySelector(`[data-answer="${question.correct}"]`);
        answerCard(question.correct, correctButton);
      }
    }

    if (previewScreen === "final") {
      trialActive = true;
      finalActive = true;
      continueButton.hidden = false;
      renderFinalExam();
      if (previewFinalState === "complete") {
        finalRowsElement.querySelectorAll("select").forEach((select) => {
          const [rowIndex, wordIndex] = select.dataset.finalLetter.split("-").map(Number);
          const word = finalExamRows[rowIndex].words[wordIndex];
          select.value = word.displayCorrect || word.correct[0];
        });
        finalRowsElement.querySelectorAll("[data-final-row-choice]").forEach((checkbox, rowIndex) => {
          checkbox.checked = finalExamRows[rowIndex].correctRow;
        });
        updateFinalAvailability();
        checkFinalExam();
      }
      if (previewFinalState === "wrong") {
        finalRowsElement.querySelectorAll("select").forEach((select) => { select.value = "а"; });
        finalRowsElement.querySelector("[data-final-row-choice]").checked = true;
        updateFinalAvailability();
        checkFinalExam();
      }
    }

    if (previewPurchase) {
      const previewCategory = wardrobe.looks.some((item) => item.id === previewPurchase) ? "looks" : "wings";
      wardrobeTab = previewCategory;
      await prepareScreen("wardrobe");
      selectWardrobeItem(previewPurchase);
      if (previewBuy === "confirm") confirmPurchase();
    }

    const warm = initialScreen === "start"
      ? () => bundleForScreen("main")
      : initialScreen === "intro"
        ? () => bundleForScreen("classroom")
        : initialScreen === "classroom"
          ? "lesson-final"
          : null;
    await revealInitialScreen(initialScreen, { warm });
  }

  boot().catch((error) => {
    console.error(error);
    showLoadingOverlay();
    lessonLoadingText.textContent = `Не удалось запустить игру: ${error.message}`;
  });

})();
