(() => {
  "use strict";

  const experience = document.querySelector('[data-experience-root="playground"]');
  if (!experience) return;

  const chapters = Array.from(experience.querySelectorAll("[data-playground-chapter]"));
  const navLinks = Array.from(experience.querySelectorAll("[data-playground-nav]"));
  const targetControls = Array.from(experience.querySelectorAll("[data-playground-target]"));
  const indexLabel = experience.querySelector("[data-playground-index]");
  const titleLabel = experience.querySelector("[data-playground-title-label]");
  const progress = experience.querySelector("[data-playground-progress]");
  const track = experience.querySelector("[data-playground-track]");
  const previousButton = experience.querySelector("[data-playground-prev]");
  const nextButton = experience.querySelector("[data-playground-next]");
  const tools = Array.from(experience.querySelectorAll("[data-playground-tool]"));
  const toolCaption = experience.querySelector("[data-playground-tool-caption]");
  const cursor = experience.querySelector(".playground-cursor");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isActive = false;
  let activeId = chapters[0]?.id || "playground-00";
  let frame = 0;

  function setChapter(id, updateHash = false) {
    const chapter = chapters.find((item) => item.id === id);
    if (!chapter) return;
    activeId = id;
    chapters.forEach((item) => item.classList.toggle("is-current", item === chapter));
    navLinks.forEach((link) => {
      if (link.dataset.playgroundNav === id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (indexLabel) indexLabel.textContent = chapter.dataset.playgroundChapter;
    if (titleLabel) titleLabel.textContent = chapter.dataset.playgroundTitle || "";
    if (isActive) document.title = `${chapter.dataset.playgroundTitle} · 董剑铭（初九）`;
    if (updateHash && isActive && window.location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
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
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  }, { threshold: 0.12 });
  chapters.forEach((chapter) => revealObserver.observe(chapter));

  [...navLinks, ...targetControls].forEach((control) => {
    control.addEventListener("click", (event) => {
      const id = control.dataset.playgroundNav || control.dataset.playgroundTarget;
      if (!id) return;
      event.preventDefault();
      scrollToTarget(id);
    });
  });

  if (track) {
    const moveTrack = (direction) => {
      const card = track.querySelector(".playground-project");
      track.scrollBy({ left: ((card?.getBoundingClientRect().width || 520) + 19) * direction, behavior: reducedMotion.matches ? "auto" : "smooth" });
    };
    previousButton?.addEventListener("click", () => moveTrack(-1));
    nextButton?.addEventListener("click", () => moveTrack(1));
  }

  tools.forEach((tool) => {
    tool.addEventListener("click", () => {
      tools.forEach((item) => item.classList.toggle("is-active", item === tool));
      if (toolCaption) toolCaption.textContent = tool.dataset.playgroundTool || toolCaption.textContent;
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
  experience.classList.add("playground-ready");

  window.PlaygroundExperience = {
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
