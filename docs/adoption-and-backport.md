# 新项目启动、老项目迁移与开发反哺指南

本手册约定 `hulian-weapp` 母版在**新项目、老项目改造、业务反哺回流**三个阶段的标准操作路径。

---

## 一、新项目怎么开始（从 0 到 1）

> 核心原则：**复制出去独立建仓，永远不在本模板仓库里写业务。**

1. **复制并剥离模板 git 历史**
   ```bash
   cp -r hulian-weapp my-new-app && cd my-new-app
   rm -rf .git && git init && git add -A && git commit -m "chore: init from hulian-weapp@2.0.0"
   ```
2. **改 4 处身份配置**
   - `project.config.json`：替换 `appid`、`projectname`。
   - `config/index.js`：填入 develop/trial/release 三环境域名；单后端项目删除 `subServerUrl` 与 `api/clients.js` 中的 `subHttp`。
   - `styles/tokens.wxss`：替换品牌主色与语义色 token（`--color-primary` 等），全部组件自动换肤。
   - `app.json` & `custom-tab-bar/index.js`：调整页面路由与底部 Tab（图标名使用 `components/icon` 的 HulianUI 矢量图标）。
3. **安装依赖与构建 npm**
   - `npm install`（自动挂载 `.githooks/pre-commit`）。
   - 微信开发者工具 → 工具 → 构建 npm（零第三方 UI 库，仅构建 `dayjs` + `mobx-miniprogram`）。
4. **对接登录与业务裁剪**
   - 修改 `api/modules/auth.js` 对接 `code2session`；业务页统一通过 `getApp().ensureLogin().then(...)` 等待登录态。
   - 从 `.githooks/pre-commit` 中移除 `npm run check`（该项仅用于守卫母版白名单），**保留** `lint` / `test` / `check:pitfalls` / `check:skyline`。
5. **取用模板与按需上线**
   - 需要的通用页面从 `templates/<name>/` 复制到 `pages/` 并实现 `// TODO 接后端处`。
   - 因 `app.json` 已开启 `"lazyCodeLoading": "requiredComponents"`，未引用的组件不会被打包，**无需手动删除 `components/`**。
   - 上线前从 `app.json` 移除 `pages/demo/*` 即可。

---

## 二、老项目怎么借助本项目迁移（4 层渐进式）

> 核心原则：**不推倒重写，按层接入，每完成一层即可独立上线。**

### 第 1 层：工具层与工程门禁（1 天，0 UI 风险）
- 拷入 `utils/` 中需要的纯函数（`asyncGuards`、`singleFlight`、`scrollLock`、`cache`、`clockSkew`、`errorHooks` 等）。
- 拷入 `scripts/check-pitfalls.js`、`scripts/check-skyline-compat.js`、`.eslintrc.js`，先把新增代码的踩坑止血。

### 第 2 层：设计 Token 与新组件按需复用（新老共存）
- 使用内置按需取用 CLI 一键初始化设计变量并递归拷入所需组件（自动带上依赖的子组件、`utils/*` 与子集 `.d.ts` 类型声明）：
  ```bash
  node scripts/cli.js init --target ../legacy-miniprogram
  node scripts/cli.js add button action-sheet draggable-sheet --target ../legacy-miniprogram
  ```
- 在老项目 `app.wxss` 引入 `styles/tokens.wxss`（如需骨架屏再引 `styles/skeleton.wxss`）。
- **新页面/新弹窗**直接使用拷入的 `x-*` 组件；老页面暂不动，逐步停止新增第三方 UI 库依赖。

### 第 3 层：按痛点替换底座（非必做，哪痛换哪）
- 接口响应混乱 / 401 重登死循环 → 迁入 `api/http.js` + `api/normalize.js`。
- TabBar 切换闪烁 / 登录态散落 → 迁入 `store/index.js` + `custom-tab-bar/`。
- 重复分页状态机 / 全局分享黑名单 → 迁入 `behaviors/listLoader.js` + `behaviors/share.js`。

### 第 4 层：择机「去 Vant 化」（准备切 Skyline 或减包体时执行）
1. 拷入 `components/icon/`（含 `icons.js`），全量替换 `van-icon` → `x-icon`（内置常见简写与 `-o` 双向别名兼容）。
2. 将剩余 `van-popup` / `van-button` / `van-cell` / `van-datetime-picker` / `van-action-sheet` / `van-tag` / `van-loading` 替换为对应 `x-*` 原生组件。
3. 运行 `npm run check:skyline` 直到 0 违例，卸载 `@vant/weapp` 并清理 `miniprogram_npm/@vant/`。

---

## 三、业务项目开发后怎么反哺回本项目

### 1. 准入标准
- **立刻回流**：
  - 微信基础库 / 真机新踩的坑 → 修复代码 + 补充 `docs/wechat-pitfalls.md` + 必要时增补 `scripts/check-pitfalls.js` 规则。
  - 修复了母版已有组件 / 工具 / behavior 的 bug。
- **Rule of Two（第 2 个项目再次出现时回流）**：
  - 通用 UI 组件、页面模板（`templates/`）、通用工具函数（`utils/`），避免单项目强定制污染母版。

### 2. 反哺前 4 文件脱敏自检（强制）
| 文件类型 | 必须清理的内容 |
| --- | --- |
| `.js` | 业务 `api/modules/*`、`getApp()`、`store` 业务字段（改为 `properties` 注入 + `triggerEvent` 事件化）、硬编码域名/appid/业务 ID |
| `.json` | `usingComponents` 中的业务组件与任何第三方 UI 库引用 |
| `.wxml` | 硬编码 OSS/CDN 业务图（改 `slot` 或 `x-icon`）、品牌专属文案 |
| `.wxss` | 硬编码 hex 色值（统一 `var(--token)`）、OSS 背景图、`*` 与 `[attr]` 选择器 |

### 3. 配套动作
- **新增组件**：在 `pages/demo/*` 对应类目页注册可交互活示例。
- **新增 `utils/` 纯函数**：在 `test/*.test.js` 补充 `node:test` 单测。
- **新增图标**：运行 `npm run icon:add -- <lucide-icon-name>` 从 HulianUI / Lucide 同步到 `components/icon/icons.js`。

### 4. 母版提交前全量门禁
```bash
npm run check && npm run check:pitfalls && npm run check:ui && npm run check:skyline && npm test && npm run lint
```
全绿后提交并更新 `CHANGELOG.md`，必要时打语义化 tag（如 `v2.1.0`）。
