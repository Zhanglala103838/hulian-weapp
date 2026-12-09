# CLAUDE.md — hulian-weapp（Hulian Weapp）模板仓库

> 本文件是 AI/协作者在**本仓库**工作的硬约束。用户总指挥规则见 `~/CLAUDE.md`；本文件只管「模板仓库」这一特殊语境。

## 这是母版仓库，不是业务项目

**在这里永远不写具体业务**——业务写在 clone 出去的副本里（或用 `scripts/cli.js` 按需拷入业务仓）。必须遵守下面三条硬约束：

### 防污染三规矩（硬约束）

1. **模板永不写业务代码**。`pages/` 只允许 `demo`（唯一功能页，作组件 showcase）+ `home/my/login/webview/network-error`（骨架页）。`api/modules/` 只允许 `auth.js` / `common.js`。新增业务页/业务接口 → 去 clone 项目里加，不在本仓库。
2. **组件回流须去业务化 + 登记 demo**。从真实项目抄组件进来，必须：剥离 OSS/CDN 图（换 van-icon/slot）、剥离 mobx/omix/getApp 业务耦合（改 props 注入 + `triggerEvent` 事件化）、剥离业务 API 调用（改注入或 `// TODO`），然后在 demo 页对应分类注册活示例。
3. **demo 是唯一功能页**。任何"顺手在 demo 里试个业务逻辑"都是污染的开始。

`npm run check`（`scripts/check-template-purity.js`）机械化守卫规矩 1：扫 `pages/` 与 `api/modules/` 白名单，越界即 exit 1。**提交前必过。**

## 组件回流 4 文件耦合扫描（强制）

grep js 的 import 不够——耦合藏在四类文件里，逐类扫：

| 文件 | 扫什么 |
|---|---|
| `.js` | `import`/`require` 业务模块、`getApp()`、`create.Page/Component`（omix）、`storeBindings` |
| `.json` | `usingComponents` 里引的业务组件 |
| `.wxml` | 自定义业务标签、硬编码 OSS/CDN 图片 URL |
| `.wxss` | `url()` 里的 OSS 背景图 |

四类都干净才算去业务化完成。参考 skill `miniprogram-component-coupling-scan-all-four-files`。

**坑**：组件对外 prop 名可能 ≠ 内部归一化后的 data 字段（如 `grid-nav` 对外 `items`，内部 `wx:for` 用归一化的 `list`）。登记 demo/写模板时以组件 `properties` 块为准，别照抄 wxml 的 `wx:for` 目标。

## 技术基线（已定案，勿重议）

- 原生 JS + 零第三方 UI 库（内置 HulianUI 矢量图标集 `components/icon`）+ mobx-miniprogram + dayjs。组件 4 文件（js/json/wxml/wxss）。
- 颜色/间距/圆角一律 `var(--token)`（`styles/tokens.wxss`），不写死 hex。
- `wx.getSystemInfo` 已废弃，用 `getWindowInfo`/`getDeviceInfo`/`getAppBaseInfo` 三件套。
- 双后端是常态（`mainHttp`/`subHttp`）；单后端项目自行删 `subHttp`。
- 组件出厂须内置对应 `wechat-*` 踩坑修复（如 iOS 日期连字符、tabbar 闪烁、锁滚动四件套）。

## 运行时约束（clone 后也别改回去）

大型小程序 `app.js` 膨胀后极易出现：登录失败时高频轮询永不停止、401 重登等待自己自锁、全局分享靠庞大路由黑名单维护、错误分支里未定义变量导致运行时 ReferenceError。对应架构约束：

- **`app.js` 只放启动序列 + `ensureLogin`**。提示、跳转、埋点、业务流程进 `utils/` / `behaviors/` / `api/modules/`，不把 `getApp()` 当工具箱。
- **等登录用 `getApp().ensureLogin()`**（单飞、settle 后清空、失败立即 reject），不用 `setInterval` / `waitFor` 轮询 `isLogin`。
- **等待条件 = 回调实际要读的字段**。回调读 `userInfo` 就等资料就绪那一层，不能只等 `isLogin`。`userInfo` 默认值保持 `{}`，不改成 `null`。
- **认证请求带 `{ skipAuth: true }`**。clone 项目若把 `onUnauthorized` 改成"静默重登 + 重放"，重登本身要单飞（`utils/singleFlight.js`），登录请求不能再触发重登，否则自锁。
- **分享只走页面混入 `behaviors/share.js`**。不要回到 `wx.onAppRoute` 全局覆盖 + 路由排除清单。
- **`navigateBack` 必带 `fail` 兜底，`delta` 不得为 0**（0 等于没退）。
- **远程配置/多源数据落 store 用合并**，不整对象替换，否则冲掉其他异步先写入的子字段。
- **启动顺序：场景 / 邀请参数 / `ensureLogin` 先于设备与字号。** `getWindowInfo` 整次调用都可能抛，只判 `safeArea` 空值不够。`onShow` 同样先落参数再读设备，否则热启动分享会被跳过；没有新的 `inviteOpenid` 时不要把已有的写成空串。
- **登录响应没有凭证就不调用 `setAuth`。** 模板的凭证是 `openid`（`isLogin` 看它）。缺字段不覆盖是给局部更新用的，整包登录响应用它会改掉旧资料。已有登录态则保留，没有才算这次失败。
- **持久化的待兑现参数只在服务端接受后删除。** 重试到顶时留下这笔数据，并保持已有登录态；返回失败会把「已登录、归属还没兑现」报成登录失败。推广码这类业务参数放 clone，不进模板。
- **`onPageNotFound` 做导航恢复**（`switchTab` 回首页），不要把它写成和 `onError` 一样的上报钩子。
- **`project.config.json` 的 `libVersion` 是开发者工具模拟基础库**，不是线上最低基础库。
- **启动链路看失败能否自行恢复。** 后果永久丢失的要补；下次冷启动能重试的不做降级（版本下载失败就是这种）；release 剥 `console` 会丢掉排障信息，不剥。
- **`scene` / `shareOpenid` 先留在 `setEnv`。** 没有读取方时拆桶是纯重命名。
- **appId、组织号、标签 id 等固定值进 `config/index.js`**，不散落在业务代码里。
- **ESLint 开着 `eslint:recommended`（含 `no-undef`）**，不要关。新引入的第三方源码加进 `.eslintignore`，不要为它放宽规则。
- **动效与定位铁律**：`position: fixed` 节点（导航栏/底栏/弹窗/骨架底栏）严禁放入带 `transform` 的 `.motion-backdrop-layer` 容器内；共享 Tab 胶囊只用 `transition` 驱动位移与宽度，禁同元素叠加 `transform` `@keyframes`；透明动态 WebP `<image>` 必加 `webp="{{true}}"`。
- **异步锁与定时器纪律**：写操作防连点锁必须在 `finally` 释放（用 `utils/asyncGuards.js#withLock`）；页面定时器统一走 `pageScaffold.setTimer` 或 `asyncGuards.createTimerBag`，`onUnload` 一键全清；无分号风格禁止行首 `[`/`(`（ASI 陷阱）。
- **分包与打包纪律**：严禁普通分包跨分包 `require`；非运行目录保持在 `project.config.json` 的 `packOptions.ignore` 内。更多实战踩坑见 `docs/wechat-pitfalls.md`。

## 页面模板放 templates/

整页脚手架落 `templates/<name>/`（4 文件），**不注册 app.json**——既规避纯度守卫，又让模板作为可复制脚手架存在。模板 wxss 自带 `@import "/styles/skeleton.wxss";` 保持自包含；业务请求点统一 `// TODO 接后端处（clone 项目实现）` 标注。

## 提交前三检

```bash
npm run check && npm run lint && npm test
```

三者全绿才提交。commit message 用 `<type>(<scope>): <subject>`，涉及组件迁移在 body 注明底本与去业务化项。

**门禁是强制的，不靠自觉**：`prepare` 脚本把 hooks 指向 `.githooks/`，`pre-commit` 本地拦截；`.github/workflows/ci.yml` 在 push/PR 再跑一遍。两者随 clone 一并带走，下游项目开箱即有同款门禁。新增可 node 单测的纯函数 util（无 `wx` 顶层依赖）时必须补 `test/*.test.js`（参考 `test/base64ToPath.test.js` 用 Buffer 对拍、`test/prefetch.test.js` 用内存 `wx` 替身 + 可控 `Date.now`）。

## 想深入了解

- `docs/registry.json` — 192 个组件与四层资产单一数据源注册表
- `docs/design-tokens.md` — 三层 10 维度设计 Token 与亮暗主题规范
- `docs/wechat-pitfalls.md` — 微信小程序工程避坑与架构取舍手册
- `docs/adoption-and-backport.md` — 新项目启动、老项目渐进迁移与业务反哺指南
- `docs/skyline-design-gate.md` — Skyline 渲染引擎能力核验与兼容映射
- `styles/README-skeleton.md` — 骨架体系用法与时序契约
