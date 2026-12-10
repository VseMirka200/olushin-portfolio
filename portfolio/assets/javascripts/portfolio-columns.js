(() => {
  "use strict";

  const selector = [
    ".portfolio-projects",
    ".portfolio-two-column",
    ".portfolio-gallery.grid.cards",
    ".portfolio-nav.grid.cards",
    ".portfolio-facts > ul",
  ].join(", ");
  const choices = [
    ["auto", "Авто"],
    ["1", "1 столбец"],
    ["2", "2 столбца"],
    ["3", "3 столбца"],
    ["4", "4 столбца"],
  ];
  let current = null;

  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function cardCount(grid) {
    const list = grid.matches(".grid.cards") ? grid.querySelector(":scope > ul") : grid;
    return list ? list.children.length : 0;
  }

  function minimumWidth(grid) {
    if (grid.matches(".portfolio-gallery")) return 140;
    if (grid.matches(".portfolio-facts > ul")) return 130;
    if (grid.matches(".portfolio-projects")) return 155;
    return 180;
  }

  function applyColumns(grid, preference) {
    if (!grid.clientWidth) return; // Скрытая фильтрами галерея обновится после показа.
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const capacity = Math.max(1, Math.floor((grid.clientWidth + gap) / (minimumWidth(grid) + gap)));
    const requested = preference === "auto" ? 3 : Number(preference);
    const count = Math.max(1, Math.min(requested, capacity, cardCount(grid)));
    const template = "repeat(" + count + ", minmax(0, 1fr))";
    if (grid.style.gridTemplateColumns !== template) grid.style.gridTemplateColumns = template;
  }

  function initialize() {
    const article = document.querySelector("article.md-typeset");
    if (current && current.article === article && article.contains(current.control)) return;
    if (current) {
      current.dispose();
      current = null;
    }
    if (!article) return;
    const grids = [...article.querySelectorAll(selector)].filter((grid) => cardCount(grid) > 1);
    if (!grids.length) return;

    const storageKey = "portfolio:columns:" + location.pathname.replace(/index\.html$/, "").replace(/\/$/, "");
    const control = create("div", "portfolio-column-control");
    const group = create("div", "portfolio-column-options");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Количество столбцов");
    const maximum = Math.min(4, Math.max(...grids.map(cardCount)));
    const buttons = new Map();
    for (const [value, caption] of choices) {
      if (value !== "auto" && Number(value) > maximum) continue;
      const button = create("button", "portfolio-column-button");
      button.type = "button";
      button.dataset.columns = value;
      button.setAttribute("aria-label", value === "auto" ? "Автоматическое количество столбцов" : caption);
      button.title = value === "auto" ? "Автоматическое количество столбцов" : caption;
      if (value !== "auto") {
        const icon = create("span", "portfolio-column-icon");
        icon.setAttribute("aria-hidden", "true");
        for (let n = 0; n < Number(value); n++) icon.append(create("span"));
        button.append(icon);
      }
      button.append(create("span", "", value === "auto" ? "Авто" : value));
      group.append(button);
      buttons.set(value, button);
    }
    let saved = "auto";
    try { saved = localStorage.getItem(storageKey) || "auto"; } catch (_) {}
    let preference = buttons.has(saved) ? saved : "auto";
    control.append(group);

    // Один переключатель управляет всеми сетками текущей страницы.
    const first = grids[0].matches(".portfolio-facts > ul") ? grids[0].parentElement : grids[0];
    const filters = article.querySelector(".achievement-filters");
    const homeNavigation = article.querySelector(".portfolio-home .portfolio-nav");
    if (filters) filters.after(control);
    else if (homeNavigation) homeNavigation.before(control);
    else first.before(control);

    const update = () => {
      for (const [value, button] of buttons) {
        button.setAttribute("aria-pressed", String(value === preference));
      }
      grids.forEach((grid) => applyColumns(grid, preference));
    };
    const onClick = (event) => {
      const button = event.target.closest("button[data-columns]");
      if (!button || !group.contains(button) || !buttons.has(button.dataset.columns)) return;
      preference = button.dataset.columns;
      try { localStorage.setItem(storageKey, preference); } catch (_) {}
      update();
    };
    group.addEventListener("click", onClick);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    if (observer) grids.forEach((grid) => observer.observe(grid));
    window.addEventListener("resize", update);
    update();
    current = {
      article, control,
      dispose() {
        observer?.disconnect();
        window.removeEventListener("resize", update);
        group.removeEventListener("click", onClick);
        control.remove();
      },
    };
  }

  // Поддержка обычной загрузки и навигации Material for MkDocs.
  if (typeof document$ !== "undefined" && typeof document$.subscribe === "function") {
    document$.subscribe(initialize);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
