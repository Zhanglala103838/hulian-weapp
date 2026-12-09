# 微信小程序工程避坑与架构取舍手册

> 本手册由多个大型生产小程序多轮重构复盘提纯而来，作为 `hulian-weapp` 及下游项目的长期工程红线参考。

---

## 一、动效与渲染层铁律

1. **`fixed` 定位隔离铁律**：任何带 `transform` 或 `will-change: transform` 的祖先容器（例如做弹窗景深退让的 `.motion-backdrop-layer.is-receded`）都会创建新的 containing block，导致内部 `position: fixed` 元素定位失效。
   - **正确做法**：`<nav-bar>`、底部悬浮栏、弹窗、骨架屏底栏一律放在 `.motion-backdrop-layer` **外部**；顶栏需要同步退让时通过 `receded` prop 独立施加 `scale(0.95)`。
2. **共享 Tab 胶囊禁止混用 `transform` 的 `transition` 与 `@keyframes`**：同元素同时用 `transition: transform` 做水平滑移、又用 `@keyframes` 修改 `transform` 做弹性形变时，`animation` 会覆盖 `transition`，导致滑块瞬移后原地抖动。
   - **正确做法**：仅用纯 `transition` 驱动滑块（见 `components/segmented-tabs`），或将位移与形变拆到内外两个嵌套节点。
3. **`scroll-view type="list"` 视差禁止逐帧改 `transform`**：在 `type="list"` 滚动回调中逐帧写 `transform` 会与滚动合成层冲突导致抖动闪屏；视差位移改走 `background-position` 通道。
4. **多端动效与无障碍**：
   - PC 微信宽屏（`@media (min-width: 768px)`）动效时长压缩为移动端 2/3；
   - 全局内置 `@media (prefers-reduced-motion: reduce)`，移除位移/缩放，仅保留约 `150ms` 淡入淡出（已内置于 `styles/animation.wxss`）。
5. **原生透明动态 WebP**：含透明通道或帧动画的 WebP `<image>` 必须显式加 `webp="{{true}}"`，否则 iOS 端无法渲染或播放。
6. **沉浸式 HUD 避让微信胶囊**：全屏沉浸页禁止写死顶部 `px`/`rpx`，应在 `onLoad` 读 `wx.getMenuButtonBoundingClientRect()`，返回按钮与胶囊同行等高，悬浮 HUD 统一定位在 `rect.bottom + 16px`。
7. **`<root-portal>` 脱离 `page` 树导致 CSS 变量失效**：`<root-portal>` 节点不在 `page` 选择器后代中，所有定义在 `page {}` 上的 `var(--token)` 在 `<root-portal>` 内读不到，会直接退化为 `unset/0`。凡使用 `<root-portal>` 的弹窗/浮层组件，WXSS 中每一个 `var(--xxx, fallback)` **必须写齐字面量 fallback**。
8. **`"style": "v2"` 下原生 `<button>` 默认强制 184px 宽**：在 `app.json` 开启 `"style": "v2"` 后，所有自定义样式的 `<button>`（尤其是行内小按钮或全宽主按钮）必须显式声明 `width: auto !important;` 或 `width: 100% !important;` + `display: flex; align-items: center; justify-content: center;`，否则会被微信内置样式撑断同行文本或无法铺满。
9. **原生 `<slot>` 不支持默认回退内容**：`<slot name="x"><view>默认内容</view></slot>` 在微信小程序里不会渲染内部默认节点；需要可覆盖默认内容时必须用 `wx:if="{{useXSlot}}"` 切换。

---

## 二、数据流、状态机与组件生命周期

1. **`setData` 严禁写入 `undefined`**：微信基础库会报 `Setting data field to undefined is invalid`；批量回填或 observer 同步前必须过滤 `!== undefined`。
2. **高频 `setData` 节流合并**：
   - 瀑布流 15+ 张图并发 `bindload`：用 50ms 窗口批量合并（已内置于 `components/water-fall`）；
   - 首屏多路并行接口回填：用 `pageScaffold.installBufferedSetData(page, 60)` 合并；
   - 数字滚动动画：用 ~90ms 步进 + ease-out，不要 16ms 逐帧 `setData`。
3. **非 WXML 绑定字段禁放 `data`**：大对象/索引 Map（如地图 marker 全量详情）挂 `this._xxx` 实例属性，`data` 只留渲染所需的精简字段，规避 `setData` 256KB 告警。
4. **弹窗二次打开同图不展示 Bug**：`<image>` 对相同 `src` 命中内存缓存可能不再触发 `bindload`；设图前判断 `prevSrc === nextSrc && prevLoaded` 则保持 `loaded: true`，或退场动画完成后（且确认 `show === false`）清空 `src`。
5. **禁止组件内直改 `this.properties.xxx`**：严格单向数据流——关闭时 `triggerEvent('close')` 由父级改状态；否则会导致父子失步、二次点击弹窗打不开，或在聚合 `<page-meta>` 锁滚时把页面永久冻结。
6. **原生 `observers` 不支持非法路径**：不要在组件 `observers` 中监听带 `$` 前缀的全局 store 路径；改用 store 订阅并在 `detached` 中解除。
7. **Canvas 2D 双重就绪门控**：`onReady` 置 `canvasReady = true` 与接口数据到达各自触发 `_tryRender()`，配合 `_rendered` 幂等锁，彻底解决异步数据下 `SelectorQuery` 取不到 `canvas.node` 的坑。
8. **主贴图就绪再收开场层/骨架屏**：首屏关键视觉图不要先填旧默认图（会闪现），待 `bindload` 触发后再淡入并收起开场遮罩，同时配 2.5s~3s failsafe 定时器防弱网永久卡死。

---

## 三、路由、异步与并发防线

1. **微信路由引擎防锁死**：同一 tick 并发双 `reLaunch`/`switchTab` 或冷启动单栈同步 `reLaunch` 会偶发锁死 `custom-tab-bar` 与页面滚动 → 统一使用 `utils/safeNav.js`（导航锁 + 600ms 同 URL 去重 + 自动识别 `tabBar` 走 `switchTab` + 10 层栈满降级 `redirectTo`）。
2. **防重提交锁必须在 `finally` 释放**：漏写 `.catch()` 会导致网络异常后按钮永久死锁 → 统一用 `utils/asyncGuards.js` 的 `withLock(this, 'submitting', fn, { syncData: true })`。
3. **统一管理页面定时器，消灭泄漏与 ASI 陷阱**：无分号风格下在行首写 `['a', 'b'].forEach(...)` 紧跟上行函数调用会触发 ASI 语法合并导致 `TypeError`；页面/组件定时器一律走 `pageScaffold.setTimer` / `asyncGuards.createTimerBag()`，`onUnload` / `detached` 一键全清。
4. **受控强阻断页禁止绕出**：`reLaunch` 落到非首页（如系统校时异常页、账号封禁/注销页）时，必须在 `onShow` 调用 `wx.hideHomeButton()` 隐藏左上角回首页按钮。
5. **手机号授权前在 `onShow` 预取 `wx.login` code**：避免在 `getPhoneNumber` 回调里才调 `wx.login` 刷新 `session_key` 导致后端解密失败。
6. **服务器校时探针**：`utils/serverTime.js` 探测 URL 必须命中**不走 CDN 的源站静态文件**（如 nginx 直出 `robots.txt`），否则 CDN 缓存的 `Date` 头会导致误判；HTTP/2 头名小写，需忽略大小写查找。
7. **首屏 10 并发连接池保护**：微信同时并发请求上限为 10，非首屏必要预取（如协议文案、低优字典）延后 2~3s 发起，并用异步 `wx.setStorage` 落盘；Token 走 `api/tokenManager.js` 内存缓存，不要每次请求调 `wx.getStorageSync`。
8. **遥测/埋点安全隔离**：上报必须走独立静默请求，绝不复用业务 `http.js`（防自采死循环、防弹 toast、防触发 401 重登）。

---

## 四、分包、打包瘦身与合规

1. **主包打包忽略清单**：`project.config.json` 已预置 `packOptions.ignore`（排除 `docs/`、`test/`、`scripts/`、`templates/`、`site/` 等非运行文件）并开启 `ignoreUploadUnusedFiles: true`；`app.json` 已开启 `"lazyCodeLoading": "requiredComponents"`。
2. **严禁普通分包跨分包 `require`**：跨分包引用工具（如分包 A `require('../../pkgB/utils/qrcode')`）在分包 B 未加载时会直接崩溃；通用工具放主包 `utils/` 或按基础库能力使用分包异步化。
3. **分包独立 `package.json` 谨防幽灵依赖**：删除分包 `package.json` 里的依赖后，若磁盘残留 `miniprogram_npm/` 仍被代码 `require`，重新「构建 npm」时会立刻白屏。
4. **订阅消息安全封装**：统一用 `utils/subscribe.js` 自动过滤空值与 `TODO_*` 占位 ID（防 `errno 20001`），且必须在用户点击同步调用链内触发，拒绝/失败永不阻塞主流程。
5. **微信审核合规与原生交互细节**：
   - 分享、生成海报等非必要场景不得强制未注册用户注册/授权手机号；
   - `wx.makePhoneCall` 必传空 `fail() {}` 防用户取消触发未捕获异常；
   - `wx.setClipboardData` 成功后若要弹自定义 Toast，先 `wx.hideToast()` 压掉系统默认提示；
   - `@vant/weapp` 若遇到体验评分报 `auto-focus` 废弃或审核报 `wx.chooseMessageFile`，需在构建 npm 后核查处理（`npm run check:pitfalls` 已内置静态拦截）。
6. **AR / WebGL / 图表实例内存防泄漏**：页面 `onUnload` / 组件 `detached` 必须取消 `requestAnimationFrame`、释放 `VKSession` / `renderer.dispose()` / `gl.deleteTexture()` 与模块级图表实例引用；禁止在 30fps 渲染循环内每帧 `setData`。

---

## 五、Skyline 渲染引擎真机实战避坑（来自业务项目实机回流）

1. **框架 `custom-tab-bar` 在 Skyline 下三坑不可用**：
   - Skyline 不自动将框架 `custom-tab-bar` 固定到底部，读不到 `page {}` CSS 变量，且真机偶发点击不触发；
   - **正确做法**：保留 `custom-tab-bar/` 空壳以兼容 `wx.switchTab`，在各 Tab 页内挂载 `<x-skyline-tab-bar>`（内部 `<root-portal>` + `position: fixed` + 字面色值 + 静态 `selected` 零闪烁）。
2. **Skyline 无页面级滚动与锁滚替代**：
   - `wx.pageScrollTo`、`wx.setPageStyle({ overflow })` 与 `selectViewport().scrollOffset` 在 Skyline 下无效；
   - **正确做法**：页面滚动内容置于根 `<scroll-view scroll-y enhanced>` 内，锁滚通过 `scrollLock.bindScrollContext(scrollViewNode)` 联动 `scrollEnabled`，吸底操作条统一用 `<x-bottom-bar>`（`<root-portal>` + 字面色值）。
3. **Skyline WXSS 布局与文字截断四大边界**：
   - **禁止通配符 `*` 与属性选择器 `[attr]`**：全局 `box-sizing: border-box` 用显式标签列表（已内置于 `app.wxss`）；
   - **`flex-basis` 不支持 `%` 与 `calc()`，且无通用 CSS Grid**：等宽多列宫格改用嵌套行 + `flex: 1`（或直接用 `<x-pill-select>`）；
   - **`flex-direction: column` 子项横向拉伸不稳定**：竖排卡片列表容器优先块级流或显式 `width: 100%`；
   - **Flex 行内 `<text>` 单行省略号失效**：直接在 `<text>` 上写 `flex: 1; min-width: 0` 在 Skyline 下不会收缩，必须外包一层 `<view style="flex: 1; width: 0; min-width: 0; overflow: hidden">` 再内嵌 `display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis` 的 `<text>`；
   - **横向 `<scroll-view scroll-x>`**：不可直接在 `scroll-view` 上写 `display: flex`，须给 `scroll-view` 显式高度，内部包一层 `display: flex; flex-direction: row` 轨道容器。
4. **Skyline 自定义字体与零 Canvas 矢量图表**：
   - `@font-face` 仅支持 `.ttf` 且不支持本地相对路径 → 使用 `node scripts/gen-fonts-wxss.js` 生成 base64 内联 `styles/fonts.wxss` 并在 `packOptions.ignore` 排除原始 `.ttf`；
   - 雷达图、二维码等优先走零 Canvas 的 SVG Data-URI `<image>`（`<x-radar-chart>` / `<x-qr-code>`），彻底规避 `<canvas>` 在 Skyline 开发者工具与同层渲染下的兼容问题。
