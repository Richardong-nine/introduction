(() => {
  "use strict";

  const root = document.documentElement;
  const storageKey = "djm-portfolio-style";
  const validStyles = new Set(["portrait", "quantum", "terrain", "playground"]);
  const experienceRoots = new Map(
    Array.from(document.querySelectorAll("[data-experience-root]")).map((element) => [element.dataset.experienceRoot, element])
  );
  const controls = Array.from(document.querySelectorAll("[data-style-choice]"));
  const directLinks = Array.from(document.querySelectorAll("[data-style-link]"));
  const skipLink = document.getElementById("skip-link");
  const themeColor = document.getElementById("theme-color");
  const themes = { portrait: "#0a0907", quantum: "#050810", terrain: "#a89474", playground: "#b8a6ff" };

  const controlsByStyle = new Map(controls.map((control) => [control.dataset.styleChoice, control]));
  const isComplete = Array.from(validStyles).every(
    (style) => experienceRoots.has(style) && controlsByStyle.has(style)
  );

  if (!isComplete) return;

  function readStyle() {
    try {
      const stored = window.localStorage.getItem(storageKey);
      return validStyles.has(stored) ? stored : "portrait";
    } catch (_) {
      return "portrait";
    }
  }

  function persistStyle(style) {
    try {
      window.localStorage.setItem(storageKey, style);
    } catch (_) {
      // Restricted storage should not prevent style switching.
    }
  }

  function replaceHash(style) {
    const current = decodeURIComponent(window.location.hash.slice(1));
    const defaultHashes = { portrait: "portrait-00", quantum: "scene-01", terrain: "terrain-00", playground: "playground-00" };
    const prefixes = { portrait: "portrait-", quantum: "scene-", terrain: "terrain-", playground: "playground-" };
    const next = current.startsWith(prefixes[style]) ? current : defaultHashes[style];
    if (current === next) return;
    try {
      history.replaceState(null, "", `#${next}`);
    } catch (_) {
      window.location.hash = next;
    }
  }

  function setStyle(style, { persist = true, focus = false } = {}) {
    const nextStyle = validStyles.has(style) ? style : "portrait";
    root.dataset.experience = nextStyle;
    document.body.dataset.experience = nextStyle;

    experienceRoots.forEach((element, key) => {
      const selected = key === nextStyle;
      element.hidden = !selected;
      element.setAttribute("aria-hidden", String(!selected));
      if ("inert" in element) element.inert = !selected;
    });

    controls.forEach((control) => {
      const selected = control.dataset.styleChoice === nextStyle;
      control.setAttribute("aria-pressed", String(selected));
      if (selected && focus) control.focus();
    });

    if (skipLink) skipLink.href = { portrait: "#portrait-00", quantum: "#scene-01", terrain: "#terrain-00", playground: "#playground-00" }[nextStyle];
    if (themeColor) themeColor.content = themes[nextStyle];
    replaceHash(nextStyle);
    if (persist) persistStyle(nextStyle);

    window.QuantumExperience?.setActive(nextStyle === "quantum");
    window.QuantumCanvas?.setActive(nextStyle === "quantum");
    window.PortraitExperience?.setActive(nextStyle === "portrait");
    window.TerrainExperience?.setActive(nextStyle === "terrain");
    window.PlaygroundExperience?.setActive(nextStyle === "playground");

    if (nextStyle === "portrait") window.PortraitExperience?.refreshTitle();
    if (nextStyle === "terrain") window.TerrainExperience?.refreshTitle();
    if (nextStyle === "playground") window.PlaygroundExperience?.refreshTitle();

    window.dispatchEvent(new CustomEvent("portfolio:experiencechange", {
      detail: { experience: nextStyle }
    }));
  }

  controls.forEach((control) => {
    control.addEventListener("click", () => setStyle(control.dataset.styleChoice));
  });
  directLinks.forEach((control) => {
    control.addEventListener("click", () => setStyle(control.dataset.styleLink, { focus: true }));
  });

  setStyle(readStyle(), { persist: false });
  root.classList.add("experience-ready");
})();
