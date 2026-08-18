(() => {
  "use strict";

  const siteMode = new URLSearchParams(window.location.search).get("site") === "1";
  const demoMode = siteMode && Boolean(window.HeavenState?.isDemo?.());

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const shuffle = (items) => {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [result[index], result[target]] = [result[target], result[index]];
    }
    return result;
  };

  const STORAGE = {
    wallet: "sn1.crystals",
    previousQuestions: "sn1.game3.previousQuestions",
    sound: "sn1.game3.sound"
  };

  const ASSETS = {
    battleBackground: "../assets/backgrounds/battle-courtyard.png",
    finalBackground: "../assets/backgrounds/final-gates.png",
    seals: {
      purple: "../assets/production/seal-purple.png",
      blue: "../assets/production/seal-blue.png",
      gold: "../assets/production/seal-gold.png"
    },
    viki: "../assets/production/viki-v2.png",
    siren: "../assets/production/siren-v2.png",
    sirenDefeated: "../assets/production/siren-defeated-v2.png",
    snake: "../assets/production/snake-v2.png",
    snakeDefeated: "../assets/production/snake-defeated-v2.png",
    crystal: "../assets/production/crystal-v2-crop.png",
    energyHero: "../assets/production/energy-hero-v3-alpha.png",
    energyEnemy: "../assets/production/energy-enemy-v3-alpha.png",
    subantra: "../assets/working_cutouts/subantra-working.png",
    subantraDefeated: "../assets/working_cutouts/subantra-defeated-working.png"
  };

  const CONFIG = {
    heroHp: 100,
    defaultWallet: 24,
    comboCharge: 3,
    explanationRevealMs: 920,
    stageRewards: [2, 3, 5],
    correctReward: 1,
    stages: [
      {
        id: "siren",
        name: "Сирена",
        label: "Первое испытание",
        questions: 5,
        hp: 600,
        damage: 18,
        healAfter: 15,
        sprite: ASSETS.siren,
        defeated: ASSETS.sirenDefeated,
        background: ASSETS.battleBackground
      },
      {
        id: "snake",
        name: "Змей-искуситель",
        label: "Второе испытание",
        questions: 5,
        hp: 650,
        damage: 20,
        healAfter: 15,
        sprite: ASSETS.snake,
        defeated: ASSETS.snakeDefeated,
        background: ASSETS.battleBackground
      },
      {
        id: "subantra",
        name: "Субантра",
        label: "Финальное испытание",
        questions: 7,
        hp: 840,
        damage: 22,
        healAfter: 0,
        sprite: ASSETS.subantra,
        defeated: ASSETS.subantraDefeated,
        background: ASSETS.finalBackground
      }
    ]
  };

  const DIALOGUES = {
    intro: [
      ["Мальбонте", "Сила сама по себе ничего не значит. Важно, насколько точно ты умеешь ею управлять."],
      ["Вики", "И ты решил научить меня с помощью чудовищ?"],
      ["Мальбонте", "Они объясняют быстрее, чем я."],
      ["Мальбонте", "Почувствуй энергию. Выбери точку и направь её туда. Ошибёшься — противник не станет ждать второй попытки."]
    ],
    afterSiren: [
      ["Мальбонте", "Ты слишком долго думаешь перед ударом."],
      ["Вики", "Я вообще-то стараюсь не промахиваться."],
      ["Мальбонте", "Поэтому и промахнёшься. Решение должно появиться раньше сомнения."],
      ["Вики", "Значит, мне нужно действовать быстрее?"],
      ["Мальбонте", "Точнее. Скорость придёт сама."],
      ["Мальбонте", "Посмотрим, чему ты научилась."]
    ],
    afterSnake: [
      ["Мальбонте", "Лучше."],
      ["Вики", "Как щедро."],
      ["Мальбонте", "Не привыкай."],
      ["Мальбонте", "Ты пытаешься вытолкнуть энергию наружу. Не нужно. Позволь ей пройти через тебя."],
      ["Вики", "Очень успокаивающий совет."],
      ["Мальбонте", "Я не пытаюсь тебя успокоить."],
      ["Мальбонте", "Последний противник не даст тебе времени исправлять ошибки."]
    ],
    final: [
      ["Мальбонте", "Запомни это ощущение."],
      ["Вики", "Какое?"],
      ["Мальбонте", "Момент, когда сила перестаёт быть чем-то чужим."],
      ["Вики", "Она всё ещё кажется твоей."],
      ["Мальбонте", "Нет."],
      ["Мальбонте", "Теперь она твоя."]
    ]
  };

  const screens = {
    loading: $("#loadingScreen"),
    start: $("#startScreen"),
    dialogue: $("#dialogueScreen"),
    transition: $("#transitionScreen"),
    battle: $("#battleScreen"),
    results: $("#resultsScreen")
  };

  const elements = {
    loadingText: $("#loadingText"),
    startButton: $("#startButton"),
    startHomeButton: $("#startHomeButton"),
    dialogueScreen: $("#dialogueScreen"),
    dialogueBackground: $("#dialogueBackground"),
    dialogueChapter: $("#dialogueChapter"),
    dialogueSpeaker: $("#dialogueSpeaker"),
    dialogueText: $("#dialogueText"),
    dialogueProgress: $("#dialogueProgress"),
    dialogueNext: $("#dialogueNextButton"),
    dialogueHandGlow: $("#dialogueHandGlow"),
    battleBackground: $("#battleBackground"),
    stageLabel: $("#stageLabel"),
    turnCounter: $("#turnCounter"),
    heroHpText: $("#heroHpText"),
    heroHpBar: $("#heroHpBar"),
    enemyName: $("#enemyName"),
    enemyHpText: $("#enemyHpText"),
    enemyHpBar: $("#enemyHpBar"),
    enemyAvatar: $("#enemyAvatar"),
    crystalBalance: $("#crystalBalance"),
    wallet: $(".wallet"),
    comboValue: $("#comboValue"),
    comboMedallion: $(".combo-rune"),
    battleStage: $(".battle-stage"),
    heroFigure: $("#heroFigure"),
    enemyFigure: $("#enemyFigure"),
    enemyFigureImage: $("#enemyFigureImage"),
    questionPrompt: $("#questionPrompt"),
    questionZone: $(".question-zone"),
    questionInstruction: $("#questionInstruction"),
    questionFeedback: $("#questionFeedback"),
    sealRow: $("#sealRow"),
    magicImpact: $("#magicImpact"),
    energyParticles: $("#energyParticles"),
    comboAnnouncement: $("#comboAnnouncement"),
    resultsBackground: $("#resultsBackground"),
    resultsEyebrow: $("#resultsEyebrow"),
    resultsTitle: $("#resultsTitle"),
    resultsSubtitle: $("#resultsSubtitle"),
    correctStat: $("#correctStat"),
    mistakeStat: $("#mistakeStat"),
    comboStat: $("#comboStat"),
    hpStat: $("#hpStat"),
    rewardStat: $("#rewardStat"),
    mistakeCountLabel: $("#mistakeCountLabel"),
    mistakeList: $("#mistakeList"),
    reviewButton: $("#reviewButton"),
    replayButton: $("#replayButton"),
    homeButton: $("#homeButton"),
    explanationOverlay: $("#explanationOverlay"),
    explanationKicker: $("#explanationKicker"),
    explanationTitle: $("#explanationTitle"),
    explanationWord: $("#explanationWord"),
    explanationRule: $("#explanationRule"),
    explanationText: $("#explanationText"),
    explanationContinue: $("#explanationContinue"),
    reviewBattleExit: $("#reviewBattleExit"),
    finishDemoButton: $("#finishDemoButton"),
    soundButton: $("#soundButton"),
    toast: $("#toast")
  };

  let bank = [];
  let state = null;
  let activeScreen = "loading";
  let dialogueState = null;
  let reviewState = null;
  let pendingResolution = null;
  let toastTimer = 0;
  let soundEnabled = localStorage.getItem(STORAGE.sound) !== "off";
  let audioContext = null;
  let warmingBundle = null;

  const loadingScreen = window.HeavenAssetLoader.createLoadingScreen({
    element: screens.loading,
    textElement: elements.loadingText,
    show: () => showScreen("loading"),
    defaultText: "Собираем энергию…",
  });
  const assetLoader = window.HeavenAssetLoader.create({
    bundles: window.MALBONTE_ASSET_BUNDLES,
    screen: loadingScreen,
  });

  async function ensureBundle(name) {
    await assetLoader.ensure(name, { message: "Собираем энергию…" });
    if (warmingBundle === name) warmingBundle = null;
  }

  function warmNextBundle(name) {
    if (!name || assetLoader.isReady(name)) return;
    if (warmingBundle && warmingBundle !== name) return;
    warmingBundle = name;
    assetLoader.warm(name).finally(() => {
      if (warmingBundle === name) warmingBundle = null;
    });
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => screen.classList.toggle("screen--active", key === name));
    activeScreen = name;
    elements.soundButton.classList.toggle("hidden", name === "loading" || name === "start");
  }

  function getWallet() {
    if (siteMode) return Math.max(demoMode ? 999 : 0, Number(window.HeavenBridge?.getCrystals?.()) || 0);
    const stored = Number.parseInt(localStorage.getItem(STORAGE.wallet) || "", 10);
    return Number.isFinite(stored) && stored >= 0 ? stored : CONFIG.defaultWallet;
  }

  function setWallet(value, delta = 0) {
    const safeValue = Math.max(demoMode ? 999 : 0, Math.round(value));
    localStorage.setItem(STORAGE.wallet, String(safeValue));
    window.HeavenBridge?.setCrystals(safeValue);
    if (state) state.wallet = safeValue;
    elements.crystalBalance.textContent = demoMode ? "999+" : String(safeValue);
    window.dispatchEvent(new CustomEvent("sn1:crystals", { detail: { value: safeValue, delta, source: "game3" } }));
  }

  function addCrystals(amount) {
    if (!state || amount <= 0) return;
    state.earned += amount;
    setWallet(state.wallet + amount, amount);
    elements.wallet.classList.remove("is-rewarded");
    void elements.wallet.offsetWidth;
    elements.wallet.classList.add("is-rewarded");
  }

  function toast(message) {
    window.clearTimeout(toastTimer);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 1800);
  }

  function chooseRunQuestions(source) {
    let previous = [];
    try { previous = JSON.parse(localStorage.getItem(STORAGE.previousQuestions) || "[]"); } catch { previous = []; }
    const previousIds = new Set(previous);
    const candidates = shuffle(source).sort((a, b) => Number(previousIds.has(a.id)) - Number(previousIds.has(b.id)));
    const selected = [];
    let lastCategory = "";

    while (selected.length < 17 && candidates.length) {
      let index = candidates.findIndex((question) => question.category !== lastCategory);
      if (index < 0) index = 0;
      const [question] = candidates.splice(index, 1);
      selected.push(question);
      lastCategory = question.category;
    }

    localStorage.setItem(STORAGE.previousQuestions, JSON.stringify(selected.map((question) => question.id)));
    return selected;
  }

  function createRunState() {
    const selected = chooseRunQuestions(bank);
    return {
      stageIndex: 0,
      questionIndex: 0,
      questions: [selected.slice(0, 5), selected.slice(5, 10), selected.slice(10, 17)],
      heroHp: CONFIG.heroHp,
      enemyHp: CONFIG.stages[0].hp,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      earned: 0,
      wallet: getWallet(),
      mistakes: [],
      locked: false,
      reviewMode: false,
      won: false
    };
  }

  async function startGame() {
    ensureAudio();
    tone("start");
    pendingResolution = null;
    reviewState = null;
    screens.battle.classList.remove("is-review");
    elements.reviewBattleExit.classList.add("hidden");
    elements.finishDemoButton.classList.add("hidden");
    hideExplanation();
    state = createRunState();
    setWallet(state.wallet);
    await ensureBundle("intro");
    assetLoader.hydrate(screens.dialogue);
    showDialogue(DIALOGUES.intro, "Перед испытанием", false, () => beginStage(0));
    warmNextBundle("stage-1");
  }

  function showDialogue(lines, chapter, finalScene, onComplete) {
    dialogueState = { lines, chapter, finalScene, index: 0, onComplete };
    if (finalScene) window.HeavenAudio?.fadeMusic(.16, 1100);
    elements.dialogueChapter.textContent = chapter;
    elements.dialogueBackground.className = `scene-bg ${finalScene ? "scene-bg--final" : "scene-bg--battle"}`;
    showScreen("dialogue");
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const { lines, index } = dialogueState;
    const [speaker, text] = lines[index];
    elements.dialogueScreen.dataset.speaker = speaker;
    elements.dialogueSpeaker.textContent = speaker;
    elements.dialogueText.textContent = text;
    elements.dialogueProgress.style.width = `${((index + 1) / lines.length) * 100}%`;
    elements.dialogueNext.textContent = index === lines.length - 1 ? "Продолжить" : "Далее";
    const finalEnergyLine = dialogueState.finalScene && index === lines.length - 1;
    elements.dialogueHandGlow.classList.toggle("hand-glow--active", finalEnergyLine);
    [elements.dialogueSpeaker, elements.dialogueText].forEach((node, order) => {
      node.getAnimations().forEach((animation) => animation.cancel());
      node.animate([
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 340, delay: order * 55, easing: "ease-out", fill: "both" });
    });
    tone("dialogue");
  }

  async function advanceDialogue() {
    if (!dialogueState || elements.dialogueNext.disabled) return;
    elements.dialogueNext.disabled = true;
    if (dialogueState.index < dialogueState.lines.length - 1) {
      dialogueState.index += 1;
      renderDialogueLine();
      elements.dialogueNext.disabled = false;
      return;
    }

    const callback = dialogueState.onComplete;
    const finalScene = dialogueState.finalScene;
    dialogueState = null;
    if (finalScene) {
      elements.dialogueHandGlow.classList.remove("hand-glow--active");
      void elements.dialogueHandGlow.offsetWidth;
      elements.dialogueHandGlow.classList.add("hand-glow--active");
      tone("victory");
      await wait(1450);
    }
    try {
      await callback?.();
    } catch (error) {
      console.error(error);
    } finally {
      elements.dialogueNext.disabled = false;
    }
  }

  async function beginStage(stageIndex) {
    await ensureBundle(`stage-${stageIndex + 1}`);
    assetLoader.hydrate(screens.battle);
    state.reviewMode = false;
    state.stageIndex = stageIndex;
    state.questionIndex = 0;
    state.enemyHp = CONFIG.stages[stageIndex].hp;
    state.locked = false;
    const stage = CONFIG.stages[stageIndex];

    elements.battleBackground.style.backgroundImage = `url("${stage.background}")`;
    elements.stageLabel.textContent = stage.label;
    elements.enemyName.textContent = stage.name;
    elements.enemyAvatar.src = stage.sprite;
    elements.enemyAvatar.alt = stage.name;
    elements.enemyFigure.dataset.enemy = stage.id;
    elements.enemyFigure.classList.remove("is-defeated", "is-hit", "is-attacking");
    elements.enemyFigureImage.src = stage.sprite;
    elements.enemyFigureImage.alt = "";
    screens.battle.classList.remove("is-review");
    elements.reviewBattleExit.classList.add("hidden");
    hideExplanation();
    updateHud();
    showScreen("battle");
    screens.battle.classList.remove("is-stage-entering");
    void screens.battle.offsetWidth;
    screens.battle.classList.add("is-stage-entering");
    window.setTimeout(() => screens.battle.classList.remove("is-stage-entering"), 1050);
    tone("stage");
    renderQuestion();
    if (stageIndex < CONFIG.stages.length - 1) warmNextBundle(`stage-${stageIndex + 2}`);
  }

  function currentQuestion() {
    return state.questions[state.stageIndex][state.questionIndex];
  }

  function renderQuestion() {
    const stage = CONFIG.stages[state.stageIndex];
    const question = currentQuestion();
    state.locked = false;
    elements.turnCounter.textContent = `Печать ${state.questionIndex + 1} из ${stage.questions}`;
    elements.questionPrompt.textContent = question.prompt;
    elements.questionInstruction.textContent = "Выбери правильную букву";
    elements.questionFeedback.textContent = "";
    elements.questionFeedback.className = "question-feedback";
    renderSeals(question);
    elements.questionZone.classList.remove("is-entering");
    void elements.questionZone.offsetWidth;
    elements.questionZone.classList.add("is-entering");
    updateHud();
  }

  function renderSeals(question) {
    const designs = shuffle(["purple", "blue", "gold"]);
    const options = shuffle(question.options);
    elements.sealRow.replaceChildren(...options.map((letter, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "seal-button";
      button.dataset.seal = designs[index];
      button.dataset.letter = letter;
      button.setAttribute("aria-label", `Вариант ${index + 1}: буква ${letter}`);
      button.innerHTML = `<span class="seal-answer-glow"></span><span class="seal-art"><img src="${ASSETS.seals[designs[index]]}" alt=""></span><span class="seal-letter">${letter}</span>`;
      button.addEventListener("click", () => answerQuestion(button));
      return button;
    }));
  }

  async function answerQuestion(selectedButton) {
    if (state.locked) return;
    if (state.reviewMode) {
      await answerReviewBattle(selectedButton);
      return;
    }
    state.locked = true;
    const stage = CONFIG.stages[state.stageIndex];
    const question = currentQuestion();
    const buttons = $$(".seal-button", elements.sealRow);
    const correct = selectedButton.dataset.letter === question.answer;
    buttons.forEach((button) => { button.disabled = true; });
    const correctButton = buttons.find((button) => button.dataset.letter === question.answer);
    correctButton?.classList.add("is-correct");

    const progressDamage = stage.hp / stage.questions;
    state.enemyHp = Math.max(0, state.enemyHp - progressDamage);

    if (correct) {
      state.correct += 1;
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      addCrystals(CONFIG.correctReward);
      elements.questionInstruction.textContent = "Верно — энергия достигает цели";
      elements.questionFeedback.textContent = "";
      elements.questionFeedback.classList.add("question-feedback--good");
      if (state.combo % CONFIG.comboCharge === 0) {
        elements.comboMedallion.classList.remove("combo-medallion--charged");
        void elements.comboMedallion.offsetWidth;
        elements.comboMedallion.classList.add("combo-medallion--charged");
      }
      playAttack(true, state.stageIndex === 2 && state.questionIndex === stage.questions - 1, state.combo % CONFIG.comboCharge === 0);
    } else {
      selectedButton.classList.add("is-wrong");
      state.combo = 0;
      state.heroHp = Math.max(0, state.heroHp - stage.damage);
      state.mistakes.push({ ...question, stageIndex: state.stageIndex });
      elements.questionInstruction.textContent = `Правильная буква: ${question.answer}`;
      elements.questionFeedback.textContent = "";
      elements.questionFeedback.classList.add("question-feedback--bad");
      playAttack(false, false);
    }

    updateHud();
    const chargedCombo = correct && state.combo > 0 && state.combo % CONFIG.comboCharge === 0;
    await wait(chargedCombo ? 1850 : CONFIG.explanationRevealMs);
    pendingResolution = { mode: "main", question, correct };
    if (demoMode) {
      elements.finishDemoButton.classList.remove("hidden");
      if (!correct) showExplanation(question, "main");
      return;
    }
    if (correct) await continueAfterExplanation();
    else showExplanation(question, "main");
  }

  function finishDemoGame() {
    if (!demoMode || !state) return;
    elements.finishDemoButton.classList.add("hidden");
    hideExplanation();
    state.locked = true;
    state.won = true;
    showDialogue(DIALOGUES.final, "После финального боя", true, () => finishGame(true));
  }

  function renderHighlightedCompleted(question) {
    const completed = [...question.completed];
    const prompt = [...question.prompt];
    const fragment = document.createDocumentFragment();
    let highlighted = false;
    completed.forEach((character, index) => {
      if (prompt[index] === "_") {
        const letter = document.createElement("span");
        letter.className = "inserted-letter";
        letter.textContent = character;
        fragment.append(letter);
        highlighted = true;
      } else fragment.append(document.createTextNode(character));
    });
    if (highlighted) elements.explanationWord.replaceChildren(fragment);
    else elements.explanationWord.textContent = question.completed;
  }

  function showExplanation(question, mode) {
    elements.explanationKicker.textContent = "Разберём ошибку";
    elements.explanationTitle.textContent = `Правильная буква: ${question.answer}`;
    renderHighlightedCompleted(question);
    elements.explanationRule.textContent = question.rule_short;
    elements.explanationText.textContent = question.explanation;
    elements.explanationContinue.textContent = mode === "review" ? "Продолжить повторение" : "Продолжить бой";
    elements.explanationOverlay.classList.remove("hidden");
    elements.explanationContinue.focus({ preventScroll: true });
  }

  function hideExplanation() {
    elements.explanationOverlay.classList.add("hidden");
  }

  async function continueAfterExplanation() {
    if (!pendingResolution) return;
    const resolution = pendingResolution;
    pendingResolution = null;
    hideExplanation();

    if (resolution.mode === "review") {
      reviewState.index += 1;
      if (reviewState.index >= reviewState.questions.length) {
        state.reviewMode = false;
        screens.battle.classList.remove("is-review");
        elements.reviewBattleExit.classList.add("hidden");
        showScreen("results");
        toast("Работа над ошибками завершена");
        tone("stage");
      } else {
        prepareReviewQuestion();
      }
      return;
    }

    if (state.heroHp <= 0) {
      finishGame(false);
      return;
    }
    const stage = CONFIG.stages[state.stageIndex];
    state.questionIndex += 1;
    if (state.questionIndex >= stage.questions) await completeStage();
    else renderQuestion();
  }

  async function completeStage() {
    const stage = CONFIG.stages[state.stageIndex];
    addCrystals(CONFIG.stageRewards[state.stageIndex]);
    elements.enemyHpBar.style.width = "0%";
    elements.enemyHpText.textContent = `0 / ${stage.hp}`;
    elements.enemyFigure.classList.add("is-defeated");
    elements.enemyFigureImage.src = stage.defeated;
    elements.enemyAvatar.src = stage.defeated;
    elements.questionInstruction.textContent = stage.id === "snake" ? `${stage.name} побеждён` : `${stage.name} побеждена`;
    const reward = CONFIG.stageRewards[state.stageIndex];
    elements.questionFeedback.textContent = `Награда за бой: +${reward} ${plural(reward, "кристалл", "кристалла", "кристаллов")}`;
    elements.questionFeedback.className = "question-feedback question-feedback--good";
    tone("stage");
    window.HeavenAudio?.playSfx("defeat");
    await wait(1400);

    if (state.stageIndex === 2) {
      state.won = true;
      showDialogue(DIALOGUES.final, "После финального боя", true, () => finishGame(true));
      return;
    }

    const heal = stage.healAfter;
    const dialogue = state.stageIndex === 0 ? DIALOGUES.afterSiren : DIALOGUES.afterSnake;
    const chapter = state.stageIndex === 0 ? "После Сирены" : "После Змея";
    const nextStage = state.stageIndex + 1;
    showDialogue(dialogue, chapter, false, async () => {
      const before = state.heroHp;
      state.heroHp = Math.min(CONFIG.heroHp, state.heroHp + heal);
      if (state.heroHp > before) toast(`Энергия восстановлена: +${state.heroHp - before} HP`);
      if (nextStage === 2) {
        await showFinalTransition();
      }
      await beginStage(nextStage);
    });
  }

  async function showFinalTransition() {
    showScreen("transition");
    tone("warning");
    await wait(2400);
  }

  function updateHud() {
    if (!state) return;
    const stage = CONFIG.stages[state.stageIndex];
    elements.heroHpText.textContent = `${Math.round(state.heroHp)} / ${CONFIG.heroHp}`;
    elements.heroHpBar.style.width = `${clamp(state.heroHp, 0, CONFIG.heroHp)}%`;
    elements.enemyHpText.textContent = `${Math.round(state.enemyHp)} / ${stage.hp}`;
    elements.enemyHpBar.style.width = `${clamp((state.enemyHp / stage.hp) * 100, 0, 100)}%`;
    elements.comboValue.textContent = String(state.combo);
    elements.crystalBalance.textContent = demoMode ? "999+" : String(state.wallet);
  }

  function playAttack(heroAttacks, finalHit, comboHit = false) {
    const attacker = heroAttacks ? elements.heroFigure : elements.enemyFigure;
    const target = heroAttacks ? elements.enemyFigure : elements.heroFigure;
    const projectile = $(heroAttacks ? "#heroProjectile" : "#enemyProjectile");
    const battleRect = elements.battleStage.getBoundingClientRect();
    const fromRect = attacker.getBoundingClientRect();
    const toRect = target.getBoundingClientRect();
    const from = heroAttacks
      ? { x: fromRect.right - battleRect.left - fromRect.width * .09, y: fromRect.top - battleRect.top + fromRect.height * .22 }
      : { x: fromRect.left - battleRect.left + fromRect.width * .18, y: fromRect.top - battleRect.top + fromRect.height * .34 };
    const to = heroAttacks
      ? { x: toRect.left - battleRect.left + toRect.width * .23, y: toRect.top - battleRect.top + toRect.height * .34 }
      : { x: toRect.right - battleRect.left - toRect.width * .12, y: toRect.top - battleRect.top + toRect.height * .24 };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    const width = clamp(distance * .72, 420, 760);
    const ratio = heroAttacks ? 377 / 1702 : 516 / 1802;
    const height = width * ratio;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI - (heroAttacks ? 0 : 180);
    const startLeft = heroAttacks ? from.x - width : from.x;
    const startTop = from.y - height / 2;
    projectile.getAnimations().forEach((animation) => animation.cancel());
    const volleyOffsets = comboHit && heroAttacks ? [-74, 0, 74] : [0];
    volleyOffsets.forEach((offset, index) => {
      const sprite = index === 0 ? projectile : projectile.cloneNode(true);
      if (index > 0) {
        sprite.removeAttribute("id");
        sprite.classList.add("energy-projectile--echo");
        projectile.parentElement.append(sprite);
      }
      const spriteWidth = width * (comboHit ? 1.08 : 1);
      const spriteHeight = height * (comboHit ? 1.08 : 1);
      const spriteStartTop = startTop + offset;
      sprite.style.width = `${spriteWidth}px`;
      sprite.style.height = `${spriteHeight}px`;
      sprite.classList.add("is-active");
      const animation = sprite.animate([
        { left: `${startLeft}px`, top: `${spriteStartTop}px`, opacity: 0, transform: `rotate(${angle}deg) scale(.62)` },
        { left: `${startLeft + dx * .14}px`, top: `${spriteStartTop + dy * .14}px`, opacity: 1, transform: `rotate(${angle}deg) scale(.9)`, offset: .14 },
        { left: `${startLeft + dx}px`, top: `${spriteStartTop + dy}px`, opacity: 1, transform: `rotate(${angle}deg) scale(1)`, offset: .78 },
        { left: `${startLeft + dx}px`, top: `${spriteStartTop + dy}px`, opacity: 0, transform: `rotate(${angle}deg) scale(1.16)` }
      ], { duration: comboHit ? 1240 : 1080, delay: comboHit ? index * 135 : 0, easing: "cubic-bezier(.18,.72,.24,1)", fill: "both" });
      animation.finished.catch(() => {}).finally(() => {
        if (index === 0) sprite.classList.remove("is-active");
        else sprite.remove();
      });
    });
    if (comboHit && heroAttacks) {
      screens.battle.classList.remove("is-combo-burst");
      elements.comboAnnouncement.classList.remove("is-active");
      void screens.battle.offsetWidth;
      screens.battle.classList.add("is-combo-burst");
      elements.comboAnnouncement.classList.add("is-active");
      window.setTimeout(() => {
        screens.battle.classList.remove("is-combo-burst");
        elements.comboAnnouncement.classList.remove("is-active");
      }, 1850);
    }

    attacker.classList.add("is-attacking");
    window.setTimeout(() => target.classList.add("is-hit"), comboHit ? 900 : 760);
    window.setTimeout(() => {
      attacker.classList.remove("is-attacking");
      target.classList.remove("is-hit");
    }, comboHit ? 1480 : 1220);

    const impactX = to.x;
    const impactY = to.y;
    elements.magicImpact.style.left = `${impactX}px`;
    elements.magicImpact.style.top = `${impactY}px`;
    elements.magicImpact.classList.toggle("is-enemy", !heroAttacks);
    elements.magicImpact.classList.remove("is-active");
    void elements.magicImpact.offsetWidth;
    window.setTimeout(() => {
      elements.magicImpact.classList.add("is-active");
      spawnParticles(impactX, impactY, comboHit ? 72 : (finalHit ? 42 : 26), heroAttacks);
      screens.battle.classList.remove("is-impact");
      void screens.battle.offsetWidth;
      screens.battle.classList.add("is-impact");
      window.setTimeout(() => screens.battle.classList.remove("is-impact"), 360);
      tone(comboHit ? "comboImpact" : "impact");
      window.HeavenAudio?.playSfx(comboHit ? "combo" : "impact");
    }, comboHit ? 900 : 750);
    tone(comboHit ? "combo" : (heroAttacks ? (finalHit ? "finalHit" : "correct") : "wrong"));
  }

  function spawnParticles(x, y, count, heroColor) {
    const particles = [];
    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("i");
      particle.className = "energy-particle";
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.setProperty("--dx", `${(Math.random() - .5) * 180}px`);
      particle.style.setProperty("--dy", `${(Math.random() - .5) * 180}px`);
      if (!heroColor) particle.style.boxShadow = "0 0 10px 3px #ff5c96";
      particles.push(particle);
      window.setTimeout(() => particle.remove(), 900);
    }
    elements.energyParticles.append(...particles);
  }

  function finishGame(won) {
    pendingResolution = null;
    reviewState = null;
    state.reviewMode = false;
    screens.battle.classList.remove("is-review");
    elements.reviewBattleExit.classList.add("hidden");
    hideExplanation();
    state.won = won;
    window.HeavenBridge?.recordErrors(state.mistakes);
    if (won) {
      window.HeavenBridge?.complete({
        completed: true,
        perfectRun: state.mistakes.length === 0,
        earnedCrystals: state.earned,
        errors: state.mistakes,
      });
    }
    elements.resultsBackground.className = `scene-bg ${won ? "scene-bg--final" : "scene-bg--battle"}`;
    elements.resultsEyebrow.textContent = won ? "Испытание завершено" : "Испытание не окончено";
    elements.resultsTitle.textContent = won ? "Энергия подчиняется тебе" : "Собери силы и попробуй снова";
    elements.resultsSubtitle.textContent = won ? "Точность стала силой." : "Мальбонте сохранил уже заработанные кристаллы.";
    elements.correctStat.textContent = String(state.correct);
    elements.mistakeStat.textContent = String(state.mistakes.length);
    elements.comboStat.textContent = String(state.bestCombo);
    elements.hpStat.textContent = String(Math.round(state.heroHp));
    elements.rewardStat.textContent = String(state.earned);
    elements.replayButton.textContent = won ? "Пройти ещё раз" : "Попробовать снова";
    renderMistakeList();
    assetLoader.hydrate(screens.results);
    showScreen("results");
    tone(won ? "victory" : "defeat");
  }

  function renderMistakeList() {
    const mistakes = state.mistakes;
    elements.mistakeCountLabel.textContent = mistakes.length ? `${mistakes.length} ${plural(mistakes.length, "слово", "слова", "слов")}` : "Нет ошибок";
    elements.reviewButton.disabled = mistakes.length === 0;
    if (!mistakes.length) {
      const empty = document.createElement("p");
      empty.className = "mistake-empty";
      empty.textContent = "Все печати выбраны верно — повторение не требуется.";
      elements.mistakeList.replaceChildren(empty);
      return;
    }

    elements.mistakeList.replaceChildren(...mistakes.map((question) => {
      const item = document.createElement("article");
      item.className = "mistake-item";
      const title = document.createElement("strong");
      title.textContent = `${question.prompt} → ${question.completed}`;
      const explanation = document.createElement("p");
      explanation.textContent = question.explanation;
      item.append(title, explanation);
      return item;
    }));
  }

  function startReview() {
    if (!state.mistakes.length) return;
    state.reviewMode = true;
    reviewState = { questions: [...state.mistakes], index: 0 };
    screens.battle.classList.add("is-review");
    elements.reviewBattleExit.classList.remove("hidden");
    showScreen("battle");
    prepareReviewQuestion();
  }

  function prepareReviewQuestion() {
    const question = reviewState.questions[reviewState.index];
    const stageIndex = Number.isInteger(question.stageIndex) ? question.stageIndex : 0;
    const stage = CONFIG.stages[stageIndex];
    state.stageIndex = stageIndex;
    state.locked = false;
    elements.battleBackground.style.backgroundImage = `url("${stage.background}")`;
    elements.stageLabel.textContent = "Работа над ошибками";
    elements.turnCounter.textContent = `Слово ${reviewState.index + 1} из ${reviewState.questions.length}`;
    elements.enemyName.textContent = stage.name;
    elements.enemyAvatar.src = stage.sprite;
    elements.enemyAvatar.alt = stage.name;
    elements.enemyFigure.dataset.enemy = stage.id;
    elements.enemyFigure.classList.remove("is-defeated", "is-hit", "is-attacking");
    elements.enemyFigureImage.src = stage.sprite;
    elements.heroHpText.textContent = "РНО · без урона";
    elements.enemyHpText.textContent = "Повторение";
    elements.heroHpBar.style.width = "100%";
    elements.enemyHpBar.style.width = `${((reviewState.questions.length - reviewState.index) / reviewState.questions.length) * 100}%`;
    elements.comboValue.textContent = "—";
    elements.questionPrompt.textContent = question.prompt;
    elements.questionInstruction.textContent = "Выбери букву и направь энергию";
    elements.questionFeedback.textContent = "";
    elements.questionFeedback.className = "question-feedback";
    renderSeals(question);
    elements.questionZone.classList.remove("is-entering");
    void elements.questionZone.offsetWidth;
    elements.questionZone.classList.add("is-entering");
  }

  async function answerReviewBattle(selected) {
    if (state.locked) return;
    state.locked = true;
    const question = reviewState.questions[reviewState.index];
    const buttons = $$(".seal-button", elements.sealRow);
    buttons.forEach((button) => {
      button.disabled = true;
      if (button.dataset.letter === question.answer) button.classList.add("is-correct");
    });
    const correct = selected.dataset.letter === question.answer;
    if (correct) {
      elements.questionInstruction.textContent = "Верно — повторный удар точен";
      playAttack(true, false);
    } else {
      selected.classList.add("is-wrong");
      elements.questionInstruction.textContent = `Правильная буква: ${question.answer}`;
      playAttack(false, false);
    }
    await wait(CONFIG.explanationRevealMs);
    pendingResolution = { mode: "review", question, correct };
    if (correct) await continueAfterExplanation();
    else showExplanation(question, "review");
  }

  function exitReviewBattle() {
    pendingResolution = null;
    reviewState = null;
    state.reviewMode = false;
    state.locked = false;
    hideExplanation();
    screens.battle.classList.remove("is-review");
    elements.reviewBattleExit.classList.add("hidden");
    showScreen("results");
  }

  function plural(value, one, few, many) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function ensureAudio() {
    if (!soundEnabled || audioContext) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioContext = new AudioContext();
  }

  function tone(kind) {
    if (!soundEnabled) return;
    const presets = {
      click: [420, 500, .035, .009],
      dialogue: [294, 330, .05, .007],
      start: [220, 330, .11, .011],
      correct: [480, 760, .13, .035], wrong: [230, 110, .18, .045],
      impact: [145, 70, .16, .065], comboImpact: [330, 1080, .3, .06],
      combo: [420, 960, .35, .045], finalHit: [180, 680, .3, .06],
      stage: [220, 880, .5, .055], victory: [392, 1046, .65, .05],
      defeat: [210, 80, .55, .055], warning: [310, 155, .4, .04]
    };
    const preset = presets[kind];
    if (!preset) return;
    ensureAudio();
    if (!audioContext) return;
    if (audioContext.state === "suspended") audioContext.resume();
    const [from, to, duration, volume] = preset;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(from, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), audioContext.currentTime + duration);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function returnToMainHub() {
    if (siteMode) {
      window.HeavenBridge?.returnToHub({ completed: Boolean(state?.won) });
      return;
    }
    const hubUrl = new URL("../../../../index.html?screen=main", window.location.href).href;
    try {
      if (window.top && window.top !== window) window.top.location.assign(hubUrl);
      else window.location.assign(hubUrl);
    } catch (_error) {
      window.location.assign(hubUrl);
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    localStorage.setItem(STORAGE.sound, soundEnabled ? "on" : "off");
    elements.soundButton.setAttribute("aria-pressed", String(soundEnabled));
    elements.soundButton.setAttribute("aria-label", soundEnabled ? "Выключить звук" : "Включить звук");
    elements.soundButton.textContent = soundEnabled ? "♪" : "×";
    if (soundEnabled) { ensureAudio(); tone("dialogue"); }
  }

  function bindEvents() {
    elements.startButton.addEventListener("click", () => { startGame().catch(console.error); });
    elements.startHomeButton.addEventListener("click", returnToMainHub);
    elements.dialogueNext.addEventListener("click", advanceDialogue);
    elements.reviewButton.addEventListener("click", startReview);
    elements.replayButton.addEventListener("click", () => { startGame().catch(console.error); });
    elements.homeButton.addEventListener("click", returnToMainHub);
    elements.explanationContinue.addEventListener("click", continueAfterExplanation);
    elements.reviewBattleExit.addEventListener("click", exitReviewBattle);
    elements.finishDemoButton.addEventListener("click", finishDemoGame);
    elements.soundButton.addEventListener("click", toggleSound);
    document.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") && !event.target.closest("#soundButton")) tone("click");
    });

    document.addEventListener("keydown", (event) => {
      if (event.repeat) return;
      if (activeScreen === "battle" && !elements.explanationOverlay.classList.contains("hidden") && ["Enter", " "].includes(event.key)) {
        event.preventDefault();
        elements.explanationContinue.click();
      } else if (activeScreen === "battle" && ["1", "2", "3"].includes(event.key)) {
        $$(".seal-button", elements.sealRow)[Number(event.key) - 1]?.click();
      } else if (activeScreen === "dialogue" && ["Enter", " "].includes(event.key)) {
        event.preventDefault();
        elements.dialogueNext.click();
      } else if (activeScreen === "start" && event.key === "Enter") {
        elements.startButton.click();
      }
    });
  }

  async function boot() {
    try {
      bank = Array.isArray(window.GAME3_QUESTION_BANK) ? window.GAME3_QUESTION_BANK : [];
      if (bank.length < 17) throw new Error("Банк заданий не загрузился");
      if (bank.some((question) => !question.id || !question.prompt || !question.answer || !Array.isArray(question.options))) {
        throw new Error("В банке заданий есть повреждённая запись");
      }
      bindEvents();
      elements.soundButton.setAttribute("aria-pressed", String(soundEnabled));
      elements.soundButton.textContent = soundEnabled ? "♪" : "×";
      if (!window.HeavenAssetLoader || !window.MALBONTE_ASSET_BUNDLES) throw new Error("Загрузчик ресурсов не подключён");
      await ensureBundle("start");
      showScreen("start");
      warmNextBundle("intro");
    } catch (error) {
      console.error(error);
      elements.loadingText.textContent = `Не удалось запустить игру: ${error.message}`;
    }
  }

  boot();
})();
