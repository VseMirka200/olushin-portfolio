(() => {
  "use strict";
  let current;
  const contentRoot = new URL("../../content/", document.currentScript.src);
  const entrySelector = [
    ".portfolio-intro", ".portfolio-hero-visual", ".portfolio-facts > ul > li",
    ".portfolio-nav.grid.cards > ul > li", ".portfolio-panel", ".portfolio-lead",
    ".portfolio-gallery.grid.cards > ul > li", ".achievement-filters"
  ].join(", ");

  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function initializeDocumentPreview(article) {
    if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

    const documents = new Map();
    const links = new Map();
    const localFile = location.protocol === "file:";
    for (const link of article.querySelectorAll("a[href]:not([download])")) {
      const file = new URL(link.href);
      if (file.origin !== contentRoot.origin || !file.pathname.startsWith(contentRoot.pathname)) continue;
      if (!/\.(?:pdf|webp|png|jpe?g|gif|avif)$/i.test(file.pathname)) continue;
      const pdf = /\.pdf$/i.test(file.pathname);
      if (pdf && navigator.pdfViewerEnabled === false) continue;

      const id = file.pathname.slice(contentRoot.pathname.length);
      const thumbnail = link.querySelector("img");
      if (thumbnail) {
        thumbnail.loading = "lazy";
        thumbnail.decoding = "async";
      }
      const heading = link.closest(".portfolio-project, .portfolio-credential, .portfolio-gallery li")
        ?.querySelector("h2, p > strong");
      const entry = {
        id,
        file,
        title: thumbnail?.alt || heading?.firstChild?.textContent?.trim() || "Просмотр документа",
        pdf,
        link,
        originalHref: link.getAttribute("href"),
      };
      documents.set(id, entry);
      links.set(link, entry);
      link.href = previewUrl(id);
    }
    if (!documents.size) return;

    function previewUrl(id) {
      const url = new URL(location.href);
      if (id) url.searchParams.set("document", id);
      else url.searchParams.delete("document");
      return url;
    }

    const dialog = node("dialog", "portfolio-lightbox");
    dialog.setAttribute("aria-labelledby", "portfolio-lightbox-title");
    const toolbar = node("div", "portfolio-lightbox-toolbar");
    const title = node("h2", "");
    title.id = "portfolio-lightbox-title";
    const close = node("button", "portfolio-lightbox-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Закрыть просмотр");
    const actions = node("div", "portfolio-lightbox-actions");
    const directLink = node("a", "md-button", "Ссылка на просмотр");
    const original = node("a", "md-button", "Открыть оригинал");
    for (const link of [directLink, original]) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    const image = node("img", "portfolio-lightbox-image");
    const frame = node("iframe", "portfolio-lightbox-pdf");
    toolbar.append(title, close);
    actions.append(directLink, original);
    dialog.append(toolbar, actions, image, frame);
    article.append(dialog);

    let active;
    const dismiss = () => {
      if (!active || dialog.open) return;
      image.removeAttribute("src");
      frame.removeAttribute("src");
      if (!localFile && new URL(location.href).searchParams.get("document") === active.id) {
        history.replaceState(history.state, "", previewUrl());
      }
      if (active?.link.getClientRects().length) active.link.focus({ preventScroll: true });
      active = null;
    };
    const closePreview = () => {
      dialog.close();
      dismiss();
    };
    const show = (entry) => {
      active = entry;
      title.textContent = entry.title;
      image.alt = entry.title;
      frame.title = entry.title;
      image.hidden = entry.pdf;
      frame.hidden = !entry.pdf;
      original.href = entry.file.href;
      directLink.href = previewUrl(entry.id);
      if (entry.pdf) frame.src = entry.file.href;
      else image.src = entry.file.href;
      dialog.showModal();
      if (!localFile) history.replaceState(history.state, "", directLink.href);
      close.focus();
    };
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
      const entry = links.get(event.target.closest("a"));
      if (!entry) return;
      event.preventDefault();
      event.stopPropagation();
      show(entry);
    };

    close.addEventListener("click", closePreview);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closePreview();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closePreview();
    });
    dialog.addEventListener("close", dismiss);
    article.addEventListener("click", onClick);
    const requested = documents.get(new URL(location.href).searchParams.get("document"));
    if (requested) show(requested);

    return () => {
      article.removeEventListener("click", onClick);
      dialog.removeEventListener("close", dismiss);
      if (dialog.open) dialog.close();
      dialog.remove();
      for (const [link, entry] of links) link.setAttribute("href", entry.originalHref);
    };
  }

  function initialize() {
    const article = document.querySelector("article.md-typeset");
    if (current?.article === article) return;
    current?.dispose();
    current = null;
    if (!article) return;

    // Видимость карточки определяет фильтр. Наблюдатель запускает анимацию при появлении карточки на экране.
    let observer;
    if (typeof IntersectionObserver === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target;
          if (!target.closest("[hidden]")) {
            target.classList.add("portfolio-enter");
            observer.unobserve(target);
          }
        }
      }, { threshold: 0.08 });
      article.querySelectorAll(entrySelector).forEach((target, i) => {
        target.classList.add("portfolio-enter-delay-" + (i % 4));
        observer.observe(target);
      });
    }

    const disposePreview = initializeDocumentPreview(article);

    current = {
      article,
      dispose() {
        observer?.disconnect();
        disposePreview?.();
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
