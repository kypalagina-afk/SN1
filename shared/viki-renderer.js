(() => {
  "use strict";

  const base = "games/lesson/assets/characters/";
  const catalog = {
    looks: [
      { id: "white-gold", price: 55, name: "Оголённая сталь", src: `${base}viki1/ChatGPT Image 10 авг. 2026 г., 23_38_25 (1).png` },
      { id: "fire", price: 125, name: "Жерло вулкана", src: `${base}viki1/ChatGPT Image 10 авг. 2026 г., 23_38_26 (2).png` },
      { id: "storm", price: 80, name: "Спокойное море", src: `${base}viki1/ChatGPT Image 10 авг. 2026 г., 23_38_27 (3).png` },
      { id: "dark-compass", price: 105, name: "Дева гнева", src: `${base}viki1/ChatGPT Image 10 авг. 2026 г., 23_38_27 (4).png` },
      { id: "silver-stars", price: 160, name: "Звёздное сияние", src: `${base}viki1/ChatGPT Image 10 авг. 2026 г., 23_41_32.png` },
    ],
    wings: [
      { id: "silver-angel", price: 45, name: "Серебряные ангельские", src: `${base}viki/v2/wings/wings-silver-angel.png` },
      { id: "black-moon", price: 70, name: "Чёрная луна", src: `${base}viki/v2/wings/wings-black-moon.png` },
      { id: "balance", price: 95, name: "Равновесие", src: `${base}viki/v2/wings/wings-light-dark.png` },
      { id: "gold-guardians", price: 130, name: "Золотые стражи", src: `${base}viki/v2/wings/wings-gold-dragon.png` },
      { id: "ice-fire", price: 180, name: "Лёд и пламя", src: `${base}viki/v2/wings/wings-ice-fire-phoenix.png` },
    ],
    base: { id: "base", name: "Базовый образ", src: `${base}viki/viki-base-look-approved-v3.png` },
  };

  function find(category, id) {
    return catalog[category]?.find((item) => item.id === id) || catalog[category]?.[0];
  }

  function render(target, equipped, options = {}) {
    if (!target) return null;
    const state = equipped || window.HeavenState?.get().wardrobe.equipped || {};
    const figure = document.createElement("span");
    figure.className = `story-viki ${options.className || ""}`.trim();
    if (state.base) {
      const image = new Image();
      image.className = "story-viki__layer story-viki__base";
      image.src = catalog.base.src;
      image.alt = "Вики в базовом образе";
      figure.append(image);
    } else {
      if (state.wingsSelected) {
        const wings = find("wings", state.wings);
        const wingImage = new Image();
        wingImage.className = "story-viki__layer story-viki__wings";
        wingImage.dataset.wingId = wings.id;
        wingImage.src = wings.src;
        wingImage.alt = "";
        figure.append(wingImage);
      }
      const look = find("looks", state.look);
      const lookImage = new Image();
      lookImage.className = "story-viki__layer story-viki__look";
      lookImage.src = look.src;
      lookImage.alt = `Вики: ${look.name}`;
      figure.append(lookImage);
    }
    target.replaceChildren(figure);
    return figure;
  }

  window.VikiRenderer = Object.freeze({ catalog, find, render });
})();
