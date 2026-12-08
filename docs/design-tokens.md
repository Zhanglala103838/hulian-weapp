# 设计 Token 与主题规范（Design Tokens）

本项目借鉴 Hulian UI「原始 → 语义 → 预设」三层 Token 架构，并完整适配微信小程序（750rpx 设计稿、无 Tailwind、自定义组件样式隔离与 `<root-portal>` 规则）。所有令牌真源位于 `styles/tokens.wxss` 与 `styles/themes.wxss`，并可在小程序内 **主题实验室**（`pages/demo/themes/index`）实时交互校验。

---

## 1. 三层架构

| 层级 | 文件 | 职责 | 约束 |
| --- | --- | --- | --- |
| **01 · 原始层 Primitives** | `styles/tokens.wxss` (`--raw-*`) | 明暗共用中性灰阶调色盘 | 禁止业务页面与组件直接消费 |
| **02 · 语义层 Semantic** | `styles/tokens.wxss` / `styles/themes.wxss` | 按用途命名（表面/轨道/发丝边框/文字/状态/图表） | 组件只消费这一层；换肤与暗色模式只换值、不换类名 |
| **03 · 预设层 Preset** | `styles/tokens.wxss` | 排版、间距、两档圆角、6 档阴影、3 条缓动曲线、按压反馈 | 统一全站节奏与手感 |

---

## 2. 颜色与核心禁忌（Color）

### 表面阶梯
- `--color-bg`：页面画布底
- `--color-bg-card`：浮卡/面板表面
- `--color-track`：**凹槽轨道底**（如 `segmented-tabs`、开关轨道）。定义是一条关系：恒比卡片表面沉一档，保证浮起药丸在亮暗两态都更靠近观察者。**不要拿 `--color-surface-hover` 顶替**（暗色下会比药丸更亮，凹凸反转）。
- `--color-bg-subtle`：静态弱背景（分组容器、说明条）
- `--color-hairline`：**发丝边框**。浅色下为 `transparent`（靠投影分层），暗色下显形勾勒带阴影卡片的轮廓。**禁止用于文字或背景填充**（浅色下会静默隐形）。

### 状态色三形态配对（防白字白底坑）
- **Solid（实心）**：`background: var(--color-primary); color: var(--color-primary-foreground);`
- **Soft（浅底）**：`background: var(--color-primary-soft); color: var(--color-primary);`（**切忌**用 `-foreground`，否则浅色模式下白字白底看不见）
- **Outline（描边）**：`border: 1rpx solid var(--color-primary-border); color: var(--color-primary);`

---

## 3. 暗色模式（Dark Mode）

- 全局状态由 `store.colorMode`（`'light' | 'dark'`，持久化至 `app_color_mode`）与 `store.themeClass`（`theme-<name> [mode-dark]`）驱动。
- **就地子树作用域**：任何容器挂 `.mode-dark` 即可独立切换为暗色语义令牌，支持同屏明暗对比。
- 暗色下语义色提亮一档；浅底 `--color-*-soft` 不是提亮，而是将提亮后的语义色按 ~16% 掺入深色表面；阴影自然减弱，由 `--color-hairline` 接管层次。

---

## 4. 排版（Typography）

- **字号阶梯（750rpx）**：`--font-2xs(20)` / `xs(22)` / `sm(24)` / `md(28)` / `lg(32)` / `xl(36)` / `2xl(44)` / `3xl(56)`
- **字重阶梯**：`--font-normal(400)` / `medium(500)` / `semibold(600)` / `bold(700)`
- **字体栈**：`--font-sans`（中文优先 + 系统字体兜底）、`--font-mono`（代码、路径、编号）
- **等宽数字**：金额、积分、倒计时一律加 `.u-tabular-nums` 防止数字跳动。

---

## 5. 间距（Spacing）

以 `8rpx`（等价 Web `4px`）为基准倍数：`--space-0` / `--space-1(8rpx)` / `--space-2(16rpx)` / `--space-3(24rpx)` / `--space-4(32rpx)` / `--space-6(48rpx)` / `--space-8(64rpx)` / `--space-12(96rpx)`，同时保留 `--space-xs/sm/md/lg/xl` 语义别名。

---

## 6. 终端视口断点（Breakpoints）

小程序按 `screenWidth (px)` 划分五档：
- `xs` (`< 360px`)：小屏手机（iPhone SE 等）
- `sm` (`360–599px`)：标准全面屏手机（主力 750rpx 设计稿区间）
- `md` (`600–767px`)：折叠屏展开态
- `lg` (`768–1023px`)：竖屏平板
- `xl` (`≥ 1024px`)：PC 微信桌面端（配合 `--container-max-w: 1120rpx` 居中限宽）

---

## 7. 圆角（Radius · 两档同心法则）

- **容器档 `--radius-container: 28rpx`**：Card / Dialog / Sheet / 表格外框
- **控件档 `--radius-control: 20rpx`**：Button / Input / Tabs / 图标按钮（比容器收一档，嵌套时保持视觉同心）
- **完整阶梯**：`xs(8)` / `sm(12)` / `md(20)` / `lg(28)` / `xl(32)` / `2xl(40)` / `full(9999)`

---

## 8. 阴影（Shadows）

6 档层级阶梯表达 Z 轴高度：
- `--shadow-xs`：输入框 / 徽标细微浮起
- `--shadow-sm`：常规浮卡 / 主按钮
- `--shadow-md`：悬浮卡片 / 下拉面板
- `--shadow-lg`：弹层 / 悬浮导航栏
- `--shadow-xl`：对话框 / 半屏抽屉
- `--shadow-2xl`：大模态 / 全局指令面板

---

## 9. 动效（Motion）

### 先问：该不该动（按每日频次决策）
- **每天 100+ 次**（Tab 切换、高频输入）：不做位移动画
- **每天几十次**（列表点击、筛选胶囊）：150ms 轻反馈
- **偶尔触发**（抽屉、弹窗、Toast）：200–300ms 常规动效
- **罕见 / 首次**（首屏揭示、下单成功）：600ms 可给惊喜

### 3 条核心曲线与 4 档时长
- `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`：默认减速（起步最快、最跟手），**避免使用 `ease-in`**
- `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`：屏内位移/形变
- `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`：大抽屉/弹层滑入滑出
- 时长：`--duration-fast(150ms)` / `--duration-base(200ms)` / `--duration-slow(300ms)` / `--duration-entrance(600ms)`

### 按压反馈与无障碍
- 普通控件使用 `.u-pressable` + `hover-class="u-pressable--active"`（缩至 `0.97`）
- 大卡片使用 `.u-pressable-card` + `hover-class="u-pressable-card--active"`（缩至 `0.99`）
- `prefers-reduced-motion: reduce` 下自动移除位移动画，仅保留透明度/颜色过渡。

---

## 10. 交互反馈（Web 光标的小程序映射）

| Web 光标 | 小程序可供性映射 |
| --- | --- |
| `cursor-pointer` | `.u-pressable`（0.97 缩放）+ 可选 `wx.vibrateShort({ type: 'light' })` |
| `cursor-grab` | 顶部拖拽把手 + WXS 跟手橡皮筋阻尼（`draggable-sheet`） |
| `cursor-text` | 聚焦光标 + 一键清除图标（`search-bar`） |
| `cursor-not-allowed` | 透明度 `0.48` + 拦截点击事件 |
| `cursor-wait` | 按钮内嵌 Spinner + 并发锁防连点（`withLock`） |
| `cursor-help` | 问号微标唤起 `rule-dialog` |
