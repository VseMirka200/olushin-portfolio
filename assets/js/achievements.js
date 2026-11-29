const GALLERY_FILE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'pdf']);

// Пути указываются относительно папок content/achievements/teacher и content/achievements/students.
// Список встроен в скрипт, чтобы галерея работала и при открытии страницы с диска.
const ACHIEVEMENT_FILES = Object.freeze({
  teacher: [
    'certificates/01_2025-undated.webp',
    'certificates/02_2025-10-07.webp',
    'certificates/03_2025-10-07.webp',
    'diplomas/04_2025-undated.webp',
    'certificates/05_2025-05-22.webp',
    'diplomas/06_2025-undated.webp',
    'diplomas/15_06_2025.webp',
    'gratitude/07_2025-03-20.webp',
    'gratitude/08_2025-undated.webp',
    'gratitude/09_2025-05-30.webp',
    'certificates/10_2025-11-14.webp',
    'gratitude/11_2025-undated.webp',
    'certificates/12_2025-12-26.webp',
    'certificates/13_2025-12-26.webp',
    'gratitude/14_2026-undated.webp',
    'certificates/15_2026-01-16.webp',
    'gratitude/16_2025-12-26.webp',
    'certificates/17_2024-12-25.webp',
    'gratitude/18_2026-undated.webp',
    'gratitude/19_2026-undated.webp',
    'gratitude/20_2026-03-19.webp',
    'gratitude/21_2026-04-18.webp',
    'gratitude/22_2026-undated.webp',
    'certificates/23_2026-09-13.webp',
    'certificates/24_2026-09-13.webp',
    'certificates/25_2026-09-13.webp',
    'certificates/26_2026-undated.webp',
    'diplomas/27_2026-09-24.webp',
    'certificates/28_2026-11-19.webp',
  ],
  students: [
    'certificates/01_2025-undated.webp',
    'certificates/02_2025-undated.webp',
    'certificates/03_2025-03-20.webp',
    'diplomas/04_2025-undated.webp',
    'diplomas/05_2025-05-30.webp',
    'diplomas/06_2025-05-30.webp',
    'diplomas/07_2025-undated.webp',
    'diplomas/08_2025-12-26.webp',
    'diplomas/09_2026-undated.webp',
    'diplomas/10_2026-undated.webp',
    'diplomas/11_2026-undated.webp',
    'diplomas/12_2026-undated.webp',
    'diplomas/13_2026-undated.webp',
    'diplomas/14_2026-undated.webp',
    'diplomas/15_2026-undated.webp',
    'diplomas/16_2026-undated.webp',
    'diplomas/17_2026-undated.webp',
    'certificates/18_2026-04-18.webp',
    'certificates/19_2026-04-18.webp',
    'certificates/20_2026-04-18.webp',
    'certificates/21_2026-10-06.webp',
  ],
});

/**
 * Собирает плитки из каталога и применяет фильтры и сортировку.
 * Параметры галереи и панель фильтров задаются в HTML через атрибуты data-gallery-*.
 */
class AchievementGallery {
  constructor(gallery) {
    this.gallery = gallery;
    this.collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });
  }

  init() {
    this.controls = this.getControls();
    this.config = this.getConfig();
    if (!this.controls || !this.config) {
      this.renderStatus('Ошибка конфигурации галереи.');
      return;
    }

    this.items = this.config.files
      .map((entry) => this.normalizeItem(entry))
      .filter(Boolean);
    this.populateAcademicYearControl(this.controls.academicYear, this.items);
    this.resetControls();
    this.bindControls();
    this.render();
  }

  getConfig() {
    const { dataset } = this.gallery;
    const baseUrl = dataset.galleryBase;
    const files = ACHIEVEMENT_FILES[dataset.galleryId];
    if (!baseUrl || !files) return null;

    return {
      baseUrl: baseUrl.replace(/\/$/, ''),
      files,
      defaultCategory: this.normalizeCategory(dataset.galleryCategory),
      defaultSort: this.normalizeSort(dataset.gallerySort),
      titles: {
        diplomas: dataset.galleryTitle || 'Диплом',
        certificates: dataset.galleryTitleCertificates || 'Сертификат',
        gratitude: dataset.galleryTitleGratitude || 'Благодарность',
      },
    };
  }

  getControls() {
    const id = this.gallery.dataset.galleryId;
    const root = id
      ? document.querySelector(`[data-gallery-controls][data-gallery-target="${id}"]`)
      : null;
    if (!root) return null;

    const controls = {
      category: root.querySelector('[data-gallery-category]'),
      academicYear: root.querySelector('[data-gallery-academic-year]'),
      sortButtons: Array.from(root.querySelectorAll('[data-gallery-sort-field]')),
      from: root.querySelector('[data-gallery-from]'),
      to: root.querySelector('[data-gallery-to]'),
      clear: root.querySelector('[data-gallery-clear]'),
    };
    return controls.category && controls.academicYear && controls.sortButtons.length
      && controls.from && controls.to && controls.clear ? controls : null;
  }

  resetControls() {
    const { controls, config } = this;
    controls.category.value = config.defaultCategory;
    controls.academicYear.value = 'all';
    this.sortValue = config.defaultSort;
    // Обновляем подписи стилизованных списков без отдельной перерисовки для каждого фильтра.
    controls.category.dispatchEvent(new Event('themed-select-sync'));
    controls.academicYear.dispatchEvent(new Event('themed-select-sync'));
    this.updateSortButtons();
  }

  bindControls() {
    const { controls } = this;
    [controls.category, controls.academicYear, controls.from, controls.to].forEach((control) => {
      control.addEventListener('change', () => this.render());
    });

    controls.sortButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const field = button.dataset.gallerySortField;
        const [activeField, activeDirection] = this.sortValue.split('-');
        const direction = activeField === field
          ? (activeDirection === 'asc' ? 'desc' : 'asc')
          : (field === 'date' ? 'desc' : 'asc');
        this.sortValue = this.normalizeSort(`${field}-${direction}`);
        this.updateSortButtons();
        this.render();
      });
    });

    controls.clear.addEventListener('click', () => {
      controls.from.value = '';
      controls.to.value = '';
      this.resetControls();
      this.render();
    });
  }

  updateSortButtons() {
    const [activeField, activeDirection] = this.sortValue.split('-');
    this.controls.sortButtons.forEach((button) => {
      const field = button.dataset.gallerySortField;
      const isActive = field === activeField;
      const direction = button.querySelector('.gallery-sort-column__direction');
      const label = field === 'date' ? 'дате' : 'имени';
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
      button.setAttribute('aria-label', isActive
        ? `Сортировка по ${label}, ${activeDirection === 'desc' ? 'по убыванию' : 'по возрастанию'}. Изменить направление`
        : `Сортировать по ${label}`);
      if (direction) direction.textContent = isActive ? (activeDirection === 'desc' ? '↓' : '↑') : '↕';
    });
  }

  normalizeItem(entry) {
    const path = typeof entry === 'string' ? entry.trim() : String(entry?.path || '').trim();
    if (!path || (typeof entry === 'object' && entry.type && entry.type !== 'file')) return null;

    const name = path.split('/').filter(Boolean).pop() || '';
    if (!this.isAllowedFile(name)) return null;

    return {
      name,
      relativePath: path.replace(/^\/+/, ''),
      category: this.getCategory(path),
      date: this.extractDate(name),
      isPdf: name.toLowerCase().endsWith('.pdf'),
      displayName: name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim(),
    };
  }

  isAllowedFile(name) {
    const extension = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
    return GALLERY_FILE_EXTENSIONS.has(extension);
  }

  getCategory(path) {
    const segments = path.toLowerCase().split('/');
    if (segments.includes('certificates')) return 'certificates';
    if (segments.includes('gratitude')) return 'gratitude';
    return 'diplomas';
  }

  normalizeCategory(value) {
    const category = String(value || '').toLowerCase();
    return ['all', 'diplomas', 'certificates', 'gratitude'].includes(category) ? category : 'all';
  }

  normalizeSort(value) {
    const [fieldValue, directionValue] = String(value || '').split('-');
    const field = fieldValue === 'date' ? 'date' : 'name';
    const direction = directionValue === 'desc' ? 'desc' : 'asc';
    return `${field}-${direction}`;
  }

  // Проверяет дату в формате ДД.ММ.ГГГГ. Верхняя граница диапазона включает весь указанный день.
  parseDateInput(value, endOfDay = false) {
    const match = String(value || '').trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) return null;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day, endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0, endOfDay ? 999 : 0);

    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date.getTime();
  }

  // Поддерживает старые имена ДД_ММ_ГГГГ и имена с датой ГГГГ-ММ-ДД.
  extractDate(name) {
    const value = name.replace(/\.[^.]+$/, '');
    const dayFirstDate = value.match(/^(\d{1,2})_(\d{1,2})_(20\d{2})$/);
    if (dayFirstDate) {
      return this.parseDateInput(`${dayFirstDate[1]}.${dayFirstDate[2]}.${dayFirstDate[3]}`);
    }
    const fullDate = value.match(/(20\d{2})[-_.](\d{1,2})[-_.](\d{1,2})/);
    if (fullDate) {
      const date = new Date(Number(fullDate[1]), Number(fullDate[2]) - 1, Number(fullDate[3]));
      return date.getTime();
    }

    // Если указан только год, для сортировки и фильтров используется 1 января.
    const year = value.match(/(?:^|\D)(20\d{2})(?:\D|$)/);
    return year ? new Date(Number(year[1]), 0, 1).getTime() : null;
  }

  render() {
    if (!this.items.length) {
      this.renderStatus('В каталоге пока нет наград.');
      return;
    }

    const { controls } = this;
    const category = this.normalizeCategory(controls.category.value);
    const academicYear = controls.academicYear.value;
    const from = this.parseDateInput(controls.from.value);
    const to = this.parseDateInput(controls.to.value, true);

    let items = category === 'all'
      ? [...this.items]
      : this.items.filter((item) => item.category === category);

    if (academicYear !== 'all') {
      items = items.filter((item) => this.getAcademicYear(item)?.key === academicYear);
    }

    if (from || to) {
      items = items.filter((item) => {
        if (!item.date) return false;
        return (!from || item.date >= from) && (!to || item.date <= to);
      });
    }

    items = this.sortItems(items);
    if (!items.length) {
      this.renderStatus(from || to
        ? 'Нет наград в выбранном диапазоне.'
        : 'По выбранным параметрам наград пока нет.');
      return;
    }

    this.renderItems(items);
  }

  sortItems(items) {
    const [field, direction] = this.sortValue.split('-');
    const factor = direction === 'desc' ? -1 : 1;

    return items.sort((left, right) => {
      if (field === 'date') {
        if (left.date && right.date && left.date !== right.date) return (left.date - right.date) * factor;
        if (left.date && !right.date) return -1;
        if (!left.date && right.date) return 1;
      }
      return this.collator.compare(left.name, right.name) * factor;
    });
  }

  buildFileUrl(baseUrl, relativePath) {
    const encodedPath = relativePath
      .split('/')
      .filter(Boolean)
      .map((part) => encodeURIComponent(part))
      .join('/');
    return `${baseUrl}/${encodedPath}`;
  }

  getAcademicYear(item) {
    if (!item.date) return null;

    const date = new Date(item.date);
    const year = date.getFullYear();
    // Учебный год начинается в сентябре и хранится по году его начала.
    const startYear = date.getMonth() >= 8 ? year : year - 1;
    return {
      key: String(startYear),
      startYear,
      title: `${startYear}\u2013${startYear + 1}`,
    };
  }

  populateAcademicYearControl(control, items) {
    const years = [...new Map(items
      .map((item) => this.getAcademicYear(item))
      .filter(Boolean)
      .map((year) => [year.key, year])).values()]
      .sort((left, right) => right.startYear - left.startYear);

    const options = [new Option('Все учебные годы', 'all')];
    years.forEach((year) => options.push(new Option(year.title, year.key)));
    control.replaceChildren(...options);
  }

  renderItems(items) {
    const { config } = this;
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const src = this.buildFileUrl(config.baseUrl, item.relativePath);
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.tabIndex = 0;
      tile.setAttribute('role', 'button');
      tile.dataset.img = src;
      tile.dataset.award = item.relativePath;

      const media = document.createElement('div');
      media.className = 'tile-media';

      if (item.isPdf) {
        const frame = document.createElement('iframe');
        frame.className = 'tile-pdf__preview';
        frame.src = `${src}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`;
        frame.title = `${config.titles[item.category]} ${index + 1}`;
        frame.loading = 'lazy';
        frame.tabIndex = -1;
        frame.setAttribute('aria-hidden', 'true');
        media.appendChild(frame);
      } else {
        const image = document.createElement('img');
        image.src = src;
        image.alt = `${config.titles[item.category]}: ${item.displayName}`;
        image.loading = 'lazy';
        image.decoding = 'async';
        media.appendChild(image);
      }

      const badge = document.createElement('span');
      badge.className = 'tile-format__badge';
      badge.textContent = item.name.split('.').pop().toUpperCase().replace('JPEG', 'JPG');
      media.appendChild(badge);
      tile.appendChild(media);
      fragment.appendChild(tile);
    });

    this.gallery.replaceChildren(fragment);
  }

  renderStatus(text) {
    const status = document.createElement('p');
    status.className = 'gallery-status';
    status.textContent = text;
    this.gallery.replaceChildren(status);
  }
}

/**
 * Добавляет стилизованный список к исходному элементу select.
 * Фильтр читает значение из select и реагирует на событие change при выборе пункта.
 */
class ThemedSelect {
  static nextId = 1;

  constructor(select, onOpen) {
    this.select = select;
    this.onOpen = onOpen;
    this.root = null;
    this.button = null;
    this.value = null;
    this.list = null;
    this.options = [];

    this.sync = this.sync.bind(this);
    this.onListKeyDown = this.onListKeyDown.bind(this);
  }

  init() {
    if (this.select.dataset.themedSelectReady === 'true') return;

    const id = `themed-select-${ThemedSelect.nextId++}`;
    this.root = document.createElement('div');
    this.root.className = 'themed-select';

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.id = `${id}-button`;
    this.button.className = 'themed-select__button';
    this.button.setAttribute('aria-haspopup', 'listbox');
    this.button.setAttribute('aria-expanded', 'false');
    this.button.setAttribute('aria-controls', `${id}-list`);
    this.button.setAttribute('aria-label', this.select.getAttribute('aria-label') || 'Выбор значения');

    this.value = document.createElement('span');
    this.value.className = 'themed-select__value';

    const arrow = document.createElement('span');
    arrow.className = 'themed-select__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    this.button.append(this.value, arrow);

    this.list = document.createElement('div');
    this.list.id = `${id}-list`;
    this.list.className = 'themed-select__list';
    this.list.hidden = true;
    this.list.setAttribute('role', 'listbox');
    this.list.setAttribute('aria-labelledby', this.button.id);

    this.options = Array.from(this.select.options).map((nativeOption) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'themed-select__option';
      option.dataset.value = nativeOption.value;
      option.textContent = nativeOption.textContent;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      this.list.appendChild(option);
      return option;
    });

    this.root.append(this.button, this.list);
    this.select.insertAdjacentElement('afterend', this.root);
    this.select.classList.add('themed-select__native');
    this.select.tabIndex = -1;
    this.select.setAttribute('aria-hidden', 'true');
    this.select.dataset.themedSelectReady = 'true';

    this.button.addEventListener('click', (event) => {
      event.preventDefault();
      this.isOpen() ? this.close() : this.open();
    });
    this.button.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      this.open(true);
    });
    this.list.addEventListener('click', (event) => {
      const option = event.target instanceof Element
        ? event.target.closest('.themed-select__option')
        : null;
      if (option) this.choose(option);
    });
    this.list.addEventListener('keydown', this.onListKeyDown);
    this.select.addEventListener('change', this.sync);
    this.select.addEventListener('themed-select-sync', this.sync);
    this.sync();
  }

  isOpen() {
    return this.root.classList.contains('is-open');
  }

  open(focusOption = false) {
    this.onOpen(this);
    this.root.classList.add('is-open');
    this.list.hidden = false;
    this.button.setAttribute('aria-expanded', 'true');
    if (focusOption) (this.getSelectedOption() || this.options[0])?.focus();
  }

  close(restoreFocus = false) {
    this.root.classList.remove('is-open');
    this.list.hidden = true;
    this.button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) this.button.focus();
  }

  sync() {
    const selected = this.select.selectedOptions[0];
    this.value.textContent = selected?.textContent || '';
    this.options.forEach((option) => {
      const isSelected = option.dataset.value === this.select.value;
      option.classList.toggle('is-selected', isSelected);
      option.setAttribute('aria-selected', String(isSelected));
    });
  }

  choose(option) {
    this.select.value = option.dataset.value || '';
    this.select.dispatchEvent(new Event('change', { bubbles: true }));
    this.close(true);
  }

  getSelectedOption() {
    return this.options.find((option) => option.dataset.value === this.select.value) || null;
  }

  moveFocus(current, step) {
    const index = Math.max(0, this.options.indexOf(current));
    this.options[(index + step + this.options.length) % this.options.length]?.focus();
  }

  onListKeyDown(event) {
    const option = event.target instanceof Element
      ? event.target.closest('.themed-select__option')
      : null;
    if (!option) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.moveFocus(option, event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      this.options[event.key === 'Home' ? 0 : this.options.length - 1]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.choose(option);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
    }
  }
}

// Создаёт стилизованные списки и следит, чтобы одновременно был открыт только один.
class ThemedSelectManager {
  constructor() {
    this.items = [];
    this.onDocumentClick = this.onDocumentClick.bind(this);
  }

  init() {
    this.items = Array.from(document.querySelectorAll('.gallery-controls select'))
      .map((select) => new ThemedSelect(select, (current) => this.closeAll(current)));
    this.items.forEach((item) => item.init());
    if (this.items.length) document.addEventListener('click', this.onDocumentClick);
  }

  closeAll(except = null) {
    this.items.forEach((item) => {
      if (item !== except) item.close();
    });
  }

  onDocumentClick(event) {
    if (!this.items.some((item) => item.root.contains(event.target))) this.closeAll();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-auto-gallery]').forEach((gallery) => {
    new AchievementGallery(gallery).init();
  });
  // Создаём стилизованные списки после того, как галереи заполнят варианты учебных лет.
  new ThemedSelectManager().init();
});
