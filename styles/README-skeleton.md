# 全站加载体验体系（skeleton + 入场动效）

`styles/skeleton.wxss` 提供一套纯样式的加载体验体系：**shimmer 骨架 → content-ready blur-scale 切换 → stagger 分步入场 → 按压反馈**。
不含任何图片资源、不依赖任何组件、颜色全走 `tokens.wxss` 变量，任意页面挂 class 即用。

## 接入

**已全局接入，无需再做。** `styles/main.wxss` 顶部已 `@import "./skeleton.wxss";`，而 `main.wxss` 被 `app.wxss` 引入，所有页面自动可用骨架/入场/按压 class，页面里**不要**再重复 `@import`（会重复注入规则）。

若在不引 `app.wxss` 的独立分包/场景里单独用：`@import "/styles/skeleton.wxss";`。

## 核心时序：数据回来才置 `contentReady`

铁律：**骨架 → 真内容的切换点，是“关键数据 setData 完成”，不是 onLoad 后固定 setTimeout。** 硬编码延时要么闪骨架、要么白等。

推荐三个阈值 + 状态机（源自生产项目首页骨架状态机，已去业务化）。

### 推荐：用 `utils/pageScaffold` helper（单一来源，勿逐页手抄）

时序状态机 / 卸载清理 / 胶囊让位测量已抽成 `utils/pageScaffold.js`——**修一处全站生效**，且已内置 `teardown()` 清理全部 timer（下方「降级」手写版最易漏的坑）。活示例见 `pages/demo/scaffold/`。

```js
const sc = require('../../utils/pageScaffold')

Page({
  data: {
    ...sc.navData(),   // isLoading / contentReady + 自绘导航测量位（statusBarHeight/navBarHeight/navPadRight）
    // 页面自有字段
  },

  onLoad() {
    sc.initNav(this)      // 自绘沉浸式导航才需要；用 <nav-bar> 组件的页面可省
    sc.initSkeleton(this) // 启动骨架时序
    // TODO 接后端处（clone 项目实现）：拉关键数据，无论 success/fail 都 markDone
    // fetchList().finally(() => sc.markDone(this))
    sc.markDone(this)     // mock 阶段直接就绪
  },

  onUnload() { sc.teardown(this) },   // 清理 max/min/content 三个 timer，杜绝 setData-after-unload
  goBack() { sc.goBack('/pages/home/index') },  // navigateBack 失败兜底 switchTab
})
```

多数据源页可多次 `markDone`；`initSkeleton(this, { MIN_DISPLAY_MS, MAX_TIMEOUT_MS })` 第二参可覆盖阈值。

### 降级：手写状态机（不引 helper 时）

> ⚠️ 关键：`onUnload` 必须清理**全部三个 timer**（max/min/content），只清 max 会在卸载后触发 `setData`，报 setData-after-unload 告警。下方已修正。

```js
Page({
  // 不放 data，避免频繁 setData
  _skConfig: {
    MIN_DISPLAY_MS: 600,   // 最短展示，防一闪而过的骨架
    MAX_TIMEOUT_MS: 8000,  // 兜底超时，接口全挂也不会永久骨架
  },
  // 三个 timer 句柄全部跟踪，onUnload 才能全清
  _skState: { startedAt: 0, done: 0, maxTimer: null, minTimer: null, contentTimer: null },

  data: {
    isLoading: true,     // 控制骨架 wx:if
    contentReady: false, // 控制内容区 .content-ready / .stagger-enter
  },

  onLoad() {
    this._skState.startedAt = Date.now();
    this._skState.maxTimer = setTimeout(() => this._hideSkeleton(true), this._skConfig.MAX_TIMEOUT_MS);

    // TODO 接后端处（clone 项目实现）：拉列表/配置等关键数据，
    // 无论 success / fail 都调 this._markDone()，避免单接口失败卡住骨架
    // fetchList().finally(() => this._markDone());
  },

  _markDone() {
    this._skState.done += 1;
    this._hideSkeleton(false);
  },

  // force=true 表示超时兜底，忽略完成数
  _hideSkeleton(force) {
    if (!this.data.isLoading) return;
    if (!force && this._skState.done < 1) return;      // 至少一个关键任务回来
    clearTimeout(this._skState.maxTimer);
    const remain = this._skConfig.MIN_DISPLAY_MS - (Date.now() - this._skState.startedAt);
    const hide = () => {
      this.setData({ isLoading: false });
      // 骨架卸载后下一帧再触发入场，保证 transition 生效
      this._skState.contentTimer = setTimeout(() => this.setData({ contentReady: true }), 50);
    };
    if (remain > 0) this._skState.minTimer = setTimeout(hide, remain);
    else hide();
  },

  // 清理全部三个 timer——漏任一个都会 setData-after-unload
  onUnload() {
    clearTimeout(this._skState.maxTimer);
    clearTimeout(this._skState.minTimer);
    clearTimeout(this._skState.contentTimer);
  },
});
```

要点：
- **优先用 `utils/pageScaffold`**；手写版仅用于不便引 helper 的场景，且务必照上面清理三个 timer。
- `MIN_DISPLAY_MS` 防闪烁，`MAX_TIMEOUT_MS` 防永久骨架，二者缺一不可。
- `_markDone` 在 `success` 和 `fail` 都要调（用 `.finally`），单接口挂掉不能卡住整页。
- `isLoading:false` 与 `contentReady:true` 之间隔一帧（`setTimeout 50`），否则内容节点刚挂载就已是终态，`transition` 不触发看不到入场。

## stagger `--delay` 用法

`.stagger-item` 默认不可见（下移 + 透明），加 `.stagger-enter` 才入场；错落感由 `--delay` 控制。

**列表（延时随 index 递增）——用内联 style，最灵活：**

```html
<view
  wx:for="{{list}}" wx:key="id"
  class="stagger-item {{contentReady ? 'stagger-enter' : ''}}"
  style="--delay: {{index * 0.06}}s">
  ...
</view>
```

**固定块数——直接挂预制梯度 class：**

```html
<view class="stagger-item stagger-delay-1 {{contentReady ? 'stagger-enter' : ''}}">区块一</view>
<view class="stagger-item stagger-delay-2 {{contentReady ? 'stagger-enter' : ''}}">区块二</view>
<view class="stagger-item stagger-delay-3 {{contentReady ? 'stagger-enter' : ''}}">区块三</view>
```

方向变体：`stagger-item--left`（左滑入）、`stagger-item--scale`（缩放入），叠在 `.stagger-item` 上即可。
`stagger-delay-1..8` 对应 0 / 0.06 / 0.12 … 0.42s。列表项多时改用内联 `style="--delay:..."`。

## content-ready blur-scale 切换

整块内容不想逐项 stagger，而要一次性“对焦揭示”（模糊+缩放淡入）：给容器挂 `.content-gate`，ready 时加 `.content-ready`。

```html
<view class="content-gate {{contentReady ? 'content-ready' : ''}}">
  <!-- 真内容，数据回来前 visibility:hidden 占位不闪 -->
</view>
```

也可给任意元素单独用 `.blur-scale-enter` 触发一次揭示动画。

## 预制骨架 block —— class 清单 + wxml 片段

骨架块 = 形状基元 + `.sk-shimmer`（底色 + 流光）。四种预制布局：

### 1) 列表行（头像 + 两行文字）

```html
<view class="skeleton" wx:if="{{isLoading}}">
  <view class="sk-list-row" wx:for="{{6}}" wx:key="index">
    <view class="sk-list-row__avatar sk-circle sk-shimmer"></view>
    <view class="sk-list-row__body">
      <view class="sk-line sk-line--title sk-shimmer"></view>
      <view class="sk-line sk-line--short sk-shimmer"></view>
    </view>
  </view>
</view>
```

### 2) 卡片（顶部媒体位 + 文字）

```html
<view class="skeleton" wx:if="{{isLoading}}">
  <view class="sk-card" wx:for="{{3}}" wx:key="index">
    <view class="sk-card__media sk-block sk-shimmer"></view>
    <view class="sk-line sk-line--title sk-shimmer"></view>
    <view class="sk-line sk-shimmer"></view>
    <view class="sk-line sk-line--short sk-shimmer"></view>
  </view>
</view>
```

### 3) 宫格（`--sk-grid-cols` 控列数）

```html
<view class="skeleton" wx:if="{{isLoading}}">
  <view class="sk-grid" style="--sk-grid-cols: 5">
    <view class="sk-grid__cell" wx:for="{{10}}" wx:key="index">
      <view class="sk-grid__icon sk-circle sk-shimmer"></view>
      <view class="sk-grid__label sk-shimmer"></view>
    </view>
  </view>
</view>
```

### 4) 流水（瀑布流，双列交错高度）

```html
<view class="skeleton" wx:if="{{isLoading}}">
  <view class="sk-waterfall">
    <view class="sk-waterfall__col">
      <view class="sk-waterfall__cell" wx:for="{{3}}" wx:key="index">
        <view class="sk-waterfall__thumb sk-waterfall__thumb--tall sk-shimmer"></view>
        <view class="sk-line sk-line--short sk-shimmer"></view>
      </view>
    </view>
    <view class="sk-waterfall__col">
      <view class="sk-waterfall__cell" wx:for="{{3}}" wx:key="index">
        <view class="sk-waterfall__thumb sk-waterfall__thumb--short sk-shimmer"></view>
        <view class="sk-line sk-line--short sk-shimmer"></view>
      </view>
    </view>
  </view>
</view>
```

## 完整 class 清单

**shimmer 基元**：`sk-shimmer`（必带，底色+流光）、`sk-line` / `sk-line--title` / `sk-line--short`、`sk-circle`、`sk-block`、`sk-btn`。
**骨架容器**：`skeleton`（淡入）、`skeleton--exit`（淡出缩小，配合退场）。
**预制 block**：
- 列表行 `sk-list-row` / `sk-list-row__avatar` / `sk-list-row__body`
- 卡片 `sk-card` / `sk-card__media`
- 宫格 `sk-grid`（`--sk-grid-cols` 变量）/ `sk-grid__cell` / `sk-grid__icon` / `sk-grid__label`
- 流水 `sk-waterfall` / `sk-waterfall__col` / `sk-waterfall__cell` / `sk-waterfall__thumb` / `sk-waterfall__thumb--tall` / `sk-waterfall__thumb--short`

**入场动效**：`stagger-item`（+ `--left` / `--scale` 变体）、`stagger-enter`（触发态）、`stagger-delay-1..8`；`content-gate` + `content-ready`；`blur-scale-enter`。
**反馈**：`press-feedback` + `press-feedback--active`（用作 `hover-class`）；`img-fade` + `img-loaded`（image `bindload` 时补）。

**可调局部变量**（`skeleton.wxss` 的 `page {}` 内，均落到 tokens）：`--sk-base`（底色）、`--sk-radius`、`--sk-sweep`（流光高亮）、`--sk-speed`（周期）。
