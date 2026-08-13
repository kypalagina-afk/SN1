window.HEAVENLY_FLIGHT_QUESTION_BANK = {
  "meta": {
    "game": "Небесный полёт",
    "version": "final-handoff-2026-08-08",
    "topic": "Задание 10 ЕГЭ: приставки и связанные орфограммы",
    "questionCount": 50,
    "questionsPerRun": 20,
    "maxReturnedErrorsPerRun": 5,
    "categories": {
      "pre_pri": "ПРЕ-/ПРИ- и словарные случаи",
      "hard_soft_sign": "Ъ/Ь и отсутствие знака",
      "i_y_after_prefix": "И/Ы после приставок",
      "z_s": "З/С и похожие случаи",
      "other_prefixes": "ПРА-/ПРО-, неизменяемые и особые приставки"
    },
    "recommendedRunMix": {
      "pre_pri": 6,
      "hard_soft_sign": 5,
      "i_y_after_prefix": 3,
      "z_s": 3,
      "other_prefixes": 3
    },
    "optionGeneration": {
      "binary_duplicate_random": {
        "description": "На трёх облаках используются только два смысловых варианта. Один из них дублируется.",
        "duplicateCorrectProbability": 0.5,
        "rules": [
          "С вероятностью 50% дублировать правильный вариант: A/A/B.",
          "С вероятностью 50% дублировать неправильный вариант: A/B/B.",
          "После генерации обязательно перемешать три позиции.",
          "Нельзя позволять игроку определять ответ по принципу «одиночная буква всегда правильная»."
        ]
      },
      "three_unique": {
        "description": "Показывать три уникальных варианта в случайном порядке."
      }
    },
    "dashRule": "Символ «—» используется только в заданиях на Ъ/Ь как реальный вариант «ничего не вставлять».",
    "contentNote": "Методические объяснения сохранены по пользовательскому материалу; применены только отдельно согласованные правки."
  },
  "questions": [
    {
      "id": 1,
      "prompt": "В_явь",
      "answer": "Ъ",
      "full": "въявь",
      "category": "hard_soft_sign",
      "explanation": "Приставка на согласную перед йотированной буквой.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 2,
      "prompt": "Двух_якорный",
      "answer": "Ъ",
      "full": "двухъякорный",
      "category": "hard_soft_sign",
      "explanation": "После двух-, трёх-, четырёх- перед йотированной буквой пишется Ъ.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 3,
      "prompt": "Супер_яхта",
      "answer": "Ъ",
      "full": "суперъяхта",
      "category": "hard_soft_sign",
      "explanation": "После части супер-, оканчивающейся на согласную, перед йотированной буквой пишется Ъ.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 4,
      "prompt": "Гипер_ядро",
      "answer": "—",
      "full": "гиперядро",
      "category": "hard_soft_sign",
      "explanation": "Буква не вставляется: сложносокращённое слово (от «гиперон»).",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 5,
      "prompt": "Ад_ютант",
      "answer": "Ъ",
      "full": "адъютант",
      "category": "hard_soft_sign",
      "explanation": "Приставка на согласную перед йотированной буквой.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 6,
      "prompt": "Ар_ергард",
      "answer": "Ь",
      "full": "арьергард",
      "category": "hard_soft_sign",
      "explanation": "Внутри корня перед йотированной буквой пишется Ь.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 7,
      "prompt": "Трех_этажный",
      "answer": "—",
      "full": "трехэтажный",
      "category": "hard_soft_sign",
      "explanation": "Буква Э не йотированная, поэтому Ъ или Ь не нужны.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 8,
      "prompt": "Нев_южный день",
      "answer": "Ь",
      "full": "невьюжный день",
      "category": "hard_soft_sign",
      "explanation": "В корне перед йотированной буквой пишется Ь.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 9,
      "prompt": "Пан_европейский",
      "answer": "Ъ",
      "full": "панъевропейский",
      "category": "hard_soft_sign",
      "explanation": "Приставка на согласную перед йотированной буквой.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 10,
      "prompt": "Пр_славянский",
      "answer": "А",
      "full": "праславянский",
      "category": "other_prefixes",
      "explanation": "ПРА- имеет значение «древний».",
      "baseOptions": [
        "А",
        "О",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 11,
      "prompt": "Пр_американский",
      "answer": "О",
      "full": "проамериканский",
      "category": "other_prefixes",
      "explanation": "ПРО-: действующий в интересах Америки.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 12,
      "prompt": "Пр_советский",
      "answer": "О",
      "full": "просоветский",
      "category": "other_prefixes",
      "explanation": "ПРО-: действующий в интересах СССР.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 13,
      "prompt": "Пр_правительственный",
      "answer": "О",
      "full": "проправительственный",
      "category": "other_prefixes",
      "explanation": "ПРО-: действующий в интересах правительства.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 14,
      "prompt": "Пр_индоевропейский",
      "answer": "А",
      "full": "праиндоевропейский",
      "category": "other_prefixes",
      "explanation": "ПРА-: древний язык.",
      "baseOptions": [
        "А",
        "О",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 15,
      "prompt": "Двух_мпульсный",
      "answer": "И",
      "full": "двухимпульсный",
      "category": "i_y_after_prefix",
      "explanation": "После двух-, трёх-, четырёх- И сохраняется.",
      "mnemonic": "Сочетания ХЫ не бывает.",
      "baseOptions": [
        "И",
        "Ы"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 16,
      "prompt": "За_ндеветь",
      "answer": "И",
      "full": "заиндеветь",
      "category": "i_y_after_prefix",
      "explanation": "Приставка оканчивается на гласную, поэтому И сохраняется.",
      "baseOptions": [
        "И",
        "Ы"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 17,
      "prompt": "Об_ндеветь",
      "answer": "Ы",
      "full": "обындеветь",
      "category": "i_y_after_prefix",
      "explanation": "После русской приставки, оканчивающейся на согласный, И переходит в Ы.",
      "baseOptions": [
        "Ы",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 18,
      "prompt": "Вз_мать",
      "answer": "И",
      "full": "взимать",
      "category": "i_y_after_prefix",
      "explanation": "Исключение.",
      "mnemonic": "В слове вЗИМАть спряталась ЗИМА.",
      "baseOptions": [
        "И",
        "Ы"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 19,
      "prompt": "Без_нъекционный метод лечения",
      "answer": "Ы",
      "full": "безынъекционный метод лечения",
      "category": "i_y_after_prefix",
      "explanation": "После русской приставки, оканчивающейся на согласный, И переходит в Ы.",
      "baseOptions": [
        "Ы",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 20,
      "prompt": "Не_гибаемый",
      "answer": "С",
      "full": "несгибаемый",
      "category": "z_s",
      "explanation": "Здесь две приставки: НЕ- + С-.",
      "mnemonic": "Если видишь НЕ, его можно зачеркнуть и проверить слово без него.",
      "baseOptions": [
        "С",
        "З"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 21,
      "prompt": "Бе_вкусный",
      "answer": "З",
      "full": "безвкусный",
      "category": "z_s",
      "explanation": "Перед звонкой В пишется З.",
      "baseOptions": [
        "З",
        "С"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 22,
      "prompt": "Бли_сидящий",
      "answer": "З",
      "full": "близсидящий",
      "category": "z_s",
      "explanation": "Здесь нет приставки: два корня, значение — «сидит близко».",
      "baseOptions": [
        "З",
        "С"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 23,
      "prompt": "Не_дешний",
      "answer": "З",
      "full": "нездешний",
      "category": "z_s",
      "explanation": "З — часть корня ЗДЕСЬ.",
      "baseOptions": [
        "З",
        "С"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 24,
      "prompt": "Не_добный",
      "answer": "С",
      "full": "несдобный",
      "category": "z_s",
      "explanation": "С — часть корня СДОБА.",
      "baseOptions": [
        "С",
        "З"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 25,
      "prompt": "Пр_терпеться",
      "answer": "И",
      "full": "притерпеться",
      "category": "pre_pri",
      "explanation": "ПРИвыкнуть к чему-то неприятному, приспособиться.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 26,
      "prompt": "Рассказ без пр_крас",
      "answer": "И",
      "full": "рассказ без прикрас",
      "category": "pre_pri",
      "explanation": "Без добавления красок.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 27,
      "prompt": "Пр_увеличить",
      "answer": "Е",
      "full": "преувеличить",
      "category": "pre_pri",
      "explanation": "Очень увеличить.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 28,
      "prompt": "Седой пр_вратник",
      "answer": "И",
      "full": "седой привратник",
      "category": "pre_pri",
      "explanation": "Около врат.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 29,
      "prompt": "Непр_ходящие ценности",
      "answer": "Е",
      "full": "непреходящие ценности",
      "category": "pre_pri",
      "explanation": "Не проходят, не утрачиваются; вечные.",
      "mnemonic": "Есть ноги — И, нет ног — Е.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 30,
      "prompt": "Пр_зирать вдов и сирот",
      "answer": "И",
      "full": "призирать вдов и сирот",
      "category": "pre_pri",
      "explanation": "Давать ПРИют.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 31,
      "prompt": "Пр_стольный праздник",
      "answer": "Е",
      "full": "престольный праздник",
      "category": "pre_pri",
      "explanation": "От слова ПРЕСТОЛ; Е входит в основу слова.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 32,
      "prompt": "Пр_дать новый оттенок",
      "answer": "И",
      "full": "придать новый оттенок",
      "category": "pre_pri",
      "explanation": "Добавить.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 33,
      "prompt": "Непр_ступные скалы",
      "answer": "И",
      "full": "неприступные скалы",
      "category": "pre_pri",
      "explanation": "К ним нельзя ПРИблизиться.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 34,
      "prompt": "Пр_украсить",
      "answer": "И",
      "full": "приукрасить",
      "category": "pre_pri",
      "explanation": "Чуть-чуть украсить.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 35,
      "prompt": "Пр_даваться мечтам",
      "answer": "Е",
      "full": "предаваться мечтам",
      "category": "pre_pri",
      "explanation": "ПЕРЕдавать себя мечтам.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 36,
      "prompt": "Пр_вратности судьбы",
      "answer": "Е",
      "full": "превратности судьбы",
      "category": "pre_pri",
      "explanation": "ПЕРЕмены.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 37,
      "prompt": "Пр_емник царя",
      "answer": "Е",
      "full": "преемник царя",
      "category": "pre_pri",
      "explanation": "ПЕРЕнимает.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 38,
      "prompt": "Воспр_емник",
      "answer": "И",
      "full": "восприемник",
      "category": "pre_pri",
      "explanation": "ПРИнимает.",
      "baseOptions": [
        "И",
        "Е"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 39,
      "prompt": "Беспр_станно",
      "answer": "Е",
      "full": "беспрестанно",
      "category": "pre_pri",
      "explanation": "Не ПЕРЕставая.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 40,
      "prompt": "Чере_седельник",
      "answer": "С",
      "full": "чересседельник",
      "category": "z_s",
      "explanation": "Перед глухой согласной пишется С.",
      "baseOptions": [
        "С",
        "З"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 41,
      "prompt": "Ди_гармония",
      "answer": "С",
      "full": "дисгармония",
      "category": "z_s",
      "explanation": "Перед согласной пишется С.",
      "baseOptions": [
        "С",
        "З"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 42,
      "prompt": "Под_юбник",
      "answer": "Ъ",
      "full": "подъюбник",
      "category": "hard_soft_sign",
      "explanation": "После приставки на согласную перед йотированной буквой пишется Ъ.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 43,
      "prompt": "Супер_ёлка",
      "answer": "Ъ",
      "full": "суперъёлка",
      "category": "hard_soft_sign",
      "explanation": "После части супер-, оканчивающейся на согласную, перед йотированной Ё пишется Ъ.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 44,
      "prompt": "Пр_образ",
      "answer": "О",
      "full": "прообраз",
      "category": "other_prefixes",
      "explanation": "Образ будущего.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 45,
      "prompt": "Пр_амбула",
      "answer": "Е",
      "full": "преамбула",
      "category": "other_prefixes",
      "explanation": "ПЕРЕД основным действием.",
      "baseOptions": [
        "Е",
        "И",
        "О"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 46,
      "prompt": "Пр_терпеть унижения",
      "answer": "Е",
      "full": "претерпеть унижения",
      "category": "pre_pri",
      "explanation": "ПЕРЕжить, ПЕРЕтерпеть.",
      "baseOptions": [
        "Е",
        "И"
      ],
      "optionMode": "binary_duplicate_random"
    },
    {
      "id": 47,
      "prompt": "Прот_плазма",
      "answer": "О",
      "full": "протоплазма",
      "category": "other_prefixes",
      "explanation": "Неизменяемая приставка.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 48,
      "prompt": "Ультр_красный",
      "answer": "А",
      "full": "ультракрасный",
      "category": "other_prefixes",
      "explanation": "Неизменяемая приставка.",
      "baseOptions": [
        "А",
        "О",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 49,
      "prompt": "Пр_российский",
      "answer": "О",
      "full": "пророссийский",
      "category": "other_prefixes",
      "explanation": "Действующий в интересах России.",
      "baseOptions": [
        "О",
        "А",
        "Е"
      ],
      "optionMode": "three_unique"
    },
    {
      "id": 50,
      "prompt": "Фельд_егерь",
      "answer": "Ъ",
      "full": "фельдъегерь",
      "category": "hard_soft_sign",
      "explanation": "Исключение: запомни написание с Ъ.",
      "baseOptions": [
        "Ъ",
        "Ь",
        "—"
      ],
      "optionMode": "three_unique"
    }
  ]
};
