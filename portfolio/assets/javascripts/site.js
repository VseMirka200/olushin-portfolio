(() => {
  "use strict";

  const root = new URL("../../", document.currentScript.src);
  const dark = window.matchMedia("(prefers-color-scheme: dark)");
  const preferenceKey = `portfolio-theme:${root.pathname}`;
  let preference;
  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Тема остаётся доступной и при отключённом хранилище браузера.
  }

  function applyTheme(toggle) {
    const slate = preference ? preference === "slate" : dark.matches;
    document.documentElement.dataset.mdColorScheme = slate ? "slate" : "default";
    toggle?.setAttribute("aria-label", slate ? "Включить светлую тему" : "Включить тёмную тему");
  }

  applyTheme();

  function normalize(text) {
    return text.toLocaleLowerCase("ru").replaceAll("ё", "е");
  }

  function excerpt(text, terms) {
    const normalized = normalize(text);
    const positions = terms.map((term) => normalized.indexOf(term)).filter((position) => position >= 0);
    if (!text || !positions.length) return "";
    const start = Math.max(0, Math.min(...positions) - 45);
    const end = Math.min(text.length, start + 155);
    return `${start ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
  }

  function initializeSearch() {
    const dialog = document.querySelector(".site-search");
    if (typeof dialog?.showModal !== "function") return;
    const open = document.querySelector("[data-open-search]");
    const query = document.getElementById("site-search-query");
    const status = dialog.querySelector("[data-search-status]");
    const results = dialog.querySelector("[data-search-results]");
    let index;
    let searchVersion = 0;

    function readIndex() {
      // Обычный скрипт работает и на хостинге, и при открытии страницы с диска.
      return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL("search/search_index.js", root);
        script.addEventListener("load", () => {
          const entries = window.portfolioSearchIndex;
          delete window.portfolioSearchIndex;
          script.remove();
          if (Array.isArray(entries)) resolve(entries);
          else reject(new Error("Индекс поиска отсутствует"));
        });
        script.addEventListener("error", () => {
          script.remove();
          reject(new Error("Не удалось загрузить индекс поиска"));
        });
        document.head.append(script);
      });
    }

    const loadIndex = () => {
      index ??= readIndex().catch((error) => {
        index = undefined;
        throw error;
      });
      return index;
    };

    async function search() {
      const version = ++searchVersion;
      const terms = normalize(query.value).match(/[\p{L}\p{N}]+/gu) ?? [];
      results.replaceChildren();
      if (!terms.length) {
        status.textContent = "Введите поисковый запрос";
        return;
      }
      status.textContent = "Поиск…";
      try {
        const entries = await loadIndex();
        if (version !== searchVersion) return;
        const matches = entries.map((entry) => {
          const title = normalize(entry.title);
          const page = normalize(entry.page);
          const text = normalize(entry.text);
          const scores = terms.map((term) => title.includes(term) ? 3 : text.includes(term) ? 2 : page.includes(term) ? 1 : 0);
          return { entry, score: scores.every(Boolean) ? scores.reduce((sum, value) => sum + value, 0) : 0 };
        }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
        status.textContent = matches.length ? `Найдено: ${matches.length}` : "Ничего не найдено";
        for (const { entry } of matches.slice(0, 20)) {
          const item = document.createElement("li");
          const link = document.createElement("a");
          const detail = document.createElement("small");
          link.href = new URL(entry.location, root);
          link.textContent = entry.title;
          const summary = excerpt(entry.text, terms);
          detail.textContent = entry.page === entry.title ? summary : `${entry.page}${summary ? ` · ${summary}` : ""}`;
          if (detail.textContent) link.append(detail);
          link.addEventListener("click", () => dialog.close());
          item.append(link);
          results.append(item);
        }
      } catch {
        if (version === searchVersion) status.textContent = "Не удалось загрузить поиск. Попробуйте ещё раз.";
      }
    }

    open.hidden = false;
    open.addEventListener("click", () => {
      dialog.showModal();
      search();
    });
    query.addEventListener("input", search);
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector("[data-toggle-theme]");
    applyTheme(toggle);
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      preference = document.documentElement.dataset.mdColorScheme === "slate" ? "default" : "slate";
      applyTheme(toggle);
      try { localStorage.setItem(preferenceKey, preference); } catch { /* Тема применяется к текущей странице. */ }
    });
    dark.addEventListener("change", () => applyTheme(toggle));

    const contents = document.querySelector(".site-toc details");
    if (contents) {
      const narrow = window.matchMedia("(max-width: 50rem)");
      const updateContents = () => { contents.open = !narrow.matches; };
      narrow.addEventListener("change", updateContents);
      contents.addEventListener("click", (event) => {
        if (narrow.matches && event.target.closest("a[href^='#']")) contents.open = false;
      });
      updateContents();
    }

    document.addEventListener("click", (event) => {
      for (const menu of document.querySelectorAll(".site-submenu[open]")) {
        if (!menu.contains(event.target)) menu.open = false;
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const menu = event.target.closest?.(".site-submenu[open]");
      if (menu) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
    initializeSearch();
  });
})();
