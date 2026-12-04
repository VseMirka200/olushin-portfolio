/* Search metadata transcribed from the published documents. Keys are paths without extensions.
 * New documents remain filterable by filename/category/date even without a metadata entry.
 */
(() => {
  "use strict";
  const metadata = {
  "students/diplomas/17_2026-undated": [
    "Баранов Илья Павлович",
    "Большие вызовы"
  ],
  "students/diplomas/16_2026-undated": [
    "Щипко Максим Евгеньевич; Сажнева Анна Владимировна",
    "Студент, знания, творчество, карьера"
  ],
  "students/diplomas/15_2026-undated": [
    "Баранов Илья Павлович",
    "Наука в эпоху цифровых технологий"
  ],
  "students/diplomas/14_2026-undated": [
    "Баранов Илья",
    "Профессиональное образование и научное творчество — Поехали! Славгород"
  ],
  "students/diplomas/13_2026-undated": [
    "Кичко София; Емцев Андрей",
    "Профессиональное образование и научное творчество"
  ],
  "students/diplomas/12_2026-undated": [
    "Баранов Илья Павлович",
    "Территория решений — Поехали! Славгород"
  ],
  "students/diplomas/11_2026-undated": [
    "Баранов Илья Павлович",
    "Наука в деле — Техно-Старт"
  ],
  "students/diplomas/10_2026-undated": [
    "Баранов Илья Павлович",
    "Ступени профессионального и личностного роста"
  ],
  "students/diplomas/09_2026-undated": [
    "Баранов Илья Павлович",
    "Стипендиальный конкурс «Система»"
  ],
  "students/diplomas/08_2025-12-26": [
    "Баранов Илья Павлович",
    "Мое профессиональное завтра — 2025"
  ],
  "students/diplomas/07_2025-undated": [
    "Баранов Илья Павлович",
    "Инфографика в профессиональной деятельности"
  ],
  "students/diplomas/06_2025-05-30": [
    "Тарасенко Владислав Вячеславович",
    "Творчество в профессии: инновации, проблемы, перспективы"
  ],
  "students/diplomas/05_2025-05-30": [
    "Спиваков Александр Денисович",
    "Творчество в профессии: инновации, проблемы, перспективы"
  ],
  "students/diplomas/04_2025-undated": [
    "Спиваков Александр",
    "Профессиональное образование и научное творчество — Разработка мобильной игры"
  ],
  "students/certificates/01_2025-undated": [
    "Кейс Степан Данилович",
    "Водные артерии Земли"
  ],
  "students/certificates/02_2025-undated": [
    "Осипов Данил Романович",
    "Водные артерии Земли"
  ],
  "students/certificates/03_2025-03-20": [
    "Спиваков Александр Денисович",
    "Наука в эпоху цифровых технологий"
  ],
  "students/certificates/18_2026-04-18": [
    "Баранов Илья Павлович",
    "Всероссийский кибер-турнир «Неизвестная война»"
  ],
  "students/certificates/19_2026-04-18": [
    "Сажнева Анна Владимировна",
    "Всероссийский кибер-турнир «Неизвестная война»"
  ],
  "students/certificates/20_2026-04-18": [
    "Веркеев Виктор Русланович",
    "Всероссийский кибер-турнир «Неизвестная война»"
  ],
  "students/certificates/21_2026-10-06": [
    "Баранов Илья",
    "Всероссийская олимпиада по искусственному интеллекту 2026"
  ],
  "students/certificates/22_2026-11-16": [
    "Баранов Илья Павлович",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/23_2026-11-16": [
    "Веркеев Виктор Русланович",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/24_2026-11-16": [
    "Гардер Никита Александрович",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/25_2026-11-16": [
    "Гуйо Максим Анатольевич",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/26_2026-11-18": [
    "Захарченко Эльвира Игоревна",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/27_2026-11-16": [
    "Крутиков Сергей Васильевич",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/28_2026-11-16": [
    "Сажнева Анна Владимировна",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/29_2026-11-16": [
    "Сорокин Кирилл Иванович",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/30_2026-11-16": [
    "Щипко Максим Евгеньевич",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "students/certificates/31_2026-11-18": [
    "Иващенко Федор Дмитриевич",
    "Инженер программных проектов на Python. СПО. Офлайн — модуль 1, Айсмарт"
  ],
  "teacher/certificates/01_2025-undated": [
    "Олюшин Владислав Викторович",
    "Информационно-коммуникационные технологии в образовании и воспитании"
  ],
  "teacher/certificates/02_2025-10-07": [
    "Олюшин Владислав Викторович",
    "Всероссийский онлайн-зачет по финансовой грамотности — базовый уровень"
  ],
  "teacher/certificates/03_2025-10-07": [
    "Олюшин Владислав Викторович",
    "Всероссийский онлайн-зачет по финансовой грамотности — продвинутый уровень"
  ],
  "teacher/certificates/05_2025-05-22": [
    "Олюшин Владислав Викторович",
    "Лучший администратор баз данных"
  ],
  "teacher/certificates/10_2025-11-14": [
    "Олюшин Владислав Викторович",
    "Новые возможности и эффективные решения использования нейросетей в работе педагога"
  ],
  "teacher/certificates/12_2025-12-26": [
    "Олюшин Владислав Викторович",
    "Педагогическое мастерство — публикация материалов"
  ],
  "teacher/certificates/13_2025-12-26": [
    "Олюшин Владислав Викторович",
    "Педагогическое мастерство — участие"
  ],
  "teacher/certificates/15_2026-01-16": [
    "Олюшин Владислав Викторович",
    "Применение инновационных педагогических технологий"
  ],
  "teacher/certificates/17_2024-12-25": [
    "Олюшин Владислав Викторович",
    "Современный педагог. Кто он?"
  ],
  "teacher/certificates/23_2026-09-13": [
    "Олюшин Владислав Викторович",
    "ИТ-диктант"
  ],
  "teacher/certificates/24_2026-09-13": [
    "Олюшин Владислав Викторович",
    "ИТ-диктант PRO"
  ],
  "teacher/certificates/25_2026-09-13": [
    "Олюшин Владислав Викторович",
    "ИТ-диктант"
  ],
  "teacher/certificates/26_2026-undated": [
    "Олюшин Владислав Викторович",
    "Финансовый диктант — 2026"
  ],
  "teacher/certificates/28_2026-11-19": [
    "Олюшин Владислав Викторович",
    "Единство в многообразии — Мастер года"
  ],
  "teacher/diplomas/04_2025-undated": [
    "Олюшин Владислав Викторович",
    "Конкурс учебных кабинетов и мастерских"
  ],
  "teacher/diplomas/06_2025-undated": [
    "Олюшин Владислав Викторович",
    "Конкурс методических разработок"
  ],
  "teacher/diplomas/15_06_2025": [
    "Олюшин Владислав Викторович",
    "Современные подходы к обучению и воспитанию обучающихся"
  ],
  "teacher/diplomas/27_2026-09-24": [
    "Олюшин Владислав Викторович",
    "Атомный диктант"
  ],
  "teacher/gratitude/07_2025-03-20": [
    "Олюшин Владислав Викторович",
    "Наука в эпоху цифровых технологий"
  ],
  "teacher/gratitude/08_2025-undated": [
    "Олюшин Владислав Викторович",
    "Студент, знания, творчество, карьера"
  ],
  "teacher/gratitude/09_2025-05-30": [
    "Олюшин Владислав Викторович",
    "Творчество в профессии: инновации, проблемы, перспективы"
  ],
  "teacher/gratitude/11_2025-undated": [
    "Олюшин Владислав Викторович",
    "Инфографика в профессиональной деятельности"
  ],
  "teacher/gratitude/14_2026-undated": [
    "Олюшин Владислав Викторович",
    "Стипендиальный конкурс «Система»"
  ],
  "teacher/gratitude/16_2025-12-26": [
    "Олюшин Владислав Викторович",
    "Мое профессиональное завтра — 2025"
  ],
  "teacher/gratitude/18_2026-undated": [
    "Олюшин Владислав Викторович",
    "Ступени профессионального и личностного роста"
  ],
  "teacher/gratitude/19_2026-undated": [
    "Олюшин Владислав Викторович",
    "Территория решений"
  ],
  "teacher/gratitude/20_2026-03-19": [
    "Олюшин Владислав Викторович",
    "Наука в эпоху цифровых технологий"
  ],
  "teacher/gratitude/21_2026-04-18": [
    "Олюшин Владислав Викторович",
    "Всероссийский кибер-турнир «Неизвестная война»"
  ],
  "teacher/gratitude/22_2026-undated": [
    "Олюшин Владислав Викторович",
    "Акселератор: от идеи до воплощения — Акселератор Не стой на месте"
  ]
};
  const categories = {diplomas: "Дипломы", certificates: "Сертификаты", gratitude: "Благодарности"};
  const normalize = (value) => String(value).toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  function dateInfo(stem) {
    let match = stem.match(/^\d+_(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      const legacy = stem.match(/^(\d{2})_(\d{2})_(\d{4})$/);
      if (legacy) match = [legacy[0], legacy[3], legacy[2], legacy[1]];
    }
    if (match) {
      const [, year, month, day] = match;
      const iso = [year, month, day].join("-");
      const date = new Date(iso + "T00:00:00Z");
      if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso) {
        const academic = Number(month) >= 9 ? Number(year) : Number(year) - 1;
        return {year, iso, academic: academic + "–" + (academic + 1), key: year + month + day};
      }
    }
    const undated = stem.match(/^\d+_(\d{4})-undated$/);
    return undated
      ? {year: undated[1], iso: "", academic: "", key: undated[1] + "0000"}
      : {year: "", iso: "", academic: "", key: "00000000"};
  }

  function element(tag, attrs = {}, text = "") {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text) node.textContent = text;
    return node;
  }

  function select(name, values) {
    const control = element("select", {name});
    for (const [value, label] of values) control.append(element("option", {value}, label));
    return control;
  }

  function field(label, control) {
    const wrapper = element("label");
    wrapper.append(element("span", {}, label), control);
    return wrapper;
  }

  function initialize() {
    const first = document.querySelector(".md-typeset .portfolio-gallery");
    if (!first) return;
    const article = first.closest("article") || first.closest(".md-typeset");
    if (!article || article.querySelector(".achievement-filters")) return;
    const groups = [];
    for (const gallery of article.querySelectorAll(".portfolio-gallery")) {
      const list = gallery.querySelector("ul");
      if (!list) continue;
      const cards = [];
      for (const card of list.children) {
        const anchor = card.querySelector("a[href]");
        if (!anchor) continue;
        const pathname = decodeURIComponent(new URL(anchor.href, document.baseURI).pathname);
        const match = pathname.match(/\/content\/achievements\/(teacher|students)\/([^/]+)\/([^/]+)\.[^.\/]+$/i);
        if (!match) continue;
        const [, audience, category, stem] = match;
        const details = dateInfo(stem);
        const info = metadata[[audience, category, stem].join("/")] || [];
        const searchText = normalize([card.textContent, categories[category], stem, ...info].join(" "));
        if (info.length) {
          const description = element("div", {class: "achievement-description"});
          if (audience === "students" && info[0]) description.append(element("strong", {}, info[0]));
          if (info[1]) description.append(element("span", {}, info[1]));
          const paragraphs = card.querySelectorAll(":scope > p");
          const date = paragraphs[paragraphs.length - 1];
          if (date && paragraphs.length > 1) card.insertBefore(description, date);
          else card.append(description);
        }
        cards.push({card, category, stem, searchText, ...details});
      }
      if (cards.length) groups.push({gallery, list, heading: gallery.previousElementSibling, cards});
    }
    const all = groups.flatMap((group) => group.cards);
    if (!all.length) return;

    const form = element("form", {class: "achievement-filters", role: "search", "aria-label": "Поиск и фильтры наград"});
    const search = element("input", {type: "search", name: "q", placeholder: "Фамилия, мероприятие, дата…", autocomplete: "off"});
    const category = select("category", [["", "Все категории"], ...Object.entries(categories).filter(([key]) => all.some((item) => item.category === key))]);
    const years = [...new Set(all.map((item) => item.year).filter(Boolean))].sort().reverse();
    const year = select("year", [["", "Все годы"], ...years.map((value) => [value, value]), ["unknown", "Год не указан"]]);
    const academicYears = [...new Set(all.map((item) => item.academic).filter(Boolean))].sort().reverse();
    const academic = select("academic", [["", "Все учебные годы"], ...academicYears.map((value) => [value, value]), ["unknown", "Не определён"]]);
    const dateType = select("dateType", [["", "Любая дата"], ["known", "С точной датой"], ["unknown", "Без точной даты"]]);
    const from = element("input", {type: "date", name: "from"});
    const to = element("input", {type: "date", name: "to"});
    const sort = select("sort", [["new", "Сначала новые"], ["old", "Сначала старые"], ["name", "По имени файла"]]);
    const reset = element("button", {type: "reset", class: "md-button"}, "Сбросить");
    const status = element("div", {class: "achievement-status", role: "status", "aria-live": "polite"});
    const empty = element("p", {class: "achievement-empty", hidden: ""}, "Ничего не найдено. Измените запрос или сбросьте фильтры.");
    const grid = element("div", {class: "achievement-filter-grid"});
    grid.append(field("Категория", category), field("Год выдачи", year), field("Учебный год", academic), field("Точная дата", dateType), field("С даты", from), field("По дату", to), field("Сортировка", sort));
    const footer = element("div", {class: "achievement-filter-footer"});
    footer.append(status, reset);
    form.append(field("Поиск по наградам", search), grid, footer);
    const facts = article.querySelector(".portfolio-facts");
    if (facts) facts.after(form, empty);
    else groups[0].gallery.before(form, empty);

    function refresh() {
      const terms = normalize(search.value).split(" ").filter(Boolean);
      const invalidRange = Boolean(from.value && to.value && from.value > to.value);
      to.setCustomValidity(invalidRange ? "Дата окончания раньше даты начала" : "");
      let visible = 0;
      for (const group of groups) {
        const sorted = [...group.cards].sort((a, b) => {
          if (sort.value === "name") return a.stem.localeCompare(b.stem, "ru", {numeric: true});
          if (sort.value === "old") return a.key.localeCompare(b.key) || a.stem.localeCompare(b.stem, "ru", {numeric: true});
          return b.key.localeCompare(a.key) || b.stem.localeCompare(a.stem, "ru", {numeric: true});
        });
        let count = 0;
        for (const item of sorted) {
          const match = !invalidRange
            && terms.every((term) => item.searchText.includes(term))
            && (!category.value || item.category === category.value)
            && (!year.value || (year.value === "unknown" ? !item.year : item.year === year.value))
            && (!academic.value || (academic.value === "unknown" ? !item.academic : item.academic === academic.value))
            && (!dateType.value || (dateType.value === "known" ? Boolean(item.iso) : !item.iso))
            && (!from.value || Boolean(item.iso && item.iso >= from.value))
            && (!to.value || Boolean(item.iso && item.iso <= to.value));
          item.card.hidden = !match;
          group.list.append(item.card);
          if (match) count += 1;
        }
        group.gallery.hidden = count === 0;
        if (group.heading && /^H[2-6]$/.test(group.heading.tagName)) group.heading.hidden = count === 0;
        visible += count;
      }
      status.textContent = invalidRange ? "Проверьте диапазон дат." : "Найдено: " + visible + " из " + all.length;
      empty.hidden = visible !== 0 || invalidRange;
    }

    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("reset", () => requestAnimationFrame(refresh));
    refresh();
  }

  if (typeof document$ !== "undefined" && typeof document$.subscribe === "function") {
    document$.subscribe(initialize);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
