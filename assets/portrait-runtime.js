(() => {
  "use strict";

  const root = document.documentElement;
  const experience = document.querySelector('[data-experience-root="portrait"]');
  const chapters = Array.from(document.querySelectorAll(".portrait-chapter[data-portrait-chapter]"));
  const navLinks = Array.from(document.querySelectorAll("[data-portrait-nav]"));
  const targetControls = Array.from(document.querySelectorAll("[data-portrait-target]"));
  const indexLabel = document.querySelector("[data-portrait-index]");
  const titleLabel = document.querySelector("[data-portrait-title-label]");
  const progress = document.querySelector("[data-portrait-progress]");
  const cursorGlow = document.querySelector(".portrait-cursor-glow");
  const heroMedia = document.querySelector(".portrait-hero__media");
  const heroCopy = document.querySelector(".portrait-hero__copy");
  const film = document.querySelector("[data-portrait-film]");
  const filmPrev = document.querySelector("[data-film-prev]");
  const filmNext = document.querySelector("[data-film-next]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const baseTitle = "董剑铭（初九）· 产品经理";

  if (!experience || !chapters.length) return;

  let active = root.dataset.experience !== "quantum";
  let activeChapter = chapters[0];
  let frameId = 0;
  let pointerFrame = 0;
  let dragState = null;

  function motionReduced() {
    return reducedMotion.matches || document.body.dataset.motion === "reduced";
  }

  function chapterFromHash() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    return chapters.find((chapter) => chapter.id === id) || null;
  }

  function updateChapter(chapter) {
    if (!chapter) return;
    activeChapter = chapter;
    const index = chapter.dataset.portraitChapter || "00";
    const title = chapter.dataset.portraitTitle || "人物叙事";

    if (indexLabel) indexLabel.textContent = index;
    if (titleLabel) titleLabel.textContent = title;
    navLinks.forEach((link) => {
      if (link.dataset.portraitNav === chapter.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (active) document.title = `${index} · ${title} | ${baseTitle}`;
  }

  function updateScrollState() {
    frameId = 0;
    if (!active) return;

    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
    if (progress) {
      if (window.innerWidth < 768) progress.style.width = `${ratio * 100}%`;
      else progress.style.height = `${ratio * 100}%`;
    }

    if (!motionReduced()) {
      const heroProgress = Math.max(0, Math.min(1, scrollTop / Math.max(1, window.innerHeight)));
      if (heroMedia) heroMedia.style.setProperty("--portrait-parallax-y", `${heroProgress * 7}vh`);
      if (heroCopy) heroCopy.style.setProperty("--portrait-copy-y", `${heroProgress * -3.5}vh`);
    }
  }

  function requestScrollUpdate() {
    if (!frameId) frameId = window.requestAnimationFrame(updateScrollState);
  }

  function scrollToChapter(id, { updateUrl = true } = {}) {
    const chapter = document.getElementById(id);
    if (!(chapter instanceof HTMLElement)) return;
    chapter.scrollIntoView({ behavior: motionReduced() ? "auto" : "smooth", block: "start" });
    updateChapter(chapter);
    if (updateUrl && window.location.hash !== `#${id}`) {
      try {
        history.replaceState(null, "", `#${id}`);
      } catch (_) {
        window.location.hash = id;
      }
    }
  }

  const chapterObserver = new IntersectionObserver((entries) => {
    if (!active) return;
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    entries.forEach((entry) => entry.target.classList.toggle("is-visible", entry.isIntersecting));
    if (visible[0]) updateChapter(visible[0].target);
  }, { rootMargin: "-28% 0px -45%", threshold: [0, 0.12, 0.35, 0.6] });

  chapters.forEach((chapter) => chapterObserver.observe(chapter));

  const metricObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.closest(".portrait-file")?.classList.add("is-metric-visible");
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-portrait-metric]").forEach((metric) => metricObserver.observe(metric));

  targetControls.forEach((control) => {
    control.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToChapter(control.dataset.portraitTarget);
    });
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToChapter(link.dataset.portraitNav);
    });
  });

  function moveFilm(direction) {
    if (!film) return;
    const card = film.querySelector(".portrait-file");
    const gap = 1;
    const distance = card ? card.getBoundingClientRect().width + gap : film.clientWidth * 0.8;
    film.scrollBy({ left: direction * distance, behavior: motionReduced() ? "auto" : "smooth" });
  }

  filmPrev?.addEventListener("click", () => moveFilm(-1));
  filmNext?.addEventListener("click", () => moveFilm(1));

  film?.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragState = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: film.scrollLeft };
    film.setPointerCapture?.(event.pointerId);
    film.classList.add("is-dragging");
  });

  film?.addEventListener("pointermove", (event) => {
    if (!dragState || dragState.pointerId !== event.pointerId) return;
    film.scrollLeft = dragState.scrollLeft - (event.clientX - dragState.startX);
  });

  function endFilmDrag(event) {
    if (!dragState || dragState.pointerId !== event.pointerId) return;
    dragState = null;
    film?.classList.remove("is-dragging");
  }

  film?.addEventListener("pointerup", endFilmDrag);
  film?.addEventListener("pointercancel", endFilmDrag);

  window.addEventListener("pointermove", (event) => {
    if (!active || motionReduced() || !cursorGlow || window.matchMedia("(pointer: coarse)").matches) return;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      pointerFrame = 0;
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    });
  }, { passive: true });

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  window.addEventListener("hashchange", () => {
    if (!active) return;
    const chapter = chapterFromHash();
    if (chapter) scrollToChapter(chapter.id, { updateUrl: false });
  });

  function setActive(nextActive) {
    active = Boolean(nextActive);
    if (!active) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      return;
    }
    const hashChapter = chapterFromHash();
    if (hashChapter) activeChapter = hashChapter;
    updateChapter(activeChapter);
    requestScrollUpdate();
  }

  function refreshTitle() {
    if (active) updateChapter(activeChapter);
  }

  window.PortraitExperience = { setActive, refreshTitle, scrollToChapter };
  root.classList.add("portrait-ready");
  setActive(active);
})();
