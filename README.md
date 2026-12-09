# hulian-weapp（Hulian Weapp · 瑚琏小程序）

微信小程序原生优先**组件生态与工程基座**。内置登录流程骨架、双后端请求层、mobx 全局状态、4 套品牌主题 × 亮暗双模式、**192 个原生组件**（分 15 大类目，另含根级 `custom-tab-bar`）、**6 组高频业务区块**、**6 套开箱页面模板**、**29 个通用工具**与 **6 个行为**——全部零业务耦合、登记交互式 demo、内置微信实战踩坑修复、自带 `.d.ts` 类型声明与按需取用 CLI。**新项目 clone 出去 30 分钟跑通；存量老项目一行命令按需拷入。**

> 技术基线：纯原生微信小程序组件（零第三方 UI 库，内置 HulianUI 矢量图标集）+ [mobx-miniprogram](https://github.com/wechat-miniprogram/mobx-miniprogram-bindings) + [dayjs](https://day.js.org/)。

---

## 两种使用方式

### 方式 A：老项目 / 外部项目「按需取用」（类 shadcn 源码拷贝）

不想引入整套 192 个组件？使用内置 CLI 自动解析子组件、`utils/*` 与设计 Token 的完整依赖闭包，零运行时黑盒直接拷入你的小程序目录（源码归你所有，随时可改）：

```bash
# 1. 在外部老项目中初始化设计 Token（styles/tokens.wxss）
node scripts/cli.js init --target ../my-existing-miniprogram

# 2. 按需拉取单个或多个组件（自动递归拷入依赖的子组件、utils/scrollLock 与对应 .d.ts 类型）
node scripts/cli.js add button action-sheet stepper-input --target ../my-existing-miniprogram

# 3. 按业务区块或整页模板拉取整套依赖闭包
node scripts/cli.js add --block discovery-feed --target ../my-existing-miniprogram
node scripts/cli.js add --template tab-list-page --target ../my-existing-miniprogram

# 4. 预览变更（不落盘）或检索资产目录
node scripts/cli.js add area-picker-popup --target ../my-existing-miniprogram --dry-run
node scripts/cli.js list
```

> 若通过 npm / git 远程调用，也可直接执行 `npx hulian-weapp add <component...> --target .`（或在本仓使用 `npm run add -- <component...> --target <dir>`）。

### 方式 B：新项目「整仓起步」（30 分钟上手 checklist）

本仓库本身是**组件库与工程母版**，不在本仓直接写业务——新项目复制出去独立建仓（三条**防污染硬规矩**见 [CLAUDE.md](./CLAUDE.md)，由 `npm run check` 机械守卫）：

1. **复制且不继承 git 历史**
   ```bash
   cp -r hulian-weapp my-new-app && cd my-new-app
   rm -rf .git && git init && git add -A && git commit -m "init from hulian-weapp"
   ```
2. **改工程配置** `project.config.json`：`appid`（默认是微信游客号 `touristappid`，正式开发换成你的 AppID）、`projectname`。
3. **改后端域名** `config/index.js`：三环境（develop/trial/release）的 `serverUrl` / `subServerUrl`。**单后端项目**：删掉 `subServerUrl` 与 `api/clients.js` 里的 `subHttp`。
4. **装依赖** `npm install`（勿删 `package-lock.json`）。`install` 会触发 `prepare` 脚本，把 git 钩子指向 `.githooks/`——此后每次 `git commit` 自动跑门禁，工程纪律随模板一并继承。
5. **构建 npm**：微信开发者工具 → 工具 → 构建 npm → 编译。
6. **对接登录** `api/modules/auth.js`：`login(code)` 换成你的 code2session 接口；`store.setAuth` 的字段按后端返回调整（openid/token/isBindMobile…）。页面等登录就绪用 `getApp().ensureLogin().then(...)`（单飞，失败立即 reject），不要轮询 `store.isLogin`。
7. **调登录态语义** `store/index.js`：三层态 `isLogin`（有 openid）→ `isBindMobile`（绑手机号）→ `isPerfectInfo`（资料完善，可选），按业务裁剪。
8. **裁 tabBar / 页面** `app.json`：`pages` 与 `tabBar` 按你的信息架构改；`custom-tab-bar` 图标/文案替换。
9. **取用组件与模板**：小程序内「主题 · 组件 · 区块 · 页面」四层工作台覆盖 15 个类目 192 个组件；需要的页面从 `templates/<name>/` 复制进 `pages/` 接上接口（业务点已标 `// TODO 接后端处`）；`app.json` 已开启 `"lazyCodeLoading": "requiredComponents"`，未引用组件零包体冗余。
10. **下线 demo（可选）**：正式项目上线前可从 `app.json` 移除 `pages/demo/*`；并从 `.githooks/pre-commit` 移除仅守卫母版白名单的 `npm run check`。

---

## 质量门禁与自动化测试

提交前强制三检（由 `.githooks/pre-commit` + `.github/workflows/ci.yml` 双重守卫）：

```bash
npm run check          # 母版防污染白名单 + 文档/注册表/类型声明同步守卫
npm run lint           # ESLint（eslint:recommended + no-undef）
npm test               # node:test（utils 纯函数单测 + 192 组件全量挂载与核心交互回归）
```

专项体检与真机工具 E2E 冒烟：

```bash
npm run check:pitfalls # 微信高频踩坑静态扫描（废弃 API / iOS 连字符日期 / navigateTo tabBar）
npm run check:ui       # 组件视觉与结构雷达（root-portal 裸变量 / button 184px 坑 / slot fallback / 硬编码色值）
npm run check:skyline  # Skyline 渲染引擎样式与组件兼容扫描
npm run test:e2e       # miniprogram-automator 开发者工具 UI 冒烟回归（四层工作台巡检 + 核心交互断言）
```

---

## IDE 类型提示与智能补全

仓库内置基于 AST 自动生成的完整类型体系（运行 `npm run types` 一键刷新，随 `jsconfig.json` 开箱生效，无需把源码改成 TS）：

- **JS / TS 智能提示**：`types/index.d.ts`、`types/components.d.ts`（覆盖全部 192 个组件的 Props 字面量联合类型、默认值注释、自定义事件签名与实例方法）及 `types/utils.d.ts`（`api/*`、`utils/*`、`behaviors/*`、`store` 全量函数签名）。
- **WXML 标签与属性补全**：同步生成 `types/vscode.html-data.json`（VS Code / Cursor HTML Custom Data）与 `types/web-types.json`（WebStorm / JetBrains Web-Types，已在 `package.json` 挂载），输入 `<x-button` 即可提示 `variant` / `tone` / `size` 枚举值与 `bind:click` 事件。

---

## 目录地图

```
├── app.js / app.json / app.wxss   启动序列（场景→单飞登录→设备→全局错误兜底→版本更新）
├── config/index.js                三环境域名（clone 后改这里）
├── api/
│   ├── http.js                    零依赖 createHttp 工厂（超时/防缓存/注入 token/401 单飞兜底）
│   ├── clients.js                 mainHttp / subHttp 实例（双后端）
│   ├── normalize.js               多后端响应归一（{err:0}/{code:200}/{code:1}）
│   ├── tokenManager.js            内存缓存 + 并发等待队列 Token 管家
│   └── modules/                   auth.js + common.js（业务接口去 clone 项目里加）
├── store/index.js                 mobx 全局态（设备/环境/三层登录/4 套主题 × 亮暗双模式）
├── behaviors/                     6 个行为（authGuard / listLoader / share / payCountdown / theme / demoFocus）
├── utils/                         29 个工具模块（util / asyncGuards / singleFlight / memCache / scrollLock / serverTime / fontLoader / url / sheetDrag / navMetrics 等）
├── styles/                        tokens(三层 10 维度变量) / themes(4 皮肤×亮暗) / main / animation / skeleton
├── components/                    192 个原生组件（分 15 类目，另配根级 custom-tab-bar，全部登记 demo 活示例）
├── templates/                     6 套整页模板（不注册 app.json，复制进 pages/ 或用 CLI 拉取）
├── custom-tab-bar/                悬浮毛玻璃自定义 tabbar（防闪烁：store 单一来源）
├── types/                         自动生成的 .d.ts 类型声明 + VS Code / WebStorm 标签补全元数据
├── pages/                         demo(四层工作台 + 15 个组件类目页) + home/my/login/webview/network-error 骨架
├── scripts/                       cli(按需取用/sync) / generate-registry / generate-types / gen-fonts-wxss / e2e-smoke / 5 项静态守卫
├── test/                          node:test 单测（utils 单测 + 组件模拟底座 + 192 组件挂载与交互回归）
├── site/index.html                本项目静态官网与资产总览
└── docs/                          registry.json / design-tokens / wechat-pitfalls / adoption-and-backport / skyline-design-gate
```

---

## 组件与模板

**192 个原生组件**分 15 大类目（基础 / 布局与移动交互 / 排版与动效文字 / 表单核心控件 / 表单业务组合 / 数据展示与可视化 / 数据业务卡片 / 导航增强 / 导航业务组合 / 反馈与提示 / 浮层业务弹窗 / AI 智能体 / 轻量纯 CSS 装饰 / 页面级容器 / 海报与生成），配 **6 组高频业务区块**与 **6 套整页模板**。完整索引与活示例见：

- 小程序内 **四层自驱工作台**（`pages/demo`：主题实验室 · 192 组件实时检索与 15 个类目子页 · 6 组业务区块 · 6 套整页模板真机级预览）
- **单一数据源注册表** `docs/registry.json`（`npm run registry` 自动提取全部组件的 props、枚举、events 与依赖关系）
- **静态官网** `site/index.html` 与 **新老项目接入/反哺指南** [docs/adoption-and-backport.md](./docs/adoption-and-backport.md)

组件全部**已去业务化**：OSS 图换 `x-icon`/slot、业务状态耦合改 `properties` 注入 + `triggerEvent` 事件化、色值全量 `var(--token)` 化。回流新组件必须遵守同样标准（见 [CLAUDE.md](./CLAUDE.md)）。

---

## 关键设计

- **零依赖 http 工厂**：`createHttp(baseUrl, { getToken, onUnauthorized })`，token 注入与 401 去抖都靠注入，不耦合 store，双后端各一实例。
- **响应归一**：`normalize.js` 的 `handleRes` 吃三种后端返回格式，业务层只见 `{ ok, data, msg }`。
- **三层登录态**：静默登录拿 openid → 手机号授权绑定 → 资料完善，各态独立可裁剪。
- **防闪烁 tabbar**：选中态唯一来源是 `store.tabbarSelected`，各 tab 页 `onShow` 写入——从机制上杜绝切换闪烁。
- **三层 Token 与亮暗主题**：`styles/tokens.wxss`（原始 → 语义 → 预设 10 维度）+ `styles/themes.wxss`（4 套品牌皮肤 × `.mode-dark` 深色模式），改一处全站换肤。
- **骨架与动效体系**：`styles/skeleton.wxss` 提供 `.sk-*` 四种预制骨架 + `.stagger-*` 分步入场 + `.content-gate` 揭示（用法见 `styles/README-skeleton.md`）。

详细约束与踩坑见 [CLAUDE.md](./CLAUDE.md)、[docs/wechat-pitfalls.md](./docs/wechat-pitfalls.md) 与 [docs/adoption-and-backport.md](./docs/adoption-and-backport.md)。

---

## License

MIT（对外开源或内部克隆均可自由使用与裁剪）。
