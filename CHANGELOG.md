# CHANGELOG

## v2.1.0 (2026-12-09)

结合 Skyline 与 WebView 双引擎真实生产场景，扩充通用组件、表单/浮层能力、多后端信封兼容与工程门禁（组件数提升至 **192**，工具模块提升至 **29**）：

- **新增 5 个零依赖 Skyline 通用组件**：
  - `bottom-bar`：`<root-portal>` 安全吸底插槽容器（字面色值注入 + 流内自动避让占位 `spacer`），根治 Skyline 下 `position: fixed` 被 `scroll-view` 裁剪与 `<root-portal>` 丢失 `page` CSS 变量的痛点。
  - `radar-chart`：零 Canvas 矢量多维雷达图（纯 JS 几何计算输出 SVG Data-URI `<image>`），Skyline / WebView 双引擎零穿透一致渲染。
  - `qr-code`：基于 `utils/qrcode.js` 纯 JS 矩阵转 SVG Data-URI 的零 Canvas 矢量二维码组件，支持中心徽标与容错率自动升级。
  - `pill-select`：Skyline 等宽多列双行胶囊单选/多选器（按列自动切分嵌套行 + `flex: 1`，规避 Skyline 不支持通用 CSS Grid 与百分比 `flex-basis` 的边界）。
  - `ticket-stub`：竖版半圆打孔撕口电子票券卡。
- **既有组件与工具 Skyline 能力增强**：
  - `skyline-tab-bar`：补齐高度、字重、字距、字体族、指示条尺寸/圆角、微阴影开关、`autoSwitch` 自动切 Tab、角标/红点与 `x-icon` / base64 双模图标支持。
  - `nav-bar` & `role-nav-bar`：支持 `eyebrow` 双行眉题、`align="left"` 左对齐、自定义前景色/底边线、Skyline 下 `wx.pageScrollTo` 安全跳过及不覆盖业务自定义 `backgroundColor`；`role-nav-bar` 补齐微信胶囊右侧避让宽度自测。
  - `fab` & `image-upload-grid`：`fab` 支持 `usePortal` + 字面色；`image-upload-grid` 支持图片/单视频双添加格与 `wx.previewMedia` 混合预览。
  - `components/icon`：扩充 `repeat`、`user-plus`、`square-check-big`、`globe`、`building-2`、`video`、`graduation-cap` 等 7 枚矢量图标（达 161 枚）。
  - `utils/scrollLock` & `utils/qrcode`：`scrollLock` 新增 `bindScrollContext(ctx)` 联动 Skyline `ScrollViewContext.scrollEnabled`；`qrcode` 替换废弃 `getSystemInfoSync` 并新增 `createMatrix` / `toSvgDataUri`。
- **工程工具与静态门禁升级**：
  - `scripts/cli.js`：`hulian.json` 自动记录已安装组件清单，新增 `cli.js sync --target <dir>` 一键同步升级下游已安装组件与依赖工具（自动保护品牌 `styles/tokens.wxss`）。
  - `scripts/gen-fonts-wxss.js`：新增离线 `.ttf` 字体转 `@font-face` base64 内联构建脚本，配套 `--font-display` / `--font-number` 令牌槽位、`app.wxss` 显式标签 `box-sizing: border-box`、`.tabbar-safe-bottom` 及 `pages/webview` `"renderer": "webview"` 声明。
  - `scripts/check-skyline-compat.js`、`scripts/check-component-health.js` & `scripts/check-pitfalls.js`：硬化 `van-` 词界与跨行 `[attr]` / `*` 选择器检测；新增页面级 `<root-portal>` 子树裸 `var(--token)` 静态扫描（`page-root-portal-bare-var`）并识别子组件 `use-portal="{{false}}"`；新增自定义组件 WXSS 非法标签/ID/属性选择器拦截（`component-wxss-selector`）与组件属性初始绑定类型守卫（`incompatible-component-prop`），`bento-grid` / `grid` 改为 `--grid-col-width` CSS 变量跨插槽透传列宽。
- **WebView 业务实战回流（表单 / 弹窗 / 请求层 / 路由与字体工具）**：
  - `base-popup`：新增 `usePortal` 开关（与 `fixed-bottom-btn` 统一，支持重度消费 `page` 级 CSS 变量的插槽按需停用 `<root-portal>`）；修复 `onClose` 严格单向数据流（仅抛 `close` 事件而不自改受控 `show`，杜绝父级 `submitting` 拦截关闭时父子状态失步）。
  - `input-field` & `textarea-field`：新增 `bordered` 无框模式、`layout="horizontal"` 横向行内标题与 `labelWidth`，以及 `textarea-field` 的 `minHeight`，原生支撑分组表单卡片（内嵌发丝线分割的多字段收货地址/反馈表单）。
  - `api/http.js` & `api/normalize.js`：`createHttp` 新增 `baseHeader` 静态请求头与 `isUnauthorizedBody`（HTTP 200 业务体未登录识别，联动 `skipAuth` 防重登自锁与去抖 `onUnauthorized`）；`normalize` 新增 `isNeedLogin` / `needLoginCodes`（如业务信封未登录码 `303`）并在 `safeCall` 中抑制重登期间的重复错误 Toast。
  - `utils/fontLoader.js`、`utils/url.js`、`utils/matchRoute.js`、`utils/sheetDrag.js` & `utils/navMetrics.js`：新增运行时自托管字体批量加载器 `fontLoader`、协议相对/根相对资源地址归一 `absUrl`、60fps 半屏跟手下拉关闭手势状态机 `createSheetDrag` 与顶栏胶囊物理像素度量器 `readNavMetrics`；`matchRoute` 扩展支持 `rootTab`（H5 `'/'` 根路径）、子文件页面目标（如 `'shop/detail'`）及输入 `?query` 参数保留合并；`componentHarness` 补齐 `export { ... }` ESM 转换支持。
  - **新增 3 个通用交互与隐私合规组件**：
    - `privacy-popup`：微信原生隐私接口按需授权拦截半屏弹窗（自动监听 `wx.onNeedPrivacyAuthorization` 并挂起 `resolve`，支持一键打开官方隐私保护指引）。
    - `list-search`：列表页紧凑搜索输入条（支持实时检索、回车确认与一键清空）。
    - `select-popup`：可搜索单选 / 多选 / 多级钻取级联选择半屏弹窗（支持 `minDepth` 深度校验、已选计数与跟手下拉关闭）。
  - **无感静默续期、CLI 排除保护与存量组件双引擎增强**：
    - `api/http.js`：`createHttp` 新增 `onTokenInvalid` 钩子（Token 失效时自动单飞换票并透明重放原请求一次，禁止二次重放循环）及 `headers` / `skipAuthRefresh` / `silentError` 选项别名。
    - `scripts/cli.js`：`hulian.json` 新增 `exclude` 组件排除列表，并在 `sync` 时仅更新清单显式声明的组件闭包，保护下游同名业务自研组件不被覆盖。
    - `icon` / `button` / `brand-button` / `spinner` / `stepper-input` / `datetime-picker` / `cascader` / `tag` / `base-popup` / `page-container` / `empty-state` / `list-state-view` / `radar-chart`：`icon` 扩充至 **169** 枚矢量图标并在 WebView 引擎下自动启用 CSS `mask-image` + `currentColor` 实时继承父级动态主色；`datetime-picker` 支持 `minDate` / `maxDate` 毫秒边界与平闰年自动夹紧；`stepper-input` 支持 `allowEmpty` / `integer` / 空上界；`cascader` 支持 `{ text, value }` 别名、标量 `value` 反解路径与禁用原因提示；`base-popup` 集成 `dragToClose` 跟手下拉关闭与 `themeStyle` 动态变量透传。

## v2.0.0 (2026-12-08)

Hulian Weapp 首个正式开源版本：微信小程序原生优先组件库与工程基座。

### 核心特性

- **184 个原生组件（15 大类目 + 自定义毛玻璃底栏）**：覆盖基础、布局与移动交互、排版与动效文字、表单核心控件、表单业务组合、数据展示与可视化、数据业务卡片、导航增强、导航业务组合、反馈与提示、浮层业务弹窗、AI 智能体、轻量纯 CSS 装饰、页面级容器、海报与生成；零第三方 UI 库依赖，内置 HulianUI 矢量图标集。
- **四层自驱工作台**：内置「主题实验室 · 184 组件实时检索目录 · 6 组高频业务区块 · 6 套整页模板真机级预览」。
- **三层设计 Token 与亮暗双模式**：`styles/tokens.wxss`（原始 → 语义 → 预设 10 大维度）+ `styles/themes.wxss`（4 套品牌皮肤 × `.mode-dark` 深色模式联动）。
- **类 shadcn 按需取用 CLI（`hulian-weapp` / `scripts/cli.js`）**：支持 `init`、`list`、`info` 与 `add <component...> / --block / --template / --category --target <dir>`，自动递归解析子组件、`utils/*`、`styles/tokens.wxss` 依赖闭包并生成已安装子集的 `.d.ts` 类型声明。
- **全量 `.d.ts` 类型声明与 IDE 智能补全**：基于 AST 自动提取全部 184 个组件的 `properties`、默认值、字面量联合枚举与 `triggerEvent` 事件，生成 `types/components.d.ts`、`types/utils.d.ts`、`types/vscode.html-data.json`（VS Code / Cursor）与 `types/web-types.json`（WebStorm），配合 `jsconfig.json`（ES2020）兼容微信开发者工具与主流 IDE。
- **生产级工程底座（25 个 `utils` + 6 个 `behaviors`）**：零依赖双后端 `createHttp` 请求工厂、多格式响应归一 `normalize`、内存缓存与并发排队 `tokenManager`、单飞 `ensureLogin`、引用计数 `scrollLock`、源站探针 `serverTime`、防重入 `safeNav`、异步锁与定时器袋 `asyncGuards`、SWR `prefetch` 等。
- **双层自动化回归与五道静态门禁**：
  - `npm test`：91 项 `node:test` 单测（覆盖核心工具纯函数、CLI 闭包拷贝、类型生成、184 组件全量挂载/卸载冒烟、20 个浮层组件 `scrollLock` 对称加解锁审计与核心交互状态机回归）。
  - `npm run test:e2e`：基于 `miniprogram-automator` 的微信开发者工具 UI 冒烟巡检脚本。
  - 静态体检雷达：`check`（模板纯度与文档/注册表/类型同步守卫）、`check:pitfalls`（微信高频踩坑拦截）、`check:ui`（`<root-portal>` 裸变量、`<button>` 184px 坑、`<slot>` fallback、硬编码色值拦截）、`check:skyline`（Skyline 兼容性扫描）与 ESLint `no-undef` 硬门禁。
