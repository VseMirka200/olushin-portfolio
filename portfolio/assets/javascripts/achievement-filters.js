(() => {
  "use strict";

  const filenameOrder = new Intl.Collator("ru", {numeric: true});
  const orders = {
    name: (a, b) => filenameOrder.compare(a.name, b.name),
    old: (a, b) => a.dateKey.localeCompare(b.dateKey) || filenameOrder.compare(a.name, b.name),
    new: (a, b) => b.dateKey.localeCompare(a.dateKey) || filenameOrder.compare(b.name, a.name),
  };

  function normalize(value) {
    return value.toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function element(tag, attributes = {}, text = "") {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    return node;
  }

  function select(name, options) {
    const control = element("select", {name});
    for (const [value, label] of options) {
      control.append(element("option", {value}, label));
    }
    return control;
  }

  function yearOptions(cards, field, allLabel, unknownLabel) {
    const years = [...new Set(cards.map((card) => card[field]).filter(Boolean))].sort().reverse();
    const unknown = cards.some((card) => !card[field]) ? [["unknown", unknownLabel]] : [];
    return [["", allLabel], ...years.map((year) => [year, year]), ...unknown];
  }

  function field(label, control) {
    const wrapper = element("label");
    wrapper.append(element("span", {}, label), control);
    return wrapper;
  }

  function addDescription(card, person, event) {
    if (!person && !event) return;
    const description = element("div", {class: "achievement-description"});
    if (person) {
      const names = person.split(";").map((name) => name.trim()).filter(Boolean);
      const authors = element("strong");
      names.forEach((name, index) => {
        if (index > 0) authors.append(element("br"));
        authors.append(name + (index < names.length - 1 ? ";" : ""));
      });
      description.append(authors);
    }
    if (event) description.append(element("span", {}, event));

    // У изображения в конце указана дата, у PDF в конце находится кнопка.
    const paragraphs = card.querySelectorAll(":scope > p");
    const lastParagraph = paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : null;
    card.insertBefore(description, lastParagraph);
  }

  function readGroup(gallery) {
    const list = gallery.querySelector(":scope > ul");
    if (!list) return null;

    const {category, label, audience, kind} = gallery.dataset;
    const cards = [];
    // Генератор записывает данные на ссылке, сохраняя обычную Markdown-галерею.
    for (const card of list.children) {
      const link = card.querySelector("a[data-name]");
      if (!link) continue;
      const {name, year = "", date = "", academic = "", person = "", event = ""} = link.dataset;
      const filename = decodeURIComponent(name);
      const personName = decodeURIComponent(person);
      const eventName = decodeURIComponent(event);
      const searchText = normalize([card.textContent, label, filename, personName, eventName, year, date, decodeURIComponent(academic)].join(" "));
      // У материалов сведения уже присутствуют в Markdown и индексе поиска сайта.
      if (kind !== "materials") addDescription(card, audience === "students" ? personName : "", eventName);
      cards.push({
        card,
        category,
        name: filename,
        year,
        date,
        academic: decodeURIComponent(academic),
        dateKey: date || year,
        searchText,
      });
    }
    if (!cards.length) return null;

    const previous = gallery.previousElementSibling;
    const heading = previous?.matches("h2") ? previous : null;
    return {gallery, list, heading, category, label, cards};
  }

  function initialize() {
    const firstGallery = document.querySelector(".md-typeset .portfolio-gallery[data-category]");
    const article = firstGallery?.closest(".md-typeset");
    if (!article || article.querySelector(".achievement-filters")) return;

    const galleries = article.querySelectorAll(".portfolio-gallery[data-category]");
    const groups = Array.from(galleries, readGroup).filter(Boolean);
    const all = groups.flatMap((group) => group.cards);
    if (!all.length) return;

    const materials = galleries[0]?.dataset.kind === "materials";
    const form = element("form", {
      class: "achievement-filters",
      role: "search",
      "aria-label": materials ? "Поиск и фильтры материалов" : "Поиск и фильтры наград",
    });
    const search = element("input", {
      type: "search",
      name: "q",
      placeholder: materials ? "Название, автор, мероприятие, год…" : "Фамилия, мероприятие, дата…",
      autocomplete: "off",
    });
    const category = select("category", [
      ["", "Все категории"],
      ...new Map(groups.map(({category, label}) => [category, label])),
    ]);
    const year = select("year", yearOptions(all, "year", "Все годы", "Год не указан"));
    const academic = select("academic", yearOptions(all, "academic", "Все учебные годы", "Не определён"));
    const dateType = select("dateType", [
      ["", "Любая дата"],
      ["known", "С точной датой"],
      ["unknown", "Без точной даты"],
    ]);
    const from = element("input", {type: "date", name: "from"});
    const to = element("input", {type: "date", name: "to"});
    const sort = select("sort", [
      ["new", "Сначала новые"],
      ["old", "Сначала старые"],
      ["name", "По имени файла"],
    ]);
    const reset = element("button", {type: "reset", class: "md-button"}, "Сбросить");
    const status = element("div", {class: "achievement-status", role: "status"});
    const empty = element(
      "p",
      {class: "achievement-empty", hidden: ""},
      "Ничего не найдено. Измените запрос или сбросьте фильтры.",
    );
    const grid = element("div", {class: "achievement-filter-grid"});
    grid.append(
      ...(category.options.length > 2 ? [field("Категория", category)] : []),
      ...(year.options.length > 2 ? [field(materials ? "Год" : "Год выдачи", year)] : []),
    );
    const datedCount = all.filter((card) => card.date).length;
    const advanced = element("details", {class: "achievement-filter-advanced"});
    const advancedGrid = element("div", {class: "achievement-filter-grid"});
    advancedGrid.append(
      ...(academic.options.length > 2 ? [field("Учебный год", academic)] : []),
      ...(datedCount > 0 && datedCount < all.length ? [field("Точная дата", dateType)] : []),
      ...(datedCount > 0 ? [field("С даты", from), field("По дату", to)] : []),
      field("Сортировка", sort),
    );
    advanced.append(element("summary", {}, "Фильтры и сортировка"), advancedGrid);
    const footer = element("div", {class: "achievement-filter-footer"});
    footer.append(status, reset);
    form.append(field(materials ? "Поиск по материалам" : "Поиск по наградам", search));
    if (grid.childElementCount) form.append(grid);
    form.append(advanced, footer);

    const facts = article.querySelector(".portfolio-facts");
    if (facts) facts.after(form, empty);
    else (groups[0].heading || groups[0].gallery).before(form, empty);

    let activeOrder;
    function refresh() {
      const terms = normalize(search.value).split(" ").filter(Boolean);
      const invalidRange = Boolean(from.value && to.value && from.value > to.value);
      to.setCustomValidity(invalidRange ? "Дата окончания раньше даты начала" : "");

      const order = sort.value;
      // Поиск меняет видимость карточек. Порядок DOM обновляется при смене сортировки.
      if (order !== activeOrder) {
        for (const {list, cards} of groups) {
          list.append(...[...cards].sort(orders[order]).map(({card}) => card));
        }
        activeOrder = order;
      }

      const selectedYear = year.value === "unknown" ? "" : year.value;
      const selectedAcademic = academic.value === "unknown" ? "" : academic.value;
      let visible = 0;
      for (const {gallery, heading, cards} of groups) {
        let count = 0;
        for (const item of cards) {
          const match = !invalidRange
            && terms.every((term) => item.searchText.includes(term))
            && (!category.value || item.category === category.value)
            && (!year.value || item.year === selectedYear)
            && (!academic.value || item.academic === selectedAcademic)
            && (!dateType.value || Boolean(item.date) === (dateType.value === "known"))
            && (!from.value || item.date >= from.value)
            && (!to.value || Boolean(item.date && item.date <= to.value));
          item.card.hidden = !match;
          if (match) count += 1;
        }
        gallery.hidden = count === 0;
        if (heading) heading.hidden = gallery.hidden;
        visible += count;
      }
      const message = invalidRange ? "Проверьте диапазон дат." : `Найдено: ${visible} из ${all.length}`;
      if (status.textContent !== message) status.textContent = message;
      empty.hidden = visible !== 0 || invalidRange;
    }

    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("reset", () => requestAnimationFrame(refresh));
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
