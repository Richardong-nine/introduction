(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const chapterLinks = Array.from(document.querySelectorAll(".chapter-link[data-target]"));
  const targetControls = Array.from(document.querySelectorAll("[data-target]"));
  const chapterIndex = document.getElementById("chapter-index");
  const chapterTitle = document.getElementById("chapter-title");
  const progressFill = document.querySelector("[data-progress-fill]");
  const motionControl = document.querySelector('[data-action="toggle-motion"]');
  const motionValue = document.querySelector("[data-motion-value]");
  const fullscreenControl = document.querySelector('[data-action="toggle-fullscreen"]');
  const fullscreenValue = document.querySelector("[data-fullscreen-value]");
  const dialog = document.getElementById("detail-dialog");
  const dialogTitle = document.getElementById("detail-dialog-title");
  const dialogBody = document.getElementById("detail-dialog-body");
  const baseTitle = "董剑铭（初九）· 产品经理";
  const sceneById = new Map(scenes.map((scene, index) => [scene.id, index]));
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionStorageKey = "djm-portfolio-motion";
  const wheelThreshold = 72;

  if (!scenes.length || !chapterLinks.length) return;

  let activeIndex = 0;
  let runtimeActive = root.dataset.experience === "quantum";
  let wheelDelta = 0;
  let wheelResetTimer = 0;
  let navigationLockedUntil = 0;
  let touchStart = null;
  let dialogReturnFocus = null;

  const clampIndex = (index) => Math.max(0, Math.min(scenes.length - 1, index));

  function readStoredMotion() {
    try {
      const value = window.localStorage.getItem(motionStorageKey);
      return value === "full" || value === "reduced" ? value : null;
    } catch (_) {
      return null;
    }
  }

  function storeMotion(value) {
    try {
      window.localStorage.setItem(motionStorageKey, value);
    } catch (_) {
      // Storage can be unavailable in private or restricted browsing contexts.
    }
  }

  function setMotion(mode, { persist = true } = {}) {
    const nextMode = mode === "reduced" ? "reduced" : "full";
    body.dataset.motion = nextMode;
    if (motionControl) motionControl.setAttribute("aria-pressed", String(nextMode === "reduced"));
    if (motionValue) motionValue.textContent = nextMode === "reduced" ? "REDUCED" : "FULL";
    if (persist) storeMotion(nextMode);

    window.dispatchEvent(new CustomEvent("quantum:motionchange", {
      detail: { mode: nextMode, reduced: nextMode === "reduced" }
    }));
  }

  function sceneIndexFromHash() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    return sceneById.has(id) ? sceneById.get(id) : null;
  }

  function updateHash(sceneId) {
    if (window.location.hash === `#${sceneId}`) return;
    try {
      window.history.replaceState(null, "", `#${sceneId}`);
    } catch (_) {
      window.location.hash = sceneId;
    }
  }

  function dispatchSceneChange(scene, index, previousIndex) {
    window.dispatchEvent(new CustomEvent("quantum:scenechange", {
      detail: {
        id: scene.id,
        index,
        number: index + 1,
        title: scene.dataset.title || "",
        previousIndex
      }
    }));
  }

  function setActiveScene(index, { updateUrl = true, force = false } = {}) {
    const nextIndex = clampIndex(index);
    if (!force && nextIndex === activeIndex) return false;

    const previousIndex = activeIndex;
    activeIndex = nextIndex;

    scenes.forEach((scene, sceneIndex) => {
      const isActive = sceneIndex === activeIndex;
      scene.classList.toggle("is-active", isActive);
      scene.classList.toggle("is-before", sceneIndex < activeIndex);
      scene.classList.toggle("is-after", sceneIndex > activeIndex);
      scene.setAttribute("aria-hidden", String(!isActive));
      if ("inert" in scene) scene.inert = !isActive;
      if (isActive) scene.scrollTop = 0;
    });

    chapterLinks.forEach((link, linkIndex) => {
      const isCurrent = linkIndex === activeIndex;
      link.classList.toggle("is-current", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "page");
        link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: body.dataset.motion === "reduced" ? "auto" : "smooth" });
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const scene = scenes[activeIndex];
    const sceneNumber = scene.dataset.index || String(activeIndex + 1).padStart(2, "0");
    const title = scene.dataset.title || `第 ${activeIndex + 1} 章`;
    if (chapterIndex) chapterIndex.textContent = sceneNumber;
    if (chapterTitle) chapterTitle.textContent = title;
    if (progressFill) progressFill.style.width = `${((activeIndex + 1) / scenes.length) * 100}%`;
    if (runtimeActive) document.title = `${sceneNumber} · ${title} | ${baseTitle}`;
    if (runtimeActive && updateUrl) updateHash(scene.id);
    dispatchSceneChange(scene, activeIndex, previousIndex);
    return true;
  }

  function navigateBy(step) {
    return setActiveScene(activeIndex + step);
  }

  function activeSceneCanScroll(deltaY) {
    const scene = scenes[activeIndex];
    if (!scene || scene.scrollHeight <= scene.clientHeight + 2) return false;
    if (deltaY > 0) return scene.scrollTop + scene.clientHeight < scene.scrollHeight - 2;
    if (deltaY < 0) return scene.scrollTop > 2;
    return false;
  }

  function isNavigationBlocked() {
    return dialog && dialog.open;
  }

  function onWheel(event) {
    if (!runtimeActive) return;
    if (isNavigationBlocked() || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
    if (activeSceneCanScroll(event.deltaY)) return;

    event.preventDefault();
    const now = performance.now();
    if (now < navigationLockedUntil) return;

    wheelDelta += event.deltaY;
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => { wheelDelta = 0; }, 180);

    if (Math.abs(wheelDelta) < wheelThreshold) return;

    const direction = wheelDelta > 0 ? 1 : -1;
    wheelDelta = 0;
    if (navigateBy(direction)) {
      navigationLockedUntil = now + (body.dataset.motion === "reduced" ? 260 : 720);
    }
  }

  function isEditableTarget(target) {
    return target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable='true'], [role='tab'], button, a"));
  }

  function onKeyDown(event) {
    if (!runtimeActive) return;
    if (isNavigationBlocked() || isEditableTarget(event.target)) return;

    let nextIndex = null;
    if (event.key === "ArrowDown" || event.key === "PageDown" || (event.key === " " && !event.shiftKey)) {
      nextIndex = activeIndex + 1;
    } else if (event.key === "ArrowUp" || event.key === "PageUp" || (event.key === " " && event.shiftKey)) {
      nextIndex = activeIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = scenes.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setActiveScene(nextIndex);
  }

  function onTouchStart(event) {
    if (!runtimeActive) return;
    if (isNavigationBlocked() || event.touches.length !== 1) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, dialog, .chapter-rail, .method-console")) return;
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY, time: performance.now() };
  }

  function onTouchEnd(event) {
    if (!runtimeActive) {
      touchStart = null;
      return;
    }
    if (!touchStart || event.changedTouches.length !== 1) {
      touchStart = null;
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const elapsed = performance.now() - touchStart.time;
    touchStart = null;

    if (elapsed > 800 || Math.abs(deltaY) < 54 || Math.abs(deltaY) < Math.abs(deltaX) * 1.25) return;
    if (activeSceneCanScroll(-deltaY)) return;
    navigateBy(deltaY < 0 ? 1 : -1);
  }

  function activateMethodTab(tab, { focus = false } = {}) {
    const tabs = Array.from(document.querySelectorAll('[role="tab"][data-method]'));
    const panels = Array.from(document.querySelectorAll("[data-method-panel]"));
    const methodIndex = tab.dataset.method;

    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const selected = panel.dataset.methodPanel === methodIndex;
      panel.hidden = !selected;
      panel.classList.toggle("is-current", selected);
    });

    if (focus) tab.focus();
  }

  function initializeMethodTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"][data-method]'));
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateMethodTab(tab));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        activateMethodTab(tabs[nextIndex], { focus: true });
      });
    });
  }

  const detailTitles = {
    oms: "OMS / 客户订单入口",
    omp: "OMP / 运营管理平台",
    wms: "WMS / 仓储执行系统"
  };

  function openDetail(detailKey, trigger) {
    const template = document.getElementById(`detail-${detailKey}`);
    if (!dialog || !dialogTitle || !dialogBody || !(template instanceof HTMLTemplateElement)) return;

    dialogReturnFocus = trigger instanceof HTMLElement ? trigger : null;
    dialogTitle.textContent = detailTitles[detailKey] || "系统详情";
    dialogBody.replaceChildren(template.content.cloneNode(true));

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeDetail() {
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      dialogReturnFocus?.focus();
    }
  }

  function initializeDialog() {
    document.querySelectorAll("[data-detail]").forEach((trigger) => {
      trigger.addEventListener("click", () => openDetail(trigger.dataset.detail, trigger));
    });

    document.querySelector('[data-action="close-dialog"]')?.addEventListener("click", closeDetail);

    dialog?.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const inside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      if (!inside) closeDetail();
    });

    dialog?.addEventListener("close", () => {
      const target = dialogReturnFocus;
      dialogReturnFocus = null;
      target?.focus();
    });
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function updateFullscreenControl() {
    const active = Boolean(fullscreenElement());
    fullscreenControl?.setAttribute("aria-pressed", String(active));
    if (fullscreenValue) fullscreenValue.textContent = active ? "EXIT" : "FULLSCREEN";
  }

  async function toggleFullscreen() {
    try {
      if (fullscreenElement()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) await exit.call(document);
      } else {
        const request = root.requestFullscreen || root.webkitRequestFullscreen;
        if (request) await request.call(root);
      }
    } catch (_) {
      // Fullscreen can be denied by browser or embedding policy; keep the page usable.
    } finally {
      updateFullscreenControl();
    }
  }

  function initializeControls() {
    targetControls.forEach((control) => {
      control.addEventListener("click", (event) => {
        const index = sceneById.get(control.dataset.target);
        if (typeof index !== "number") return;
        event.preventDefault();
        setActiveScene(index);
      });
    });

    motionControl?.addEventListener("click", () => {
      setMotion(body.dataset.motion === "reduced" ? "full" : "reduced");
    });

    const fullscreenSupported = Boolean(root.requestFullscreen || root.webkitRequestFullscreen);
    if (fullscreenControl && !fullscreenSupported) {
      fullscreenControl.disabled = true;
      fullscreenControl.setAttribute("aria-label", "当前浏览器不支持全屏模式");
      if (fullscreenValue) fullscreenValue.textContent = "UNAVAILABLE";
    } else {
      fullscreenControl?.addEventListener("click", toggleFullscreen);
    }

    document.addEventListener("fullscreenchange", updateFullscreenControl);
    document.addEventListener("webkitfullscreenchange", updateFullscreenControl);
  }

  function initialize() {
    const storedMotion = readStoredMotion();
    setMotion(storedMotion || (reducedMotionQuery.matches ? "reduced" : "full"), { persist: Boolean(storedMotion) });

    initializeControls();
    initializeMethodTabs();
    initializeDialog();

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("hashchange", () => {
      if (!runtimeActive) return;
      const index = sceneIndexFromHash();
      if (index !== null) setActiveScene(index, { updateUrl: false });
    });

    reducedMotionQuery.addEventListener?.("change", (event) => {
      if (!readStoredMotion()) setMotion(event.matches ? "reduced" : "full", { persist: false });
    });

    const initialIndex = sceneIndexFromHash() ?? 0;
    activeIndex = initialIndex;
    setActiveScene(initialIndex, { updateUrl: runtimeActive, force: true });
    updateFullscreenControl();
    root.classList.add("quantum-ready");
  }

  function setRuntimeActive(nextActive) {
    runtimeActive = Boolean(nextActive);
    wheelDelta = 0;
    touchStart = null;
    if (!runtimeActive) {
      if (dialog?.open) closeDetail();
      return;
    }
    setActiveScene(activeIndex, { updateUrl: false, force: true });
  }

  window.QuantumExperience = {
    setActive: setRuntimeActive,
    getActiveScene: () => scenes[activeIndex]?.id || "scene-01"
  };

  try {
    initialize();
  } catch (error) {
    root.classList.remove("quantum-ready");
    console.error("Quantum runtime initialization failed.", error);
  }
})();
