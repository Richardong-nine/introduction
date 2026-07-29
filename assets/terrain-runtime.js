(() => {
  "use strict";

  const experience = document.querySelector('[data-experience-root="terrain"]');
  if (!experience) return;

  const chapters = Array.from(experience.querySelectorAll("[data-terrain-chapter]"));
  const navLinks = Array.from(experience.querySelectorAll("[data-terrain-nav]"));
  const targetControls = Array.from(experience.querySelectorAll("[data-terrain-target]"));
  const header = experience.querySelector(".terrain-header");
  const rail = experience.querySelector(".terrain-rail");
  const progressWrap = experience.querySelector(".terrain-progress");
  const progress = experience.querySelector("[data-terrain-progress]");
  const indexLabel = experience.querySelector("[data-terrain-index]");
  const titleLabel = experience.querySelector("[data-terrain-title-label]");
  const cursor = experience.querySelector(".terrain-cursor");
  const ledger = experience.querySelector("[data-terrain-ledger]");
  const previousButton = experience.querySelector("[data-terrain-prev]");
  const nextButton = experience.querySelector("[data-terrain-next]");
  const nodes = Array.from(experience.querySelectorAll("[data-terrain-node]"));
  const caption = experience.querySelector("[data-terrain-caption]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isActive = false;
  let activeId = chapters[0]?.id || "terrain-00";
  let frame = 0;

  function setChapter(id, updateHash = false) {
    const chapter = chapters.find((item) => item.id === id);
    if (!chapter) return;
    activeId = id;
    const inverse = chapter.dataset.terrainTone === "dark";

    chapters.forEach((item) => item.classList.toggle("is-current", item === chapter));
    navLinks.forEach((link) => {
      const selected = link.dataset.terrainNav === id;
      if (selected) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    header?.classList.toggle("is-inverse", inverse);
    rail?.classList.toggle("is-inverse", inverse);
    progressWrap?.classList.toggle("is-inverse", inverse);
    if (indexLabel) indexLabel.textContent = chapter.dataset.terrainChapter;
    if (titleLabel) titleLabel.textContent = chapter.dataset.terrainTitle || "";
    if (isActive) document.title = `${chapter.dataset.terrainTitle} · 董剑铭（初九）`;

    if (updateHash && isActive && window.location.hash !== `#${id}`) {
      history.replaceState(null, "", `#${id}`);
    }
  }

  function updateProgress() {
    if (!isActive || !progress) return;
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
    progress.style.width = `${ratio * 100}%`;
  }

  function onScroll() {
    if (!isActive || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateProgress();
      let closest = chapters[0];
      let distance = Infinity;
      chapters.forEach((chapter) => {
        const value = Math.abs(chapter.getBoundingClientRect().top - window.innerHeight * 0.38);
        if (value < distance) {
          distance = value;
          closest = chapter;
        }
      });
      if (closest && closest.id !== activeId) setChapter(closest.id, true);
    });
  }

  function scrollToTarget(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.14 });
  chapters.forEach((chapter) => revealObserver.observe(chapter));

  [...navLinks, ...targetControls].forEach((control) => {
    control.addEventListener("click", (event) => {
      const id = control.dataset.terrainNav || control.dataset.terrainTarget;
      if (!id) return;
      event.preventDefault();
      scrollToTarget(id);
    });
  });

  if (ledger) {
    const moveLedger = (direction) => {
      const card = ledger.querySelector(".terrain-site");
      const distance = (card?.getBoundingClientRect().width || 420) + 1;
      ledger.scrollBy({ left: distance * direction, behavior: reducedMotion.matches ? "auto" : "smooth" });
    };
    previousButton?.addEventListener("click", () => moveLedger(-1));
    nextButton?.addEventListener("click", () => moveLedger(1));
  }

  nodes.forEach((node) => {
    node.addEventListener("click", () => {
      nodes.forEach((item) => item.classList.toggle("is-active", item === node));
      if (caption) caption.textContent = node.dataset.terrainNode || caption.textContent;
    });
  });

  if (cursor && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      if (!isActive) return;
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
    experience.querySelectorAll("a, button").forEach((element) => {
      element.addEventListener("pointerenter", () => cursor.classList.add("is-over"));
      element.addEventListener("pointerleave", () => cursor.classList.remove("is-over"));
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  window.TerrainExperience = {
    setActive(active) {
      isActive = Boolean(active);
      if (!isActive) {
        cursor?.classList.remove("is-over");
        return;
      }
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const initial = chapters.some((chapter) => chapter.id === hash) ? hash : activeId;
      setChapter(initial, false);
      updateProgress();
      onScroll();
    },
    refreshTitle() {
      setChapter(activeId, false);
    }
  };
})();
