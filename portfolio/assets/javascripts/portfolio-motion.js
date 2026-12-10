(() => {
  "use strict";
  let current;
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

  function initialize() {
    const article = document.querySelector("article.md-typeset");
    if (current?.article === article) return;
    current?.dispose();
    current = null;
    if (!article) return;

    // Do not hide content while waiting for an observer. Filtered cards can still reappear.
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

    // Preserve normal links, including Ctrl/Cmd-click and the non-JS fallback.
    const links = [...article.querySelectorAll(".portfolio-gallery a")].filter(
      (link) => link.querySelector("img") && /\.(webp|png|jpe?g|gif|avif)(?:[?#].*)?$/i.test(link.href)
    );
    for (const link of links) {
      const img = link.querySelector("img");
      img.loading = "lazy";
      img.decoding = "async";
    }

    let dialog, trigger, onClick;
    if (links.length && typeof HTMLDialogElement !== "undefined" &&
        typeof HTMLDialogElement.prototype.showModal === "function") {
      const eligible = new Set(links);
      dialog = node("dialog", "portfolio-lightbox");
      dialog.setAttribute("aria-labelledby", "portfolio-lightbox-title");
      const toolbar = node("div", "portfolio-lightbox-toolbar");
      const title = node("h2", "", "Просмотр документа");
      title.id = "portfolio-lightbox-title";
      const close = node("button", "portfolio-lightbox-close", "×");
      close.type = "button";
      close.setAttribute("aria-label", "Закрыть просмотр");
      const image = node("img", "portfolio-lightbox-image");
      const original = node("a", "md-button portfolio-lightbox-original", "Открыть оригинал в новой вкладке");
      original.target = "_blank";
      original.rel = "noopener noreferrer";
      toolbar.append(title, close);
      dialog.append(toolbar, image, original);
      article.append(dialog);

      close.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        image.removeAttribute("src");
        if (trigger?.isConnected) trigger.focus({ preventScroll: true });
        trigger = null;
      });
      onClick = (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
            event.metaKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest("a");
        if (!eligible.has(link)) return;
        const thumbnail = link.querySelector("img");
        trigger = link;
        title.textContent = thumbnail.alt || "Просмотр документа";
        image.alt = thumbnail.alt || "Документ";
        image.src = link.href;
        original.href = link.href;
        try {
          dialog.showModal();
        } catch (_) {
          trigger = null;
          image.removeAttribute("src");
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        close.focus();
      };
      article.addEventListener("click", onClick);
    }

    current = {
      article,
      dispose() {
        observer?.disconnect();
        if (onClick) article.removeEventListener("click", onClick);
        if (dialog?.open) dialog.close();
        dialog?.remove();
      }
    };
  }

  if (typeof document$ !== "undefined" && typeof document$.subscribe === "function") {
    document$.subscribe(initialize);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
