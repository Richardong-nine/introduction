# Quantum Command Center Portfolio Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the existing 11-slide static personal introduction as a responsive “Quantum Command Center × Kinetic Data Cinema” experience while preserving all verified project content and static hosting.

**Architecture:** Replace the current random-theme html-ppt presentation layer with a purpose-built semantic HTML deck. Split styling, navigation/state management, and the generative background into `assets/quantum.css`, `assets/quantum-runtime.js`, and `assets/quantum-canvas.js`; keep content readable without JavaScript and use Canvas only as progressive enhancement. Add a dependency-free Python verification script for structure, required content, accessibility hooks, and removed legacy behavior.

**Tech Stack:** Semantic HTML5, modern CSS, vanilla JavaScript, Canvas 2D, Python standard-library verification, static HTTP server.

---

### Task 1: Add a structural verification harness

**Files:**
- Create: `tests/verify_site.py`
- Read: `index.html`

**Step 1: Write the failing verification script**

Create a Python standard-library script using `html.parser.HTMLParser` that records:

- all `<section class="scene">` elements;
- scene IDs and `data-title` values;
- scripts and stylesheets loaded by `index.html`;
- interactive controls with labels;
- all visible text.

The script must assert:

```python
assert len(parser.scenes) == 11
assert parser.scene_ids == [f"scene-{i:02d}" for i in range(1, 12)]
assert len(set(parser.scene_titles)) == 11
assert "assets/quantum.css" in parser.stylesheets
assert "assets/quantum-runtime.js" in parser.scripts
assert "assets/quantum-canvas.js" in parser.scripts
assert "html-ppt/assets/runtime.js" not in parser.scripts
assert "8 年产品经验" in parser.text
assert "400%" in parser.text
assert "99%+" in parser.text
assert "OMS" in parser.text and "OMP" in parser.text and "WMS" in parser.text
assert parser.has_skip_link
assert parser.has_motion_control
assert parser.has_fullscreen_control
assert parser.canvas_is_hidden_from_accessibility
```

Print a short success summary and exit non-zero on any failed assertion.

**Step 2: Run the script to verify it fails**

Run:

```bash
python3 tests/verify_site.py
```

Expected: FAIL because the current document still uses `.slide`, the legacy runtime, and no quantum assets.

**Step 3: Commit the failing verification harness**

```bash
git add tests/verify_site.py
git commit -m "test: add portfolio structure verification"
```

---

### Task 2: Rebuild the semantic page shell and all 11 scenes

**Files:**
- Replace: `index.html`
- Test: `tests/verify_site.py`

**Step 1: Replace the legacy document shell**

Use this top-level structure:

```html
<body data-motion="full">
  <a class="skip-link" href="#scene-01">跳到主要内容</a>
  <canvas id="quantum-canvas" aria-hidden="true"></canvas>
  <div class="ambient-grid" aria-hidden="true"></div>
  <header class="command-bar">...</header>
  <main id="main-content" class="experience" aria-live="polite">...</main>
  <nav class="chapter-rail" aria-label="章节导航">...</nav>
  <dialog id="detail-dialog">...</dialog>
  <noscript>...</noscript>
  <script src="assets/quantum-runtime.js"></script>
  <script src="assets/quantum-canvas.js"></script>
</body>
```

Remove:

- `data-themes` and random theme scripts;
- `html-ppt/assets/runtime.js`;
- legacy theme and animation stylesheet links;
- inline mobile CSS and toast script;
- old `.deck`, `.slide`, `.card`, `.steps`, and `.tl` presentation markup.

Keep `html-ppt/assets/fonts.css` only if the referenced fonts work locally.

**Step 2: Author 11 semantic scenes**

Every scene must use:

```html
<section class="scene" id="scene-01" data-index="01" data-title="启动界面" aria-labelledby="scene-01-title">
  <div class="scene__content">...</div>
</section>
```

Create exactly these scenes:

1. `scene-01`: name, product manager role, positioning, three primary signals;
2. `scene-02`: four capability nodes plus profile metadata;
3. `scene-03`: four-stop career “data route”;
4. `scene-04`: four product-method engines using accessible buttons/tabs;
5. `scene-05`: ShipperGrid ERP → OMS/OMP/WMS → SaaS architecture;
6. `scene-06`: giant `400%` result plus `50%` and `400 → 2000` evidence;
7. `scene-07`: CJdropshipping fulfillment network with `2W+` and `85% → 99%+`;
8. `scene-08`: 机蜜 conversion flow with the original `20%`, `8%`, `184 万`, and `3%` results;
9. `scene-09`: collaboration value proposition and three original proof points;
10. `scene-10`: six-step AI delivery pipeline preserving the six existing skills;
11. `scene-11`: closing identity, positioning, home action, and contact placeholder only if verified content exists.

Do not invent email, phone, client names, awards, or metrics. Keep the source facts and improve hierarchy only.

**Step 3: Add static chapter navigation**

Add 11 real buttons/anchors in the HTML so navigation remains discoverable without waiting for JavaScript. Each control needs an accessible name and `data-target="scene-XX"`.

**Step 4: Add progressive-enhancement classes**

Place a tiny inline head script before styles:

```html
<script>document.documentElement.classList.add('js');</script>
```

Without `.js`, scenes flow vertically and remain readable. With `.js`, the runtime converts them into the full-screen experience.

**Step 5: Run structural verification**

Run:

```bash
python3 tests/verify_site.py
```

Expected: FAIL only for assets and runtime behavior that are not created yet; the scene count, IDs, titles, and content assertions pass.

**Step 6: Commit the semantic rebuild**

```bash
git add index.html tests/verify_site.py
git commit -m "feat: rebuild portfolio as semantic scenes"
```

---

### Task 3: Implement the Quantum Command Center visual system

**Files:**
- Create: `assets/quantum.css`
- Modify: `index.html`
- Test: `tests/verify_site.py`

**Step 1: Define fixed design tokens**

Create tokens for:

```css
:root {
  --bg-0: #050810;
  --bg-1: #07111f;
  --surface: rgba(10, 25, 42, .74);
  --line: rgba(77, 235, 255, .18);
  --cyan: #4debff;
  --green: #a7ff5a;
  --orange: #ff6a3d;
  --text: #f3f8ff;
  --muted: #94a9bd;
  --ease-out: cubic-bezier(.16, 1, .3, 1);
  --scene-pad-x: clamp(1.25rem, 6vw, 6rem);
}
```

Use one display/sans family and one mono family from existing local font declarations.

**Step 2: Build the global spatial layers**

Style:

- fixed Canvas and ambient grid;
- deep-space radial gradients;
- command bar and chapter rail;
- scan line and low-opacity noise using gradients only;
- content-safe z-index hierarchy;
- focus-visible outlines;
- skip link;
- dialog/overlay.

Do not use large card grids. Use borders and surfaces only where needed for comprehension.

**Step 3: Build reusable scene primitives**

Implement classes for:

- giant display titles and kinetic numbers;
- signal chips;
- node clusters and connector lines;
- timeline/data route;
- system architecture modules;
- result evidence rows;
- pipeline modules;
- scene eyebrow, counter, footer meta, and section copy.

**Step 4: Give each scene a distinct composition**

Add scene-specific layouts for all 11 scenes. Keep scene 01, 05, 06, and 10 visually strongest; scenes 07 and 09 must be calmer to create pacing.

**Step 5: Add responsive and reduced-motion CSS**

At `max-width: 768px`:

- switch horizontal flows to vertical;
- reduce display sizes without clipping;
- move chapter rail to a compact bottom scroller;
- make dialogs bottom sheets;
- keep tap targets at least 44px;
- remove perspective transforms.

Under `prefers-reduced-motion: reduce` and `body[data-motion="reduced"]`:

- remove nonessential transitions;
- show scene content immediately;
- disable scanning, pulsing, floating, and parallax effects.

**Step 6: Check CSS and page structure**

Run:

```bash
python3 tests/verify_site.py
```

Expected: stylesheet checks pass; JavaScript behavior checks remain pending.

Run:

```bash
python3 -m http.server 4173
```

Expected: server starts and `/`, `/assets/quantum.css` return HTTP 200.

**Step 7: Commit the visual system**

```bash
git add index.html assets/quantum.css
git commit -m "feat: add quantum command center visual system"
```

---

### Task 4: Implement chapter navigation and accessible interactions

**Files:**
- Create: `assets/quantum-runtime.js`
- Modify: `index.html`
- Modify: `assets/quantum.css`
- Test: `tests/verify_site.py`

**Step 1: Implement a single scene state machine**

The runtime must own one `activeIndex` and expose one transition function:

```js
function goToScene(nextIndex, reason = 'direct') {
  const clamped = Math.max(0, Math.min(scenes.length - 1, nextIndex));
  if (clamped === activeIndex && initialized) return;
  // update previous/current classes, aria-hidden, inert, URL hash,
  // chapter rail, progress text, and focus handling.
}
```

Use `.is-active`, `.is-before`, and `.is-after`; never allow multiple active scenes.

**Step 2: Implement all navigation inputs**

Support:

- wheel with delta threshold and cooldown;
- Arrow keys, Page Up/Down, Space, Home, End;
- chapter rail click;
- swipe up/down and left/right with damping;
- valid URL hashes `#scene-01` through `#scene-11`;
- browser back/forward through `hashchange`;
- fullscreen button with visible state updates.

Ignore navigation keystrokes while focus is in an input, button interaction, dialog, or expanded method control.

**Step 3: Implement motion controls**

- Initialize reduced mode from `matchMedia('(prefers-reduced-motion: reduce)')`;
- allow the user to toggle full/reduced motion;
- persist the explicit preference in `localStorage`;
- update label, `aria-pressed`, and `body[data-motion]`.

**Step 4: Implement method and project details**

- Method engine controls behave as a roving accessible tablist;
- system nodes and any “view detail” buttons open one native `<dialog>`;
- dialog contents are populated from verified HTML templates or `data-*` values;
- `Esc` closes the dialog;
- focus returns to the trigger after close.

**Step 5: Implement scene activation hooks**

When a scene becomes active:

- restart only that scene’s entrance animation classes;
- update `document.title` with the scene title;
- dispatch `quantum:scenechange` with `{ index, id, title }` for Canvas;
- avoid timers that continue on inactive scenes.

**Step 6: Verify JavaScript syntax and structure**

Run:

```bash
node --check assets/quantum-runtime.js
python3 tests/verify_site.py
```

Expected: syntax passes and all runtime/static assertions except Canvas-specific assertions pass.

**Step 7: Commit the runtime**

```bash
git add index.html assets/quantum.css assets/quantum-runtime.js tests/verify_site.py
git commit -m "feat: add accessible cinematic navigation"
```

---

### Task 5: Implement the adaptive Canvas data network

**Files:**
- Create: `assets/quantum-canvas.js`
- Modify: `assets/quantum.css`
- Test: `tests/verify_site.py`

**Step 1: Initialize Canvas as an enhancement**

The script must:

- exit safely when Canvas 2D is unavailable;
- resize for viewport and capped device pixel ratio;
- choose node count from viewport size and reduced-motion state;
- generate stable nodes with position, velocity, depth, and signal color;
- keep Canvas `aria-hidden="true"` and non-interactive.

**Step 2: Render restrained network visuals**

Render:

- low-opacity points;
- connecting lines only within a distance threshold;
- occasional cyan/green signal pulses;
- subtle pointer parallax on desktop;
- scene-specific color/intensity changes from `quantum:scenechange`.

Do not render random labels, fake metrics, or dense game HUD elements.

**Step 3: Add lifecycle and performance controls**

- use `requestAnimationFrame`;
- pause when `document.hidden`;
- skip or lower frame frequency in reduced mode;
- recreate nodes after major resize without leaking listeners;
- disable pointer tracking on touch/coarse pointer devices;
- cap DPR and line count.

**Step 4: Verify syntax and fallback hooks**

Run:

```bash
node --check assets/quantum-canvas.js
python3 tests/verify_site.py
```

Expected: all verification assertions pass.

**Step 5: Commit Canvas enhancement**

```bash
git add assets/quantum-canvas.js assets/quantum.css tests/verify_site.py
git commit -m "feat: add adaptive quantum data network"
```

---

### Task 6: Document controls and static deployment

**Files:**
- Modify: `README.md`
- Test: `tests/verify_site.py`

**Step 1: Document local preview**

Add:

```bash
python3 -m http.server 4173
```

Document the local URL, keyboard controls, touch controls, motion toggle, fullscreen button, and the fact that the site remains static and deploys with the existing `CNAME`.

**Step 2: Document content safety rules**

State that project metrics are sourced from `index.html`, Canvas is decorative, and contact details should not be invented.

**Step 3: Run verification**

Run:

```bash
python3 tests/verify_site.py
node --check assets/quantum-runtime.js
node --check assets/quantum-canvas.js
```

Expected: all commands pass.

**Step 4: Commit documentation**

```bash
git add README.md
git commit -m "docs: document portfolio controls and preview"
```

---

### Task 7: Run browser-level visual and interaction QA

**Files:**
- Modify as needed: `index.html`
- Modify as needed: `assets/quantum.css`
- Modify as needed: `assets/quantum-runtime.js`
- Modify as needed: `assets/quantum-canvas.js`
- Test: `tests/verify_site.py`

**Step 1: Start the site**

Run:

```bash
python3 -m http.server 4173
```

Expected: site available at `http://127.0.0.1:4173/`.

**Step 2: Obtain browser permission if no browser choice has been provided**

Before using Playwright or another browser automation tool, ask the user which browser to use, as required by Product Design browser policy. Do not silently choose a browser.

**Step 3: Verify desktop viewport**

At approximately `1440 × 1024`, verify:

- scenes 01, 05, 06, and 10 have the intended visual emphasis;
- no text is cropped;
- chapter rail is readable and not obstructive;
- wheel, keys, direct navigation, hash history, fullscreen, motion toggle, tabs, and dialog work;
- rapid navigation leaves exactly one active scene;
- Canvas remains behind content.

**Step 4: Verify mobile viewport**

At approximately `390 × 844`, verify:

- swipe navigation works;
- scene content remains readable;
- architecture and pipelines stack vertically;
- chapter rail can scroll or compact without overlap;
- dialogs behave as bottom sheets;
- tap targets are usable;
- Canvas load is visibly reduced.

**Step 5: Verify reduced motion and failure fallback**

- emulate reduced motion and confirm large movement is removed;
- disable JavaScript and confirm all 11 scenes flow vertically and remain readable;
- temporarily block Canvas script and confirm content/navigation fallback remains intact.

**Step 6: Fix visible defects and rerun checks**

Run after every fix:

```bash
python3 tests/verify_site.py
node --check assets/quantum-runtime.js
node --check assets/quantum-canvas.js
```

Expected: all pass.

**Step 7: Final commit**

```bash
git add index.html assets/quantum.css assets/quantum-runtime.js assets/quantum-canvas.js README.md tests/verify_site.py
git commit -m "fix: polish responsive portfolio experience"
```

---

## Completion Checklist

- [ ] Exactly 11 semantic scenes exist and preserve verified source facts.
- [ ] Random theme switching and legacy runtime are removed.
- [ ] Quantum visual system is fixed, responsive, and readable.
- [ ] Keyboard, wheel, touch, chapter rail, hash, fullscreen, motion controls, tabs, and dialog work.
- [ ] Canvas is adaptive, decorative, pausable, and safely removable.
- [ ] Reduced-motion and no-JavaScript fallbacks are usable.
- [ ] Static verification and JavaScript syntax checks pass.
- [ ] Desktop and mobile browser QA pass after explicit browser choice.
- [ ] Existing `CNAME` and static deployment remain unchanged.
