window.VIKI_ACHIEVEMENTS = [
  {
    "id": "first_choice",
    "name": "Первый выбор",
    "description": "Сделай первый сюжетный выбор.",
    "icon": "01-first-choice.png",
    "hidden": false,
    "condition": "story.choiceCount >= 1"
  },
  {
    "id": "first_purchase",
    "name": "Первая покупка",
    "description": "Купи первый предмет в гардеробе Вики.",
    "icon": "02-first-purchase.png",
    "hidden": false,
    "condition": "wardrobe.totalPurchased >= 1"
  },
  {
    "id": "wardrobe_complete",
    "name": "Королева гардероба",
    "description": "Собери весь доступный гардероб Вики.",
    "icon": "03-wardrobe-complete.png",
    "hidden": false,
    "condition": "all purchasable wardrobe items are purchased"
  },
  {
    "id": "perfect_lesson",
    "name": "Идеальный урок",
    "description": "Пройди «Урок в Школе Небес» без единой ошибки. Можно получить при повторном прохождении.",
    "icon": "04-perfect-lesson.png",
    "hidden": false,
    "condition": "games.lesson.perfectEver === true"
  },
  {
    "id": "perfect_flight",
    "name": "Идеальный полёт",
    "description": "Пройди «Небесный полёт» без единой ошибки. Можно получить при повторном прохождении.",
    "icon": "05-perfect-flight.png",
    "hidden": false,
    "condition": "games.flight.perfectEver === true"
  },
  {
    "id": "perfect_malbonte",
    "name": "Идеальное испытание",
    "description": "Пройди «Испытание Мальбонте» без единой ошибки. Можно получить при повторном прохождении.",
    "icon": "06-perfect-malbonte.png",
    "hidden": false,
    "condition": "games.malbonte.perfectEver === true"
  },
  {
    "id": "path_angel",
    "name": "Путь Ангела",
    "description": "Открой финал Ангела.",
    "icon": "07-path-angel.png",
    "hidden": false,
    "condition": "story.discoveredPaths includes 'angel'"
  },
  {
    "id": "path_demon",
    "name": "Путь Демона",
    "description": "Открой финал Демона.",
    "icon": "08-path-demon.png",
    "hidden": false,
    "condition": "story.discoveredPaths includes 'demon'"
  },
  {
    "id": "path_balance",
    "name": "Несущая равновесие",
    "description": "Открой секретный путь.",
    "icon": "09-hidden-balance.png",
    "hidden": true,
    "lockedName": "???",
    "lockedDescription": "Скрытое достижение",
    "condition": "story.discoveredPaths includes 'balance'"
  },
  {
    "id": "fate_collector",
    "name": "Коллекционер судеб",
    "description": "Открой все судьбы Вики.",
    "icon": "10-fate-collector.png",
    "hiddenUntil": "path_balance unlocked",
    "lockedName": "???",
    "lockedDescription": "Скрытое достижение",
    "condition": "story.discoveredPaths contains angel,demon,balance"
  },
  {
    "id": "heavenly_honor",
    "name": "Небесная отличница",
    "description": "Получите идеальное прохождение во всех трёх испытаниях. Не обязательно за одну сюжетную попытку.",
    "icon": "11-heavenly-honor.png",
    "hidden": false,
    "condition": "perfect_lesson && perfect_flight && perfect_malbonte"
  },
  {
    "id": "school_legend",
    "name": "Легенда Школы Небес",
    "description": "Собери все остальные достижения.",
    "icon": "12-school-legend.png",
    "hidden": false,
    "condition": "all achievements except school_legend are unlocked"
  }
];
