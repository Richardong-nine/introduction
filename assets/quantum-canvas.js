(() => {
  "use strict";

  const canvas = document.getElementById("quantum-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  const coarsePointer = window.matchMedia("(pointer: coarse)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sceneThemes = [
    { primary: [77, 235, 255], secondary: [167, 255, 90], accent: [255, 106, 61], intensity: 0.88 },
    { primary: [77, 235, 255], secondary: [167, 255, 90], accent: [77, 235, 255], intensity: 0.64 },
    { primary: [77, 235, 255], secondary: [96, 160, 205], accent: [167, 255, 90], intensity: 0.54 },
    { primary: [77, 235, 255], secondary: [255, 106, 61], accent: [167, 255, 90], intensity: 0.62 },
    { primary: [77, 235, 255], secondary: [167, 255, 90], accent: [77, 235, 255], intensity: 0.86 },
    { primary: [167, 255, 90], secondary: [77, 235, 255], accent: [255, 106, 61], intensity: 0.92 },
    { primary: [77, 235, 255], secondary: [89, 152, 194], accent: [167, 255, 90], intensity: 0.48 },
    { primary: [255, 106, 61], secondary: [167, 255, 90], accent: [77, 235, 255], intensity: 0.68 },
    { primary: [167, 255, 90], secondary: [77, 235, 255], accent: [167, 255, 90], intensity: 0.38 },
    { primary: [77, 235, 255], secondary: [167, 255, 90], accent: [255, 106, 61], intensity: 0.9 },
    { primary: [77, 235, 255], secondary: [167, 255, 90], accent: [255, 106, 61], intensity: 0.76 }
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let pulses = [];
  let frameId = 0;
  let lastFrameTime = 0;
  let lastPulseTime = 0;
  let pulseDelay = 1700;
  let activeSceneIndex = 0;
  let runtimeActive = document.documentElement.dataset.experience === "quantum";
  let visible = !document.hidden && runtimeActive;
  let resizeTimer = 0;
  let reduced = document.documentElement.classList.contains("quantum-ready")
    ? document.body.dataset.motion === "reduced"
    : document.body.dataset.motion === "reduced" || reducedMotionQuery.matches;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

  const randomBetween = (min, max) => min + Math.random() * (max - min);

  function hasStoredMotionPreference() {
    try {
      return Boolean(window.localStorage.getItem("djm-portfolio-motion"));
    } catch (_) {
      return false;
    }
  }
  const rgba = (color, alpha) => `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;

  function currentTheme() {
    return sceneThemes[activeSceneIndex] || sceneThemes[0];
  }

  function desiredNodeCount() {
    const areaCount = Math.round((width * height) / 52000);
    if (reduced) return Math.max(10, Math.min(16, areaCount));
    if (coarsePointer.matches || width < 720) return Math.max(14, Math.min(24, areaCount));
    return Math.max(24, Math.min(46, areaCount));
  }

  function makeNode(index) {
    const edgeBias = index % 4;
    let x = Math.random();
    let y = Math.random();

    if (edgeBias === 0) x *= 0.28;
    if (edgeBias === 1) x = 0.72 + x * 0.28;
    if (edgeBias === 2) y *= 0.26;
    if (edgeBias === 3) y = 0.74 + y * 0.26;

    return {
      x,
      y,
      vx: randomBetween(-0.000018, 0.000018),
      vy: randomBetween(-0.000014, 0.000014),
      radius: randomBetween(0.7, 1.8),
      energy: randomBetween(0.45, 1),
      colorSlot: Math.random() > 0.8 ? 1 : 0,
      phase: randomBetween(0, Math.PI * 2)
    };
  }

  function rebuildNodes() {
    const count = desiredNodeCount();
    nodes = Array.from({ length: count }, (_, index) => makeNode(index));
    pulses = [];
  }

  function resizeCanvas() {
    const nextWidth = Math.max(1, window.innerWidth);
    const nextHeight = Math.max(1, window.innerHeight);
    const nextDpr = Math.min(window.devicePixelRatio || 1, coarsePointer.matches ? 1.35 : 1.8);

    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuildNodes();
    draw(performance.now(), 0);
  }

  function nodePosition(node) {
    const parallaxX = coarsePointer.matches || reduced ? 0 : pointer.x * (5 + node.energy * 5);
    const parallaxY = coarsePointer.matches || reduced ? 0 : pointer.y * (4 + node.energy * 4);
    return {
      x: node.x * width + parallaxX,
      y: node.y * height + parallaxY
    };
  }

  function updateNodes(deltaMs) {
    if (reduced) return;
    const drift = Math.min(deltaMs, 40);

    nodes.forEach((node) => {
      node.x += node.vx * drift;
      node.y += node.vy * drift;
      node.phase += drift * 0.0007;

      if (node.x < -0.04) node.x = 1.04;
      if (node.x > 1.04) node.x = -0.04;
      if (node.y < -0.05) node.y = 1.05;
      if (node.y > 1.05) node.y = -0.05;
    });

    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;
  }

  function nearbyPairs(limit) {
    const positions = nodes.map(nodePosition);
    const pairs = [];

    for (let first = 0; first < nodes.length; first += 1) {
      for (let second = first + 1; second < nodes.length; second += 1) {
        const dx = positions[first].x - positions[second].x;
        const dy = positions[first].y - positions[second].y;
        const distance = Math.hypot(dx, dy);
        if (distance <= limit) pairs.push({ first, second, distance, a: positions[first], b: positions[second] });
      }
    }

    return { positions, pairs };
  }

  function maybeCreatePulse(time, pairs) {
    if (reduced || coarsePointer.matches || time - lastPulseTime < pulseDelay || !pairs.length) return;
    const pair = pairs[Math.floor(Math.random() * pairs.length)];
    pulses.push({
      first: pair.first,
      second: pair.second,
      startedAt: time,
      duration: randomBetween(950, 1500),
      colorSlot: Math.random() > 0.76 ? "accent" : "secondary"
    });
    if (pulses.length > 4) pulses.shift();
    lastPulseTime = time;
    pulseDelay = randomBetween(1500, 3400);
  }

  function drawConnections(pairs, theme, linkDistance) {
    context.lineWidth = 0.65;

    pairs.forEach((pair) => {
      const proximity = 1 - pair.distance / linkDistance;
      const alpha = proximity * 0.11 * theme.intensity;
      context.strokeStyle = rgba(theme.primary, alpha);
      context.beginPath();
      context.moveTo(pair.a.x, pair.a.y);
      context.lineTo(pair.b.x, pair.b.y);
      context.stroke();
    });
  }

  function drawNodes(positions, theme, time) {
    nodes.forEach((node, index) => {
      const position = positions[index];
      const color = node.colorSlot === 1 ? theme.secondary : theme.primary;
      const breathe = reduced ? 1 : 0.78 + Math.sin(node.phase + time * 0.0006) * 0.22;
      const alpha = (0.2 + node.energy * 0.42) * theme.intensity * breathe;
      const radius = node.radius + node.energy * 0.55;

      context.fillStyle = rgba(color, alpha);
      context.shadowColor = rgba(color, Math.min(0.7, alpha + 0.2));
      context.shadowBlur = 6 + node.energy * 8;
      context.beginPath();
      context.arc(position.x, position.y, radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    });
  }

  function drawPulses(time, positions, theme) {
    pulses = pulses.filter((pulse) => {
      const progress = (time - pulse.startedAt) / pulse.duration;
      if (progress >= 1) return false;

      const first = positions[pulse.first];
      const second = positions[pulse.second];
      if (!first || !second) return false;
      const eased = 1 - Math.pow(1 - Math.max(0, progress), 3);
      const x = first.x + (second.x - first.x) * eased;
      const y = first.y + (second.y - first.y) * eased;
      const color = theme[pulse.colorSlot] || theme.secondary;
      const alpha = Math.sin(progress * Math.PI) * 0.9 * theme.intensity;

      context.fillStyle = rgba(color, alpha);
      context.shadowColor = rgba(color, alpha);
      context.shadowBlur = 14;
      context.beginPath();
      context.arc(x, y, 1.7, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      return true;
    });
  }

  function draw(time, deltaMs) {
    context.clearRect(0, 0, width, height);
    if (!width || !height || !nodes.length) return;

    updateNodes(deltaMs);
    const theme = currentTheme();
    const linkDistance = coarsePointer.matches ? 125 : Math.min(190, Math.max(145, width * 0.115));
    const { positions, pairs } = nearbyPairs(linkDistance);

    maybeCreatePulse(time, pairs);
    drawConnections(pairs, theme, linkDistance);
    drawNodes(positions, theme, time);
    drawPulses(time, positions, theme);
  }

  function animate(time) {
    if (!visible || reduced) {
      frameId = 0;
      return;
    }

    const deltaMs = lastFrameTime ? time - lastFrameTime : 16;
    lastFrameTime = time;
    draw(time, deltaMs);
    frameId = window.requestAnimationFrame(animate);
  }

  function start() {
    if (!visible) return;
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrameTime = 0;

    if (reduced) {
      draw(performance.now(), 0);
      return;
    }

    frameId = window.requestAnimationFrame(animate);
  }

  function applyMotionMode(mode) {
    reduced = mode === "reduced" || (!mode && reducedMotionQuery.matches);
    pulses = [];
    rebuildNodes();
    start();
  }

  function setScene(index) {
    activeSceneIndex = Math.max(0, Math.min(sceneThemes.length - 1, Number(index) || 0));
    pulses = [];
    draw(performance.now(), 0);
  }

  window.addEventListener("quantum:scenechange", (event) => setScene(event.detail?.index));
  window.addEventListener("quantum:motionchange", (event) => applyMotionMode(event.detail?.mode));

  window.addEventListener("pointermove", (event) => {
    if (!runtimeActive || coarsePointer.matches || reduced) return;
    pointer.targetX = event.clientX / Math.max(1, width) - 0.5;
    pointer.targetY = event.clientY / Math.max(1, height) - 0.5;
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });

  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden && runtimeActive;
    if (!visible) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    } else {
      start();
    }
  });

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeCanvas, 120);
  }, { passive: true });

  coarsePointer.addEventListener?.("change", resizeCanvas);
  reducedMotionQuery.addEventListener?.("change", (event) => {
    if (!hasStoredMotionPreference()) applyMotionMode(event.matches ? "reduced" : "full");
  });

  function setActive(nextActive) {
    runtimeActive = Boolean(nextActive);
    visible = !document.hidden && runtimeActive;
    if (!visible) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      context.clearRect(0, 0, width, height);
      return;
    }
    resizeCanvas();
    start();
  }

  window.QuantumCanvas = { setActive };

  const activeScene = document.querySelector(".scene.is-active");
  if (activeScene) activeSceneIndex = Math.max(0, Number(activeScene.dataset.index) - 1 || 0);

  resizeCanvas();
  start();
})();
