# Design QA — 三主题个人网站

- verification date: 2026-07-29
- viewport: 1280 × 720（Codex 内置浏览器）
- experiences: 人物叙事 / 量子界面 / 大地档案
- reference direction: Son Daven 的长卷编辑叙事、双色系统、巨型衬线排版、坐标与地图语汇；未复制其内容、字体或素材

## 大地档案检查

1. `#terrain-00` 序章
   - 沙土金 `#A89474` 与深炭褐 `#2C2824` 形成完整双色系统。
   - 巨型中文标题、原创等高线 SVG、坐标、地图针脚和宣言形成首屏主叙事。
   - 桌面无横向溢出，风格切换器与固定章节状态栏错位排列。
2. `#terrain-01` 能力地形
   - WMS / SCM / SaaS / AI 四个能力节点围绕产品系统核心分布。
   - 节点点击可切换激活态与说明文本。
3. `#terrain-02` 路径坐标
   - 深炭褐反转章节承载 2017 至今的四段职业轨迹。
   - 固定页头、章节轨道与进度条自动切换反色状态。
4. `#terrain-03` 系统剖面
   - 需求、流程、数据、交付四层方法形成地质剖面式信息结构。
5. `#terrain-04` 项目地标
   - ShipperGrid、直行便 WMS、CJdropshipping、机蜜增长体系、AI 产品实践横向排列。
   - `NEXT` 操作使项目轨道 `scrollLeft` 从 0 变为 361。
6. `#terrain-05` 结果海拔
   - 400%、99%+、184 万作为三处结果海拔，搭配原创山脊线图形。
7. `#terrain-06` 开放边界
   - 使用用户真实肖像的双色调处理，并提供返回序章及切换另外两套主题的操作。

## 三主题回归

- 人物叙事 → 量子界面 → 大地档案往返切换通过。
- 三个体验根的 `hidden`、`aria-hidden`、`inert` 状态同步。
- 三个风格按钮的 `aria-pressed`、URL hash、页面标题、跳转链接和 `theme-color` 同步。
- 刷新后仍恢复 `terrain` 主题及当前章节，持久化通过。
- 切换到量子界面后仍从 `scene-01` 正常启动；原人物叙事保持 `portrait-00` 默认入口。
- 大地档案采用原生长页面滚动，没有接管量子界面的滚轮逻辑。
- 浏览器控制台 error 数量：0。

## Mandatory comparison passes

### Typography

- 展示层使用 `Noto Serif SC / Songti SC` 近似参考站的高对比衬线气质，小型标注使用 `IBM Plex Mono`。
- 巨型标题、章节编号、坐标标注和正文形成明显尺度差，不使用商业字体或复制参考站文字。

### Spacing and layout

- 以超长留白、分割线、横向档案轨道和全宽反转章节取代常规圆角卡片。
- 桌面正文最大宽度、章节边距、首屏图形和固定导航均无横向页面溢出。

### Colors and surfaces

- 大地档案严格使用沙土金与深炭褐为主色，只通过透明度建立层级。
- 人物叙事的黑曜石 / 焦橙与量子界面的青蓝色系统保持隔离。

### Image quality

- 仅使用项目内用户真实肖像 `assets/images/dong-jianming-portrait.jpg`。
- 图片具备非空中文替代文本；未使用热链、占位头像或参考站素材。

### Copy and content

- 仅使用网站已有事实与指标：8 年产品经验、ShipperGrid、直行便 WMS、CJdropshipping、机蜜增长体系、AI 产品实践、400%、99%+、184 万、OMS / OMP / WMS。
- 未增加虚构联系方式、客户、奖项、雇主、经历或数据。

### States and interactions

- 能力节点、项目 PREV / NEXT、七章导航、回到序章、三主题切换和刷新持久化均通过。
- 章节进入视口后执行渐入；`prefers-reduced-motion` 下取消动画并改用即时滚动。

### Accessibility

- 三个风格选项使用原生 `button`、分组标签和 `aria-pressed`。
- 三个体验根用 `hidden`、`aria-hidden` 与 `inert` 隔离辅助技术与焦点。
- 七个大地章节使用 `section`、唯一 ID、`data-terrain-title` 和 `aria-labelledby`。
- 桌面风格按钮实测高度为 44px；移动端章节导航和主要按钮最小高度不低于 44px。
- 提供 `:focus-visible`、跳过链接和 `prefers-reduced-motion: reduce` 降级。

## Responsive verification

内置浏览器用于 1280 × 720 桌面交互回归。移动端通过 `<768px` 静态规则逐条检查：

- 三主题切换器横向铺满安全宽度。
- 巨型标题缩放，等高线图形裁切在视口内，不产生页面横向滚动。
- 能力节点改为两列错位地图；职业路径改为单列纵向线路。
- 系统剖面改为单列内容；项目轨道宽度为 `calc(100vw - 2.2rem)`。
- 结果海拔由三列改为单列；终章肖像转为全屏背景。
- 七章导航固定在底部，触控目标为 44px。

## Automated checks

- `node --check`：5 个 JavaScript 文件通过。
- `python3 tests/verify_site.py`：通过，识别 11 个量子场景、7 个人物章节、7 个大地章节、4 个样式表、5 个脚本。
- `git diff --check`：通过。
- 浏览器交互：三主题切换、刷新持久化、能力节点、项目轨道、章节反色状态均通过。

final result: passed
