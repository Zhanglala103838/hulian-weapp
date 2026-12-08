# Skyline 设计门 · 能力假设核验（M0 · Task 3）

> 基础库 3.x / 微信 8.0.5x。任一真机核验 FAIL → 按下表回改点调整对应架构设计。
>
> **两级核验**：① 官方文档预判（对照微信官方 skyline-skills 参考 + 官方 WXSS/组件支持表）→ 压缩真机负担；② 真机确认（开发者工具 Skyline 模式 + 真机预览）。DOC-CONFIRMED 项真机只做轻量 sanity；真机必验项是 gate 的实质。

## 核验表

| # | 假设（spec 引用） | 官方文档预判 | 真机结论 | 备注 / FAIL 回改点 |
|---|---|---|---|---|
| 1 | `grid-view` 支持瀑布流（§4.2，退役 water-fall） | ✅ DOC-CONFIRMED — `grid-view type="masonry"`，须作 `<scroll-view type="custom">` 或 `<sticky-section>` 直接子节点（官方 `list-grid-view` 与 `component-support` 文档） | ⬜ 轻量 sanity | FAIL→§4.2 改回自建虚拟瀑布 |
| 2 | `root-portal` 承载浮层脱离层叠上下文（§4.4） | ✅ DOC-CONFIRMED — 列「完全支持」（overview component-support.md:31，仅一行表项、无专页） | ⬜ 轻量 sanity | FAIL→§4.4 换浮层方案 |
| 3 | `@font-face` 加载 ttf 图标字体（§4.1 x-icon） | ✅ DOC-CONFIRMED（官方 WXSS 支持表：Font-face ✓ 只支持 ttf 格式）；这批 skill 内未提及，以官方 WXSS 文档为准 | ⬜ 轻量 sanity | FAIL→§4.1 换 SVG image 图标方案 |
| 4 | **scrollLock 三件套有 Skyline 替代（§2.4-1）** | ✅ 替代路径已查清（见下「scrollLock 映射」），但**是架构级改动**，必须真机验 | ⬜ **真机必验** | 见下；架构结论要回写 spec §2.4-1 |
| 5 | 自定义 tabBar 在 Skyline 可用且不闪烁（§2.4-2） | ⚠️ NOT-FOUND-IN-DOCS — 这批 skill 无 custom-tab-bar 文档，只有「不能跳 tabBar 页」等零星提及 | ⬜ **真机必验** | FAIL→§2.4-2 换 tabBar 方案 |
| 6 | `pan-gesture-handler` + `applyAnimatedStyle` UI 线程响应（§3.3/§4.3） | ✅ DOC-CONFIRMED — 手势回调与 updater 自动在 UI 线程，无需 runOnUI（worklet/thread-communication.md:66；gesture-system.md） | ⬜ 由 Task 7 探针页真机附带验证 | FAIL→§4.3 降级交互方案 |

## scrollLock 三件套 → Skyline 替代映射（§2.4-1 remediation 定案）

**根因**：Skyline **无页面级全局滚动/视口**（`page-meta` 与全局滚动相关属性明确不支持，overview component-support.md:52）。滚动一律绑定到**具体 `scroll-view` 实例**，通过 `ScrollViewContext` / `worklet.scrollViewContext` 控制。

| 旧 WebView API（scrollLock.js） | Skyline 替代 | 出处 |
|---|---|---|
| `wx.setPageStyle`（锁 overflow） | `ScrollViewContext.scrollEnabled = false`（须 scroll-view `enhanced`；整组件级开关） | scroll-api/scroll-view-context.md:19,27；components/scroll/scroll-view.md:163-174 |
| `query.selectViewport().scrollOffset`（读全局滚动） | 无全局 getter；改用具体 scroll-view 的 `bindscroll` 事件 `detail.scrollTop` | components/scroll/scroll-view.md:95,130 |
| `wx.pageScrollTo`（全局滚回） | `ScrollViewContext.scrollTo({top,...})`（逻辑线程，基础库 2.14.4+）或 `worklet.scrollViewContext.scrollTo(ref,{...})`（UI 线程，3.3.0+） | scroll-api/scroll-view-context.md:36-52；worklet-scroll-context.md |

**架构结论（要回写 spec §2.4-1 + 影响页面骨架）**：Skyline 版页面**内容需置于一个根 `scroll-view`（`enhanced` + `type="list"/"custom"`）内**，而非依赖页面自身滚动——否则无处施加 `scrollEnabled` 锁 / 读取 scrollTop / 程序化滚动。scrollLock 由「锁 page」改为「锁根 scroll-view 的 scrollEnabled」+（浮层用 `root-portal` 脱离）。**这条待真机确认后固化进 spec，并作为 M2 页面骨架/所有滚动页的统一约定。**

## 真机必验清单（交用户 · gate 实质）

> 下面两项 + Task 7 walking skeleton 的真机验收，是本设计门通过的充要条件。DOC-CONFIRMED 项（1/2/3/6）真机只需在 Task 7 骨架里顺带扫一眼不崩即可。

- [ ] **#4 scrollLock 架构**：搭一个「根 `scroll-view enhanced type="list"` 里放长内容 + 一个 `root-portal` 浮层」的最小页；真机验证：弹浮层时把根 scroll-view `scrollEnabled=false` 能锁住背景滚动、关闭恢复；`bindscroll` 读到 scrollTop；`ScrollViewContext.scrollTo` 能滚回。→ 通过则「根 scroll-view + ScrollViewContext」方案成立，回写 spec §2.4-1。
- [ ] **#5 custom-tab-bar**：搭最小 custom-tab-bar，真机验证 Skyline 下可渲染、切换、无闪烁（store 单一来源逻辑）。→ 官方这批 skill 无文档，这是真未知，必须真机拍板。

## 设计门裁决

**当前状态（2026-07-08 会话结束）：门未完整通过，M1 未开。**
- 已做：`skylineRenderEnable=true` 开发者工具真机预览，**console 无报错**（轻量 sanity，DOC-CONFIRMED 的 #1/#2/#3/#6 未见崩溃迹象）。
- 未做：**#4 scrollLock 架构 / #5 custom-tab-bar 的针对性真机验证仍待完成**——console-clean ≠ 这两项已验证。
- **决策（用户）**：不在本会话继续 Task 4–7；**下个会话用一个真实项目来实践驱动**——通过真实项目补齐 base 能力、暴露并修 bug，届时 #4/#5 及 scrollLock 架构在真实业务场景里一并验证/固化，比孤立搭探针更真。

- [ ] 待下会话项目实践中确认 #4/#5 → 通过则把 #4 架构结论回写 spec §2.4-1，正式开 M1（或按项目实际需要调整计划）。
- [ ] 若项目中发现 §4 假设 FAIL → 回 spec 改对应条目，重走 mse:review。（硬门，不跳过。）

### M1 walking skeleton 验收（Task 7 回填）
（Task 7 完成后在此记录：首页自定义导航正常、demo 探针页 pan/worklet 拖动跟手。）
