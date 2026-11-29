/**
 * Общие компоненты страниц портфолио.
 * Навигация, просмотр файлов и скачивание подключаются по атрибутам HTML.
 */

// Временный адрес Blob позволяет скачать файл под именем из атрибута download.
async function downloadFile(src, fileName) {
  if (!src) return;

  let blobUrl;
  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    blobUrl = URL.createObjectURL(await response.blob());
  } catch {
    // При открытии сайта с диска браузер может блокировать fetch для локальных файлов.
  }

  const link = document.createElement('a');
  link.href = blobUrl || src;
  link.download = fileName || 'file';
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }
}

// Возвращает правильную форму русского слова для переданного числа.
function pluralizeRu(value, forms) {
  const number = Math.abs(value);
  const mod10 = number % 10;
  const mod100 = number % 100;

  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

// Считает полный педагогический стаж в годах и месяцах.
// При некорректной или будущей дате возвращает пустую строку.
function formatTeachingExperience(startDate, endDate = new Date()) {
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || start > endDate) return '';

  let years = endDate.getFullYear() - start.getFullYear();
  let months = endDate.getMonth() - start.getMonth();

  if (endDate.getDate() < start.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years === 0 && months === 0) return 'менее месяца';

  const parts = [];
  if (years > 0) parts.push(`${years} ${pluralizeRu(years, ['год', 'года', 'лет'])}`);
  if (months > 0) parts.push(`${months} ${pluralizeRu(months, ['месяц', 'месяца', 'месяцев'])}`);
  return parts.join(' ');
}

// Разметка главной страницы хранит дату начала работы и текст на случай отключённого JavaScript.
function updateTeachingExperience() {
  const item = document.querySelector('[data-teaching-experience]');
  if (!item) return;

  const experience = formatTeachingExperience(item.dataset.teachingExperience);
  if (experience) item.textContent = experience;
}

/**
 * Управляет мобильной навигацией.
 * Закрывает меню по клику снаружи, после перехода по ссылке и по клавише Escape.
 */
class Navigation {
  constructor() {
    this.burger = document.querySelector('[data-burger]');
    this.nav = document.querySelector('[data-nav]');
    this.onDocumentClick = this.onDocumentClick.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
  }

  init() {
    if (!this.burger || !this.nav) return;

    this.burger.addEventListener('click', () => this.toggleNavigation());
    this.nav.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) this.closeNavigation();
    });
    document.addEventListener('click', this.onDocumentClick);
    document.addEventListener('keydown', this.onKeyDown);
  }

  toggleNavigation() {
    const isOpen = this.nav.classList.toggle('open');
    this.burger.setAttribute('aria-expanded', String(isOpen));
  }

  closeNavigation() {
    this.nav.classList.remove('open');
    this.burger.setAttribute('aria-expanded', 'false');
  }

  onDocumentClick(event) {
    if (!this.nav.contains(event.target) && !this.burger.contains(event.target)) {
      this.closeNavigation();
    }
  }

  onKeyDown(event) {
    if (event.key !== 'Escape') return;
    this.closeNavigation();
  }
}

/**
 * Добавляет мягкое появление видимых элементов.
 * При отключённой анимации или без IntersectionObserver контент показывается сразу.
 */
class RevealOnScroll {
  constructor(selector) {
    this.selector = selector;
  }

  init() {
    const elements = Array.from(document.querySelectorAll(this.selector));
    if (!elements.length) return;

    elements.forEach((element, index) => {
      element.classList.add('reveal');
      element.style.transitionDelay = `${Math.min(index * 60, 300)}ms`;
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10%', threshold: 0.1 });

    elements.forEach((element) => observer.observe(element));
  }
}

/**
 * Показывает изображения и PDF в одном модальном окне.
 * Источником служит любой элемент с атрибутом data-img.
 */
class MediaViewer {
  constructor() {
    this.modal = document.querySelector('#imgModal');
    this.image = document.querySelector('#imgModalImg');
    this.frame = document.querySelector('#imgModalFrame');
    this.lastTrigger = null;
    this.galleryItems = [];
    this.currentIndex = -1;
    this.touchStartX = null;

    this.onClick = this.onClick.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
  }

  init() {
    if (!this.modal || !this.image || !this.frame) return;
    this.createNavigation();
    document.addEventListener('click', this.onClick);
    document.addEventListener('keydown', this.onKeyDown);
    this.modal.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.modal.addEventListener('touchend', this.onTouchEnd, { passive: true });

    // Прямая ссылка с фрагментом #award= открывает файл сразу после загрузки страницы.
    const linkedTrigger = this.getLinkedTrigger();
    if (linkedTrigger) this.open(linkedTrigger.dataset.img, linkedTrigger, false);
  }

  open(src, trigger, updateUrl = true) {
    if (!src) return;
    this.lastTrigger = trigger;
    this.galleryItems = this.getGalleryItems(trigger);
    this.currentIndex = this.galleryItems.findIndex((item) => item.trigger === trigger);
    this.showMedia(src, trigger, updateUrl);

    this.modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    this.modal.querySelector('[data-modal-close]')?.focus();
  }

  showMedia(src, trigger, updateUrl = true) {
    const isPdf = this.isPdf(src);
    this.modal.classList.toggle('img-modal--pdf', isPdf);
    if (updateUrl) this.updateUrl(trigger);

    if (isPdf) {
      this.image.removeAttribute('src');
      this.image.hidden = true;
      this.frame.src = this.getPdfViewerSrc(src);
      this.frame.hidden = false;
    } else {
      this.frame.removeAttribute('src');
      this.frame.hidden = true;
      this.image.src = src;
      this.image.alt = trigger?.querySelector('img')?.alt || 'Документ';
      this.image.hidden = false;
    }

    this.updateNavigation();
  }

  close() {
    if (this.modal.getAttribute('aria-hidden') !== 'false') return;
    this.modal.setAttribute('aria-hidden', 'true');
    this.modal.classList.remove('img-modal--pdf');
    this.image.removeAttribute('src');
    this.image.hidden = true;
    this.frame.removeAttribute('src');
    this.frame.hidden = true;
    document.body.classList.remove('no-scroll');
    this.lastTrigger?.focus();
    this.lastTrigger = null;
    this.galleryItems = [];
    this.currentIndex = -1;
    this.touchStartX = null;
    this.updateUrl();
  }

  createNavigation() {
    const dialog = this.modal.querySelector('.img-modal__dialog');
    if (!dialog || dialog.querySelector('[data-modal-direction]')) return;

    const close = dialog.querySelector('[data-modal-close]');
    if (close) {
      close.innerHTML = '<span class="img-modal__icon img-modal__icon--close" aria-hidden="true"></span>';
    }

    const directions = [
      ['previous', 'Предыдущая награда'],
      ['next', 'Следующая награда'],
    ];
    for (const [direction, label] of directions) {
      const button = document.createElement('button');
      button.className = `img-modal__nav img-modal__nav--${direction}`;
      button.type = 'button';
      button.dataset.modalDirection = direction;
      button.setAttribute('aria-label', label);
      button.innerHTML = '<span class="img-modal__icon" aria-hidden="true"></span>';
      dialog.appendChild(button);
    }

    const counter = document.createElement('div');
    counter.className = 'img-modal__counter';
    counter.dataset.modalCounter = '';
    counter.setAttribute('aria-live', 'polite');

    dialog.appendChild(counter);
  }

  getLinkedTrigger() {
    const award = new URLSearchParams(window.location.hash.slice(1)).get('award');
    if (!award) return null;

    return Array.from(document.querySelectorAll('[data-img]'))
      .find((trigger) => this.getLinkId(trigger) === award) || null;
  }

  getLinkId(trigger) {
    // У награды идентификатором служит путь внутри каталога, у отдельного файла используется data-img.
    return trigger?.dataset.award || trigger?.dataset.img || '';
  }

  updateUrl(trigger) {
    const url = new URL(window.location.href);
    const award = this.getLinkId(trigger);
    url.hash = award ? new URLSearchParams({ award }).toString() : '';
    // Перелистывание наград обновляет ссылку без добавления записей в историю браузера.
    history.replaceState(null, '', url);
  }

  getGalleryItems(trigger) {
    const gallery = trigger?.closest('[data-auto-gallery]');
    if (!gallery) return [];

    // Порядок плиток в галерее учитывает текущие фильтры и сортировку.
    return Array.from(gallery.querySelectorAll('[data-img]'))
      .map((itemTrigger) => ({ src: itemTrigger.dataset.img, trigger: itemTrigger }))
      .filter((item) => item.src);
  }

  updateNavigation() {
    const hasMultipleItems = this.galleryItems.length > 1 && this.currentIndex >= 0;
    this.modal.querySelectorAll('[data-modal-direction]').forEach((button) => {
      button.hidden = !hasMultipleItems;
    });

    const counter = this.modal.querySelector('[data-modal-counter]');
    if (!counter) return;
    counter.hidden = !hasMultipleItems;
    counter.textContent = hasMultipleItems
      ? `${this.currentIndex + 1} / ${this.galleryItems.length}`
      : '';
  }

  navigate(step) {
    if (this.galleryItems.length < 2 || this.currentIndex < 0) return;
    this.currentIndex = (this.currentIndex + step + this.galleryItems.length) % this.galleryItems.length;
    const item = this.galleryItems[this.currentIndex];
    this.showMedia(item.src, item.trigger);
  }

  isPdf(src) {
    try {
      return new URL(src, window.location.href).pathname.toLowerCase().endsWith('.pdf');
    } catch {
      return String(src).toLowerCase().includes('.pdf');
    }
  }

  getPdfViewerSrc(src) {
    const url = new URL(src, window.location.href);
    const params = new URLSearchParams(url.hash.slice(1));
    params.set('toolbar', '0');
    params.set('navpanes', '0');
    url.hash = params.toString();
    return url.toString();
  }

  getTrigger(target) {
    if (!(target instanceof Element)) return null;
    const trigger = target.closest('[data-img]');
    return trigger && !trigger.closest('.img-modal') ? trigger : null;
  }

  onClick(event) {
    const navigationButton = event.target instanceof Element
      ? event.target.closest('[data-modal-direction]')
      : null;
    if (navigationButton) {
      event.preventDefault();
      this.navigate(navigationButton.dataset.modalDirection === 'next' ? 1 : -1);
      return;
    }

    const closeButton = event.target instanceof Element
      ? event.target.closest('[data-modal-close]')
      : null;
    if (event.target === this.modal || closeButton) {
      event.preventDefault();
      this.close();
      return;
    }

    const trigger = this.getTrigger(event.target);
    if (!trigger) return;
    event.preventDefault();
    this.open(trigger.dataset.img, trigger);
  }

  onKeyDown(event) {
    if (event.key === 'Escape') {
      this.close();
      return;
    }
    if (this.modal.getAttribute('aria-hidden') === 'false' && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      this.navigate(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (!['Enter', ' '].includes(event.key)) return;

    const trigger = this.getTrigger(event.target);
    if (!trigger) return;
    event.preventDefault();
    this.open(trigger.dataset.img, trigger);
  }

  onTouchStart(event) {
    if (this.modal.getAttribute('aria-hidden') !== 'false' || event.touches.length !== 1) return;
    this.touchStartX = event.touches[0].clientX;
  }

  onTouchEnd(event) {
    if (this.touchStartX === null || event.changedTouches.length !== 1) return;
    const distance = event.changedTouches[0].clientX - this.touchStartX;
    this.touchStartX = null;
    if (Math.abs(distance) < 50) return;
    this.navigate(distance < 0 ? 1 : -1);
  }
}

// Обрабатывает кнопки скачивания архивов со студенческими проектами.
class ProjectDownloads {
  init() {
    if (!document.querySelector('[data-project-download]')) return;

    document.addEventListener('click', (event) => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-project-download]')
        : null;
      if (!button) return;
      event.preventDefault();
      downloadFile(button.dataset.projectSrc, button.dataset.projectName || 'project.zip');
    });
  }
}

// Показывает кнопку возврата наверх после прокрутки на 320 пикселей.
class BackToTop {
  init() {
    const button = document.createElement('button');
    button.className = 'back-to-top';
    button.type = 'button';
    button.setAttribute('aria-label', 'Вернуться наверх страницы');
    button.setAttribute('title', 'Наверх');
    button.innerHTML = '<span aria-hidden="true">↑</span>';
    document.body.appendChild(button);

    const updateVisibility = () => {
      button.classList.toggle('is-visible', window.scrollY > 320);
    };

    button.addEventListener('click', () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
  }
}

// Снимает регистрации сервис-воркеров в пределах текущего источника
// и удаляет старые кеши сайта по префиксу olyushinvv-site-.
function cleanupLegacyServiceWorker() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return;

  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));

      const cacheNames = await caches.keys();
      await Promise.all(cacheNames
        .filter((name) => name.startsWith('olyushinvv-site-'))
        .map((name) => caches.delete(name)));
    } catch (error) {
      console.warn('Не удалось удалить старый кеш сайта:', error);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateTeachingExperience();
  new Navigation().init();
  new MediaViewer().init();
  new ProjectDownloads().init();
  new BackToTop().init();
  new RevealOnScroll('.page-title, .subtitle, .section, .row, .portrait, .project-card').init();
  cleanupLegacyServiceWorker();
});
