# 董剑铭（初九）· Quantum Command Center

一个纯静态、无框架的个人介绍网站。整体体验采用「量子指挥中心 × 动态数据电影」方向，将 11 个内容章节组织成可通过滚轮、键盘、触控与章节轨道浏览的全屏叙事。

## 本地预览

项目不需要安装依赖，直接在仓库根目录启动静态服务器：

```bash
python3 -m http.server 4173
```

然后访问：

```text
http://127.0.0.1:4173/
```

不要直接使用 `file://` 打开页面，以免浏览器对本地资源施加额外限制。

## 3D 圣诞树相册

通过首页左上角的圣诞树入口或 `/christmas-tree/` 访问。子页需要 WebGL 2。公开版保留本地照片选择和自动演示，不申请摄像头权限。

首次开场默认为 `DS`。动画结束后，输入 1–4 个英文字母或数字，按回车或点击「预览开场」即可重播。点击「开启星光之旅」播放完整演示。预览和演示都会将文字保存在当前浏览器中。

静态资源已提交，部署无需 npm。更新时，从已安装依赖的 `christmas-tree-main` 源码目录运行以下命令（两个项目位于同一父目录）。

```bash
./node_modules/.bin/vite build --config ../Introduction/scripts/christmas-tree.config.mjs
```

发布配置禁用 `public` 复制并提供空相册。仅更新 `christmas-tree/assets/tree.js`、`tree.css` 和 `christmas-tree/index.html` 中对应的版本参数（文件 SHA-256 前 10 位）。请勿复制原相册、缓存或分享包。

## 操作方式

### 桌面端

- 鼠标滚轮：切换上一章 / 下一章
- `↑` / `Page Up`：上一章
- `↓` / `Page Down` / `Space`：下一章
- `Shift + Space`：上一章
- `Home`：第一章
- `End`：最后一章
- 底部章节轨道：直达指定章节

### 触控端

- 在场景主体区域上滑 / 下滑：切换章节
- 内容高度超过屏幕时，优先在当前章节内滚动
- 底部章节轨道可横向滚动并点击直达

### 全局控制

- `MOTION`：在完整动效与精简动效之间切换；选择会保存在浏览器本地
- `VIEW`：进入或退出浏览器全屏模式（受浏览器能力和嵌入策略限制）
- ShipperGrid 场景中的 `OMS`、`OMP`、`WMS`：打开对应系统详情
- 产品方法论场景：支持鼠标点击，也支持方向键、`Home`、`End` 在标签间切换

## 项目结构

```text
index.html                  11 个语义化场景与静态内容
assets/quantum.css          视觉系统、响应式布局与动效降级
assets/quantum-runtime.js   场景状态机、导航、全屏、标签与弹窗
assets/quantum-canvas.js    装饰性 Canvas 数据网络
html-ppt/assets/fonts.css   本地字体声明
tests/verify_site.py        依赖 Python 标准库的结构回归检查
```

## 验证

运行结构与关键内容检查：

```bash
python3 tests/verify_site.py
```

运行 JavaScript 语法检查：

```bash
node --check assets/quantum-runtime.js
node --check assets/quantum-canvas.js
```

## 渐进增强与可访问性

- JavaScript 未加载或初始化失败时，11 个章节仍会恢复为纵向可滚动文档。
- Canvas 仅用于装饰，设置了 `aria-hidden="true"` 和 `pointer-events: none`，不承载正文或交互。
- 页面提供跳转到主要内容的链接、清晰的焦点样式、语义化标题与章节导航。
- 动效会响应 `prefers-reduced-motion`；用户也可通过页面控制手动切换精简模式。
- 非当前全屏场景会从辅助技术与键盘焦点顺序中移除，当前场景保持可访问。
- 项目详情使用原生 `<dialog>`，关闭后焦点返回触发按钮。

## 部署

这是一个静态网站，可继续使用当前托管方式直接发布仓库内容。根目录的 `CNAME` 保持不变，无需后端、构建步骤或运行时依赖。

页面仅展示原始资料中已确认的履历、项目和业务数据，没有补造邮箱、电话、客户、奖项或其他联系方式。
