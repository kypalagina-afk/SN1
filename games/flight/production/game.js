(() => {
  "use strict";

  const siteMode = new URLSearchParams(window.location.search).get("site") === "1";
  const demoMode = siteMode && Boolean(window.HeavenState?.isDemo?.());

  const CONFIG = Object.freeze({
    questionsUrl: "../docs/03_heavenly-flight-questions-final.json",
    mainQuestionCount: 20,
    maxReturnedErrors: 5,
    startingLives: 5,
    feedbackRevealMs: 680,
    nextQuestionDelayMs: 700,
    speeds: {
      calm: { duration: 9000, preread: 1400 },
      normal: { duration: 6500, preread: 1200 },
      fast: { duration: 4800, preread: 900 },
    },
    // Временная экономика. При объединении игр меняется только этот блок.
    rewards: { main: 2, returned: 1, review: 1 },
    storageKey: "heavenlyFlight.v1",
  });

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const screens = {
    start: $("#screen-start"),
    game: $("#screen-game"),
    feedback: $("#screen-feedback"),
    end: $("#screen-end"),
  };

  const ui = {
    stage: $("#stage"), viki: $("#viki"), cloudLayer: $("#cloud-layer"), effects: $("#effects"),
    portal: $("#portal"), word: $("#word"), preread: $("#preread"), progress: $("#progress"),
    progressLabel: $("#progress-label"), hearts: $("#hearts"), livesPanel: $("#lives-panel"),
    combo: $("#combo"), crystals: $("#crystals"), feedbackTitle: $("#feedback-title"), feedbackWord: $("#feedback-word"),
    feedbackExplanation: $("#feedback-explanation"), feedbackMnemonic: $("#feedback-mnemonic"),
    resultScore: $("#result-score"), resultLives: $("#result-lives"), resultCombo: $("#result-combo"),
    resultCorrected: $("#result-corrected"), resultCrystals: $("#result-crystals"),
    endKicker: $("#end-kicker"), endTitle: $("#end-title"), endMessage: $("#end-message"),
    errorSummary: $("#error-summary"), errorList: $("#error-list"), reviewButton: $("#review-button"),
    startReviewButton: $("#start-review-button"), finishDemo: $("#finish-demo-flight"), toast: $("#toast"), loadingError: $("#loading-error"),
  };

  let bank = [];
  let selectedSpeed = "normal";
  let audioContext = null;
  let toastTimer = 0;
  let timers = new Set();
  let touchStartY = null;
  let state = createState();
  let saved = loadSave();

  function createState() {
    return {
      mode: "main", lane: 1, lives: CONFIG.startingLives, combo: 0, bestCombo: 0,
      crystalsAtStart: 0, earned: 0, mainSet: [], mainIndex: 0, mainCorrect: 0,
      current: null, currentIsReturn: false, returnQueue: [], returnedCount: 0,
      runErrors: new Map(), corrected: new Set(), reviewSet: [], reviewIndex: 0,
      locked: true, awaitingFeedback: false, finalLifeLost: false, paused: false,
    };
  }

  function defaultSave() {
    return { crystals: 0, errorIds: [], reviewRewardedIds: [], soundEnabled: true, bestCombo: 0 };
  }

  function loadSave() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CONFIG.storageKey));
      const result = { ...defaultSave(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
      if (siteMode) result.crystals = Math.max(demoMode ? 999 : 0, Number(window.HeavenBridge?.getCrystals?.()) || 0);
      return result;
    } catch { return defaultSave(); }
  }

  function persist() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(saved)); } catch { /* private/file mode */ }
  }

  function later(callback, delay) {
    const task = { id: 0, callback, remaining: delay, startedAt: performance.now() };
    task.id = window.setTimeout(() => {
      timers.delete(task);
      task.callback();
    }, delay);
    timers.add(task);
    return task;
  }

  function clearTimers() {
    timers.forEach((task) => window.clearTimeout(task.id));
    timers.clear();
  }

  function pauseTimers() {
    const now = performance.now();
    timers.forEach((task) => {
      window.clearTimeout(task.id);
      task.remaining = Math.max(0, task.remaining - (now - task.startedAt));
    });
  }

  function resumeTimers() {
    timers.forEach((task) => {
      task.startedAt = performance.now();
      task.id = window.setTimeout(() => {
        timers.delete(task);
        task.callback();
      }, task.remaining);
    });
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => {
      if (key === "feedback") return;
      const active = key === name;
      screen.hidden = !active;
      screen.classList.toggle("is-active", active);
    });
    if (name !== "feedback") {
      screens.feedback.hidden = true;
      screens.feedback.classList.remove("is-active");
    }
  }

  function showFeedbackOverlay() {
    screens.feedback.hidden = false;
    requestAnimationFrame(() => screens.feedback.classList.add("is-active"));
  }

  function hideFeedbackOverlay() {
    screens.feedback.classList.remove("is-active");
    screens.feedback.hidden = true;
  }

  function updateSoundButtons() {
    $$('[data-action="toggle-sound"]').forEach((button) => {
      button.setAttribute("aria-pressed", String(saved.soundEnabled));
      button.setAttribute("aria-label", saved.soundEnabled ? "Выключить звуки" : "Включить звуки");
      button.textContent = saved.soundEnabled ? "♪" : "×";
    });
  }

  function toggleSound() {
    saved.soundEnabled = !saved.soundEnabled;
    persist();
    updateSoundButtons();
    if (saved.soundEnabled) playTone("positive");
    showToast(saved.soundEnabled ? "Звуки включены" : "Звуки выключены");
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    ui.toast.textContent = message;
    ui.toast.hidden = false;
    toastTimer = window.setTimeout(() => { ui.toast.hidden = true; }, 2200);
  }

  function playTone(kind) {
    if (!saved.soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      const notes = kind === "positive" ? [523, 659, 784] : kind === "portal" ? [392, 523, 659, 880] : [210, 165];
      notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = kind === "negative" ? "triangle" : "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now + index * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.07, now + index * 0.07 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.07 + 0.22);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now + index * 0.07);
        oscillator.stop(now + index * 0.07 + 0.24);
      });
    } catch { /* audio is optional */ }
  }

  function selectBalancedSet() {
    const mix = { pre_pri: 6, hard_soft_sign: 5, i_y_after_prefix: 3, z_s: 3, other_prefixes: 3 };
    return shuffle(Object.entries(mix).flatMap(([category, count]) =>
      shuffle(bank.filter((question) => question.category === category)).slice(0, count),
    ));
  }

  function buildOptions(question) {
    if (question.optionMode !== "binary_duplicate_random") return shuffle(question.baseOptions);
    const wrong = question.baseOptions.find((option) => option !== question.answer);
    const duplicate = Math.random() < 0.5 ? question.answer : wrong;
    return shuffle([question.answer, wrong, duplicate]);
  }

  function formatPrompt(question, filled = false) {
    const replacement = filled
      ? `<span class="word__answer">${question.answer === "—" ? "" : question.answer}</span>`
      : '<span class="word__blank">_</span>';
    return question.prompt.replace("_", replacement);
  }

  function startRun(mode = "main") {
    if (!bank.length) return;
    clearTimers();
    state = createState();
    ui.finishDemo.hidden = true;
    state.mode = mode;
    state.crystalsAtStart = saved.crystals;
    state.mainSet = selectBalancedSet();
    state.reviewSet = mode === "review" ? shuffle(bank.filter((q) => saved.errorIds.includes(q.id))) : [];
    if (mode === "review" && !state.reviewSet.length) {
      showToast("Сохранённых ошибок пока нет");
      return;
    }
    ui.livesPanel.hidden = mode === "review";
    ui.progressLabel.textContent = mode === "review" ? "Повторение" : "Слово";
    ui.viki.className = "viki";
    ui.stage.classList.remove("is-paused");
    $("#pause-overlay").hidden = true;
    ui.portal.className = "portal";
    const portalImage = ui.portal.querySelector("img[data-src]");
    if (portalImage) {
      portalImage.src = portalImage.dataset.src;
      portalImage.removeAttribute("data-src");
    }
    ui.cloudLayer.innerHTML = "";
    hideFeedbackOverlay();
    showScreen("game");
    setLane(1);
    updateHud();
    later(nextQuestion, 350);
  }

  function nextQuestion() {
    clearTimers();
    state.locked = true;
    state.awaitingFeedback = false;
    ui.cloudLayer.innerHTML = "";
    ui.effects.innerHTML = "";
    ui.viki.classList.remove("is-correct", "is-wrong");

    if (state.mode === "review") {
      if (state.reviewIndex >= state.reviewSet.length) return finishRun(true);
      state.current = state.reviewSet[state.reviewIndex++];
      state.currentIsReturn = false;
    } else {
      const eligibleIndex = state.returnQueue.findIndex((item) => state.mainIndex >= item.afterMain);
      if (eligibleIndex >= 0 && state.returnedCount < CONFIG.maxReturnedErrors) {
        state.current = state.returnQueue.splice(eligibleIndex, 1)[0].question;
        state.currentIsReturn = true;
        state.returnedCount += 1;
      } else if (state.mainIndex < state.mainSet.length) {
        state.current = state.mainSet[state.mainIndex++];
        state.currentIsReturn = false;
      } else if (state.returnQueue.length && state.returnedCount < CONFIG.maxReturnedErrors) {
        state.current = state.returnQueue.shift().question;
        state.currentIsReturn = true;
        state.returnedCount += 1;
      } else {
        return portalFinish();
      }
    }

    updatePortal();
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    ui.word.classList.toggle("is-long", state.current.prompt.length > 17);
    ui.word.classList.toggle("is-very-long", state.current.prompt.length > 25);
    ui.word.innerHTML = formatPrompt(state.current, false);
    ui.preread.hidden = false;
    ui.preread.textContent = state.currentIsReturn ? "Ошибка возвращается…" : "Прочитай слово…";
    updateHud();
    const timing = CONFIG.speeds[selectedSpeed];
    later(() => {
      ui.preread.hidden = true;
      spawnClouds(buildOptions(state.current), timing.duration);
      state.locked = false;
      scheduleCollision(timing.duration);
    }, timing.preread);
  }

  function scheduleCollision(duration) {
    const cloud = $(".answer-cloud", ui.cloudLayer);
    if (!cloud) return;
    const cloudRect = cloud.getBoundingClientRect();
    const vikiRect = ui.viki.getBoundingClientRect();
    // У облака длинный прозрачный световой хвост, поэтому считаем контакт
    // только когда его видимая пухлая часть действительно накрыла Вики.
    const collisionLeft = vikiRect.right - cloudRect.width * 0.52;
    const distance = Math.max(0, cloudRect.left - collisionLeft);
    const totalTravel = window.innerWidth + 520;
    const progress = Math.max(0.2, Math.min(0.9, distance / totalTravel));
    later(resolveCollision, duration * progress);
  }

  function spawnClouds(options, duration) {
    ui.cloudLayer.innerHTML = "";
    options.forEach((option, lane) => {
      const cloud = document.createElement("div");
      cloud.className = "answer-cloud";
      cloud.dataset.lane = lane;
      cloud.dataset.option = option;
      cloud.style.setProperty("--flight-duration", `${duration}ms`);
      cloud.innerHTML = `<img src="../assets/answer-cloud.png" alt=""><span>${option}</span>`;
      ui.cloudLayer.append(cloud);
    });
  }

  function resolveCollision() {
    if (state.locked || !state.current) return;
    state.locked = true;
    const clouds = $$(".answer-cloud", ui.cloudLayer);
    clouds.forEach((cloud) => cloud.classList.add("is-paused"));
    const selected = clouds.find((cloud) => Number(cloud.dataset.lane) === state.lane);
    const correct = selected?.dataset.option === state.current.answer;

    if (correct) handleCorrect(selected);
    else handleWrong(selected, clouds);
  }

  function handleCorrect(selected) {
    selected?.classList.add("is-correct");
    ui.word.innerHTML = formatPrompt(state.current, true);
    ui.viki.classList.add("is-correct");
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    if (state.mode === "main" && !state.currentIsReturn) state.mainCorrect += 1;
    if (state.currentIsReturn) state.corrected.add(state.current.id);

    let reward = CONFIG.rewards.main;
    if (state.currentIsReturn) reward = CONFIG.rewards.returned;
    if (state.mode === "review") {
      const rewarded = new Set(saved.reviewRewardedIds);
      reward = rewarded.has(state.current.id) ? 0 : CONFIG.rewards.review;
      rewarded.add(state.current.id);
      saved.reviewRewardedIds = [...rewarded];
    }
    awardCrystals(reward);
    updateHud();
    createSparkles();
    playTone("positive");
    window.HeavenAudio?.playSfx("correct");

    if (demoMode && state.mode === "main") {
      ui.finishDemo.hidden = false;
      return;
    }
    const isLastMain = state.mode === "main" && !state.currentIsReturn && state.mainIndex === CONFIG.mainQuestionCount && !state.returnQueue.length;
    later(() => {
      ui.viki.classList.remove("is-correct");
      if (isLastMain) portalFinish(); else nextQuestion();
    }, CONFIG.nextQuestionDelayMs);
  }

  function handleWrong(selected, clouds) {
    selected?.classList.add("is-wrong");
    clouds.filter((cloud) => cloud.dataset.option === state.current.answer)
      .forEach((cloud) => cloud.classList.add("is-revealed"));
    state.combo = 0;
    ui.viki.classList.add("is-wrong");
    playTone("negative");
    window.HeavenAudio?.playSfx("wrong");
    recordError(state.current);

    if (state.mode === "main") {
      state.lives -= 1;
      if (!state.currentIsReturn && state.returnedCount + state.returnQueue.length < CONFIG.maxReturnedErrors) {
        state.returnQueue.push({ question: state.current, afterMain: state.mainIndex + 3 + Math.floor(Math.random() * 3) });
      }
      state.finalLifeLost = state.lives <= 0;
    }

    updateHud();
    if (demoMode && state.mode === "main") ui.finishDemo.hidden = false;
    later(showExplanation, CONFIG.feedbackRevealMs);
  }

  function finishDemoRun() {
    if (!demoMode) return;
    ui.finishDemo.hidden = true;
    hideFeedbackOverlay();
    finishRun(true);
  }

  function recordError(question) {
    state.runErrors.set(question.id, question);
    if (!saved.errorIds.includes(question.id)) saved.errorIds.push(question.id);
    persist();
    updateReviewButtons();
  }

  function showExplanation() {
    state.awaitingFeedback = true;
    ui.feedbackTitle.replaceChildren(
      document.createTextNode("Правильный ответ: "),
      Object.assign(document.createElement("span"), {
        className: "feedback-answer",
        textContent: state.current.answer,
      }),
    );
    const wordLabel = Object.assign(document.createElement("span"), {
      className: "feedback-word__label",
      textContent: "Верное написание",
    });
    const fullWord = document.createElement("strong");
    const insertionIndex = state.current.prompt.indexOf("_");
    if (state.current.answer !== "—" && insertionIndex >= 0) {
      fullWord.append(
        document.createTextNode(state.current.full.slice(0, insertionIndex)),
        Object.assign(document.createElement("span"), {
          className: "feedback-word__insert",
          textContent: state.current.full.slice(insertionIndex, insertionIndex + 1),
        }),
        document.createTextNode(state.current.full.slice(insertionIndex + 1)),
      );
    } else {
      fullWord.textContent = state.current.full;
    }
    ui.feedbackWord.replaceChildren(wordLabel, fullWord);
    ui.feedbackExplanation.textContent = state.current.explanation;
    if (state.current.mnemonic) {
      ui.feedbackMnemonic.textContent = `Запоминалка: ${state.current.mnemonic}`;
      ui.feedbackMnemonic.hidden = false;
    } else {
      ui.feedbackMnemonic.hidden = true;
    }
    showFeedbackOverlay();
  }

  function continueAfterFeedback() {
    if (!state.awaitingFeedback) return;
    state.awaitingFeedback = false;
    hideFeedbackOverlay();
    if (state.finalLifeLost) runFall();
    else later(nextQuestion, 160);
  }

  function runFall() {
    clearTimers();
    ui.cloudLayer.innerHTML = "";
    ui.viki.classList.remove("is-wrong");
    ui.viki.classList.add("is-falling");
    later(() => finishRun(false), 1050);
  }

  function portalFinish() {
    if (state.mode === "review") return finishRun(true);
    state.locked = true;
    ui.cloudLayer.innerHTML = "";
    ui.portal.className = "portal is-final";
    requestAnimationFrame(() => ui.viki.classList.add("is-portal-flight"));
    playTone("portal");
    later(() => finishRun(true), 1650);
  }

  function finishRun(success) {
    clearTimers();
    saved.bestCombo = Math.max(saved.bestCombo || 0, state.bestCombo);
    persist();
    showScreen("end");
    const isReview = state.mode === "review";
    ui.endKicker.textContent = isReview ? "Работа над ошибками" : success ? "Полёт завершён" : "Полёт прерван";
    ui.endTitle.textContent = isReview ? "Повторение завершено" : success ? "Небесные врата достигнуты" : "Вики потеряла высоту";
    ui.endMessage.textContent = isReview
      ? "Ты прошла весь сохранённый набор. Ошибки останутся доступными для дальнейшей тренировки."
      : success ? "Отличный полёт! Результаты и кристаллы сохранены." : "Кристаллы сохранены. Эти слова можно спокойно повторить и попробовать снова.";
    ui.resultScore.textContent = isReview ? `${state.reviewIndex} / ${state.reviewSet.length}` : `${state.mainCorrect} / ${CONFIG.mainQuestionCount}`;
    ui.resultLives.textContent = isReview ? "—" : String(Math.max(0, state.lives));
    ui.resultCombo.textContent = String(state.bestCombo);
    ui.resultCorrected.textContent = String(state.corrected.size);
    ui.resultCrystals.textContent = `+${state.earned}`;
    const errors = [...state.runErrors.values()];
    if (!isReview) {
      window.HeavenBridge?.recordErrors(errors);
      if (success) {
        window.HeavenBridge?.complete({
          completed: true,
          perfectRun: errors.length === 0,
          earnedCrystals: state.earned,
          errors,
        });
      }
    }
    ui.errorSummary.hidden = errors.length === 0;
    ui.errorList.innerHTML = errors.map((q) => `<li>${q.full}</li>`).join("");
    ui.reviewButton.hidden = saved.errorIds.length === 0;
  }

  function awardCrystals(amount) {
    if (!amount) return;
    saved.crystals += amount;
    window.HeavenBridge?.setCrystals(saved.crystals);
    state.earned += amount;
    persist();
    const gain = document.createElement("span");
    gain.className = "crystal-gain";
    gain.textContent = `+${amount} ✦`;
    gain.style.left = "76%";
    gain.style.top = "16%";
    ui.effects.append(gain);
    later(() => gain.remove(), 900);
  }

  function createSparkles() {
    const rect = ui.viki.getBoundingClientRect();
    for (let i = 0; i < 15; i += 1) {
      const spark = document.createElement("i");
      spark.className = "spark";
      spark.style.left = `${rect.left + rect.width * (0.3 + Math.random() * 0.7)}px`;
      spark.style.top = `${rect.top + rect.height * Math.random()}px`;
      spark.style.setProperty("--x", `${(Math.random() - 0.5) * 150}px`);
      spark.style.setProperty("--y", `${(Math.random() - 0.5) * 110}px`);
      ui.effects.append(spark);
      later(() => spark.remove(), 760);
    }
  }

  function updatePortal() {
    ui.portal.className = "portal";
    if (state.mode !== "main" || state.currentIsReturn) return;
    if (state.mainIndex === 18) ui.portal.classList.add("is-visible");
    if (state.mainIndex === 19) ui.portal.classList.add("is-near");
    if (state.mainIndex >= 20) ui.portal.classList.add("is-final");
  }

  function updateHud() {
    if (state.mode === "review") ui.progress.textContent = `${Math.max(1, state.reviewIndex)} / ${state.reviewSet.length}`;
    else ui.progress.textContent = state.currentIsReturn ? "Повтор" : `${Math.max(1, state.mainIndex)} / ${CONFIG.mainQuestionCount}`;
    ui.combo.textContent = `×${state.combo}`;
    ui.crystals.textContent = demoMode ? "999+" : String(saved.crystals);
    ui.hearts.innerHTML = Array.from({ length: CONFIG.startingLives }, (_, index) => {
      const full = index < state.lives;
      return `<img class="heart${full ? "" : " is-lost"}" src="../assets/heart-${full ? "full" : "empty"}.png" alt="${full ? "Полная" : "Потерянная"} жизнь">`;
    }).join("");
    ui.hearts.setAttribute("aria-label", `Осталось жизней: ${Math.max(0, state.lives)}`);
  }

  function setLane(nextLane) {
    state.lane = Math.max(0, Math.min(2, nextLane));
    const positions = [25, 50, 75];
    ui.viki.style.setProperty("--lane-y", `${positions[state.lane]}%`);
    ui.viki.setAttribute("aria-label", `Вики, ${["верхняя", "средняя", "нижняя"][state.lane]} высота`);
  }

  function updateReviewButtons() {
    const available = saved.errorIds.length > 0;
    ui.startReviewButton.hidden = !available;
    ui.reviewButton.hidden = !available;
  }

  function returnHome() {
    if (siteMode) {
      clearTimers();
      window.HeavenBridge?.returnToHub({ completed: state.mode === "main" && state.mainIndex >= CONFIG.mainQuestionCount });
      return;
    }
    clearTimers();
    state.locked = true;
    state.paused = false;
    ui.cloudLayer.innerHTML = "";
    ui.stage.classList.remove("is-paused");
    $("#pause-overlay").hidden = true;
    showScreen("start");
    updateReviewButtons();
  }

  function pauseGame() {
    if (state.paused || !screens.game.classList.contains("is-active") || state.awaitingFeedback) return;
    state.paused = true;
    pauseTimers();
    ui.stage.classList.add("is-paused");
    $("#pause-overlay").hidden = false;
    $("#pause-button").setAttribute("aria-label", "Игра на паузе");
  }

  function resumeGame() {
    if (!state.paused) return;
    state.paused = false;
    $("#pause-overlay").hidden = true;
    ui.stage.classList.remove("is-paused");
    $("#pause-button").setAttribute("aria-label", "Поставить игру на паузу");
    resumeTimers();
  }

  function bindEvents() {
    $$("[data-speed]").forEach((button) => button.addEventListener("click", () => {
      selectedSpeed = button.dataset.speed;
      $$("[data-speed]").forEach((item) => item.classList.toggle("is-selected", item === button));
    }));
    $("#start-button").addEventListener("click", () => startRun("main"));
    ui.startReviewButton.addEventListener("click", () => startRun("review"));
    $("#next-button").addEventListener("click", continueAfterFeedback);
    $("#again-button").addEventListener("click", () => startRun("main"));
    ui.reviewButton.addEventListener("click", () => startRun("review"));
    $("#home-button").addEventListener("click", returnHome);
    ui.finishDemo.addEventListener("click", finishDemoRun);
    $("#start-home-button").addEventListener("click", returnHome);
    $("#pause-button").addEventListener("click", pauseGame);
    $("#resume-button").addEventListener("click", resumeGame);
    $("#pause-restart-button").addEventListener("click", () => startRun(state.mode));
    $("#pause-home-button").addEventListener("click", returnHome);
    $$('[data-action="toggle-sound"]').forEach((button) => button.addEventListener("click", toggleSound));
    $$(".lane").forEach((lane) => lane.addEventListener("pointerdown", () => setLane(Number(lane.dataset.lane))));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && screens.game.classList.contains("is-active") && !state.awaitingFeedback) {
        event.preventDefault();
        state.paused ? resumeGame() : pauseGame();
        return;
      }
      if (!screens.game.classList.contains("is-active") || state.awaitingFeedback || state.paused) return;
      if (["ArrowUp", "w", "W", "ц", "Ц"].includes(event.key)) { event.preventDefault(); setLane(state.lane - 1); }
      if (["ArrowDown", "s", "S", "ы", "Ы"].includes(event.key)) { event.preventDefault(); setLane(state.lane + 1); }
    });

    ui.stage.addEventListener("touchstart", (event) => { touchStartY = event.changedTouches[0].clientY; }, { passive: true });
    ui.stage.addEventListener("touchend", (event) => {
      if (touchStartY == null) return;
      const delta = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(delta) > 35) setLane(state.lane + (delta > 0 ? 1 : -1));
      touchStartY = null;
    }, { passive: true });
  }

  async function init() {
    bindEvents();
    updateSoundButtons();
    updateReviewButtons();
    ui.crystals.textContent = demoMode ? "999+" : String(saved.crystals);
    try {
      // Банк встроен в комплект, чтобы index.html открывался двойным кликом.
      // fetch оставлен как запасной путь для дальнейшего серверного подключения.
      const embeddedBank = window.HEAVENLY_FLIGHT_QUESTION_BANK;
      if (embeddedBank?.questions) {
        bank = embeddedBank.questions;
      } else {
        const response = await fetch(CONFIG.questionsUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
      bank = data.questions;
      }
      if (!Array.isArray(bank) || bank.length !== 50) throw new Error("Unexpected question bank");
      const preview = new URLSearchParams(window.location.search).get("preview");
      if (preview === "game") startRun("main");
      if (preview === "feedback") {
        showScreen("game");
        state.current = bank.find((question) => question.id === 44) || bank[0];
        showExplanation();
      }
      if (preview === "end") {
        state.mainCorrect = 6;
        state.lives = 0;
        state.bestCombo = 3;
        state.earned = 12;
        [bank[43], bank[6], bank[10], bank[49]].forEach((question) => state.runErrors.set(question.id, question));
        finishRun(false);
      }
      if (preview === "pause") {
        startRun("main");
        later(pauseGame, 120);
      }
    } catch (error) {
      console.error(error);
      ui.loadingError.hidden = false;
    }
  }

  init();
})();
