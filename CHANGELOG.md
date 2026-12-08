# CHANGELOG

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
