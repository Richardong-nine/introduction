# Design QA — Dragonfly 人物叙事双风格改造

- QA date: 2026-07-28
- source visual target: Awwwards「Dragonfly Redux」参考页及其站点体验 `https://www.awwwards.com/sites/dragonfly-redux` / `https://www.dragonfly.xyz/`
- implementation: `http://127.0.0.1:4176/`
- comparison intent: 参考其沉浸式人物首屏、超大排版、电影感节奏与编辑式信息层级；不是逐像素克隆，并完整保留原量子界面与个人真实内容。
- primary verified viewport: 1280 × 720, Codex in-app browser

## Rendered evidence inspected

已在浏览器实际打开并检查以下实现状态：

1. 人物叙事开场 `#portrait-00`
   - 全屏竖版人物肖像正常加载，原图尺寸 1280 × 1966。
   - 超大“董剑铭”标题、别名、身份信息、章节坐标和左上角风格切换器没有重叠。
   - 页面宽度与视口同为 1280px，无桌面横向溢出。
2. 人物档案 `#portrait-01`
   - 深绿肖像区、右侧长篇档案层级和粘性布局正常。
3. 项目档案 `#portrait-04`
   - 横向电影胶片轨道正常。
   - `NEXT` 操作使轨道 `scrollLeft` 从 0 变为 361。
4. 终场 `#portrait-06`
   - 完整肖像、超大标题、回到开场与切换量子界面操作正常。
5. 量子界面 `#scene-01` / `#scene-02`
   - 原 11 个量子场景仍在。
   - 人物模式滚轮只进行原生页面滚动，隐藏量子场景保持不变。
   - 切换到量子模式后滚轮从 `scene-01` 正常进入 `scene-02`。
6. 双风格状态
   - `hidden`、`aria-hidden`、`inert` 与 `aria-pressed` 状态同步。
   - 切换后 URL hash、文档标题、主题色和跳转链接同步。
   - 刷新后 `localStorage["djm-portfolio-style"]` 正确恢复量子风格。
7. 浏览器控制台
   - 页面 warning / error 数量：0。

## Mandatory comparison passes

### Typography

- 使用超大中文姓名、衬线展示字、粗黑拉丁字与等宽编号构成三层字体系统，保留 Dragonfly 参考体验的强尺度差和编辑感。
- 人物首屏、章节标题、关键数字与正文层级清晰，没有标题覆盖人脸或正文无法阅读的问题。

### Spacing and layout

- 桌面人物开场、档案、方法系统、项目胶片和终场均形成独立章节节奏。
- 左上角风格切换器与量子控制栏已错位布局，没有碰撞。
- 项目轨道保留横向滚动和 scroll snap，没有挤压为普通卡片网格。

### Colors and surfaces

- 人物模式使用黑曜石、骨白、焦橙与深绿；量子模式继续使用原青蓝色系统。
- 两套主题的按钮、进度、焦点和 `theme-color` 分别映射，没有样式串扰。

### Image quality

- 使用用户提供的真实肖像项目内副本 `assets/images/dong-jianming-portrait.jpg`，没有热链、占位头像或虚构人物。
- 首屏、人物档案和终场使用不同裁切规则，主体和面部保持可见。
- 图片提供准确中文替代文本。

### Copy and content

- 仅使用现有个人事实、项目与指标：ShipperGrid、直行便 WMS、CJdropshipping、机蜜增长体系、AI 产品实践、400%、99%+、184 万、OMS / OMP / WMS。
- 未增加虚构联系方式、客户、奖项、雇主或经历。

### States and interactions

- 人物 / 量子切换、刷新持久化、人物原生滚动、量子滚轮场景导航、人物章节导航、项目 PREV / NEXT、终场操作均已回归。
- 隐藏量子模式下的场景导航没有响应人物页面滚轮；隐藏画布由公开 `setActive` 接口暂停。

### Accessibility

- 双风格按钮使用原生 `button`、分组标签和 `aria-pressed`。
- 两个体验根使用 `hidden`、`aria-hidden` 与 `inert` 隔离焦点和辅助技术读取。
- 章节使用语义化 section 和 `aria-labelledby`；肖像具备非空 alt。
- CSS 提供 `:focus-visible` 和 `prefers-reduced-motion: reduce` 降级。
- 移动端风格按钮、章节轨道、项目按钮和终场按钮的最小触控高度均已达到或超过 44px。

## Responsive verification note

Codex 内置浏览器的 viewport capability 已尝试设置为 390 × 844，但实际渲染仍保持 1280 × 720。因此移动端未作为截图级浏览器证据使用，改为逐条静态检查 `<768px` 响应式规则：

- 首屏肖像与文案上下分区，避免文字覆盖面部。
- 人物档案由双栏转为单栏。
- 方法系统由网格转为单列。
- 项目胶片宽度为 `calc(100vw - 2.3rem)`。
- 章节轨道转为底部七等分导航。
- 所有主要触控目标不小于 44px。
- reduced-motion 下禁用光标光晕、循环线条和章节位移动画。

该工具限制不影响桌面实际渲染、交互回归与响应式代码完整性判断。

## Iteration log

### Pass 1

- P2 accessibility: 移动端风格按钮为 38px，章节轨道链接为 34px，低于计划中的 44px 触控目标。
- Fix: 在 `assets/portrait.css` 中将两者移动端 `min-height` 提升到 44px，并将风格按钮基础高度提升到 44px。

### Pass 2

- 最新 CSS 在新端口重新加载，桌面风格按钮实测高度为 44px。
- 响应式静态断言、结构测试、脚本语法检查与浏览器交互回归全部通过。
- 未发现剩余 P0 / P1 / P2 问题。

## Automated checks

- `node --check`：4 个 JavaScript 文件通过。
- `python3 tests/verify_site.py`：通过，识别 11 个量子场景、7 个人物章节、3 个样式表、4 个脚本。
- `git diff --check`：通过。
- 本地资源检查：HTML、CSS、JavaScript 与肖像图片均返回 HTTP 200。

final result: passed
