# Dragonfly 人物叙事双风格 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 在完整保留现有 11 场景量子体验的基础上，新增以董剑铭本人肖像为核心的电影档案式人物叙事体验，并允许用户从左上角切换风格。

**Architecture:** 保持静态 HTML/CSS/JS，不引入框架。`index.html` 同时承载两个互斥的体验根节点；`style-switcher.js` 负责显隐、可访问性、标题、主题色与 `localStorage`；人物体验由独立的 `portrait.css` 和 `portrait-runtime.js` 管理，量子运行时只增加最小的暂停/恢复接口。

**Tech Stack:** Semantic HTML5, CSS custom properties / responsive CSS, vanilla JavaScript, Python `html.parser` structure tests.

---

### Task 1: 固化双体验结构测试

**Files:**
- Modify: `tests/verify_site.py`

**Steps:**
1. 扩展解析器，记录体验根节点、风格按钮、人物章节、肖像、样式和脚本。
2. 添加断言：量子 11 场景与原导航保持不变。
3. 添加断言：存在 `quantum` / `portrait` 两个体验根、两个风格按钮和 7 个人物章节。
4. 添加断言：人物肖像有项目内路径和非空替代文本。
5. 添加断言：`portrait.css`、`portrait-runtime.js`、`style-switcher.js` 已加载。
6. 运行 `python3 tests/verify_site.py`，确认在实现前失败。

### Task 2: 引入肖像资产与双体验 HTML

**Files:**
- Create: `assets/images/dong-jianming-portrait.jpg`
- Modify: `index.html`

**Steps:**
1. 将已确认的用户肖像复制到项目资产目录，保留原始画面与身份特征。
2. 在 `<head>` 中加入首屏偏好预读、人物样式和主题色支持。
3. 新增全局跳转链接和左上角双风格切换器。
4. 用 `data-experience-root="quantum"` 包裹现有量子视觉、主内容、导航与弹窗，不修改 11 个原场景的 ID、标题和真实数据。
5. 新增 `data-experience-root="portrait"` 的人物叙事根节点，包含：开场、身份、职业轨迹、方法论、项目档案、合作价值、终场 7 章。
6. 在项目档案中只复用现有项目事实与指标：ShipperGrid、直行便、CJdropshipping、机蜜、AI 产品实践、400%、99%+、184 万。
7. 加载人物运行时与风格控制器。

### Task 3: 实现电影档案式人物视觉

**Files:**
- Create: `assets/portrait.css`
- Modify: `assets/quantum.css`

**Steps:**
1. 定义黑曜石、骨白、焦橙、深绿的独立人物主题变量。
2. 实现全屏人物首屏：竖版肖像、超大姓名、章节坐标和编辑式信息层级。
3. 实现桌面端左侧粘性肖像与右侧滚动档案结构。
4. 实现横向电影胶片式项目档案、整屏指标、章节编号和终场肖像。
5. 加入加载揭示、视口入场、轻视差、数字尺度与胶片轨道动效。
6. 添加平板和移动端布局，保证 44px 控件目标与面部不被文字遮挡。
7. 添加 `prefers-reduced-motion` 与焦点样式。
8. 对量子控制栏做最小位移，避免与左上角全局切换器重叠。

### Task 4: 实现运行时隔离与风格持久化

**Files:**
- Create: `assets/style-switcher.js`
- Create: `assets/portrait-runtime.js`
- Modify: `assets/quantum-runtime.js`
- Modify: `assets/quantum-canvas.js`

**Steps:**
1. 在 `style-switcher.js` 中读取并保存 `djm-portfolio-style`，默认使用 `portrait`。
2. 切换时同步根节点 `hidden` / `inert`、按钮 `aria-pressed`、跳转链接、文档标题和 `theme-color`。
3. 广播 `portfolio:experiencechange`，并调用两套运行时公开的 `setActive` 接口。
4. 在量子运行时的滚轮、键盘、触摸与 URL 更新入口增加 active guard。
5. 在量子画布中停止隐藏风格下的 RAF 和指针响应，恢复时重新绘制。
6. 在人物运行时中实现 IntersectionObserver 章节状态、导航高亮、滚动进度、肖像视差和返回开场。
7. reduced-motion 下关闭高成本动效并使用即时滚动。

### Task 5: 自动化与浏览器 QA

**Files:**
- Modify: `tests/verify_site.py`
- Create: `design-qa.md`

**Steps:**
1. 运行 `python3 tests/verify_site.py`，确认结构测试通过。
2. 运行静态服务器并验证所有 HTML/CSS/JS/图片资源返回 200。
3. 在 Codex 内置浏览器检查桌面人物首屏、项目档案、终场和量子首页。
4. 检查左上角切换、刷新持久化、键盘焦点、量子滚轮导航和人物原生滚动。
5. 检查移动端布局与 reduced-motion。
6. 检查浏览器控制台无错误。
7. 写入 `design-qa.md`；修复 P0/P1/P2 后，将最终结果标记为 `passed`。
