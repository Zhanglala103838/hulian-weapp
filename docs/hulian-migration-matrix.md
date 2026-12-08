# Hulian UI → hulian-weapp 小程序优先组件迁移台账

> 来源：Hulian UI（413 个 React + Tailwind 组件体系）  
> 目标：`hulian-weapp`（Hulian Weapp）原生微信小程序组件库（纯原生 WXML/WXSS/JS，零 `@vant/weapp` 新增依赖，全 `styles/tokens.wxss` 驱动，100% 兼容 Skyline 规则与 `check:ui` 体检）

## 迁移总览

| 维度 | 数值 |
|---|---|
| 源库（Hulian UI）组件总数 | 413（10 大分类，含 41 个 WebGL Shader 组件） |
| 本次新沉淀「小程序优先」原生组件 | **120**（覆盖 8 个独立可交互 Demo 页） |
| 仓库原有去业务化组件 | 56 |
| **仓库当前组件总数** | **184**（详见 `docs/registry.json`） |
| 门禁状态 | `check` / `check:ui` / `check:pitfalls` / `lint` / `test` 全绿；120 个新组件 `check:skyline` 0 违例 |

## 小程序优先（MiniProgram-First）核心设计准则

1. **零第三方依赖、Skyline 友好**：全部 120 个新组件 `"usingComponents": {}`，无 `@vant/weapp` 依赖，WXSS 零 `*` 通配符与 `[attr]` 属性选择器。
2. **三层 Token 驱动换肤**：全部消费 `var(--token, fallback)`，零硬编码业务 hex，无缝随 4 套品牌皮肤与亮暗模式切换。
3. **原生能力融合**：
   - 表单控件融合原生 `<button open-type>`（强制 `width: ... !important` 防 `style:v2` 184px 坑）、`<input>`、`<textarea auto-height>`、`<picker>`、`<picker-view>`、`<slider>`；
   - 滚动与刷新基于 `<scroll-view enhanced refresher-enabled>`；
   - 交互操作内置 `wx.vibrateShort` 轻触反馈、`wx.setClipboardData` 一键复制、`wx.pageScrollTo` 回顶、`env(safe-area-inset-bottom)` 安全区适配；
   - 全部定时器在 `lifetimes.detached()` 清理，杜绝页面卸载后 `setData` 泄漏。

---

## 分大类映射矩阵

### 1. 布局 Layout（源 17）+ 移动端 Mobile（源 7）→ `pages/demo/layout/index`
- **✅ 新沉淀（13）**：`stack`, `grid`, `divider`（合并 `separator`）, `spacer`, `aspect-ratio`, `container`, `scroll-area`, `accent-scope`, `safe-area`, `fab`, `swipe-action`, `pull-to-refresh`, `wheel-picker`（源自 `picker`）
- **♻️ 原有等价**：`masonry` → `water-fall`；`action-sheet` → `action-sheet`；`tab-bar` → `virtual-tab-bar` / `skyline-tab-bar`
- **🚫 不适配小程序（PC 桌面框架）**：`layout`, `admin-layout`, `settings-layout`, `viewport`, `resizable`, `fit-screen`, `preview-sandbox`（小程序端由 `page-container` + `nav-bar` + `setting-group` 承担）

### 2. 排版与动效文字 Typography（源 37）→ `pages/demo/typography/index`
- **✅ 新沉淀（14）**：`heading`, `text`, `prose`, `code-block`（合并 `code` / `snippet`）, `kbd`, `typing-text`（源自 `typing-animation`）, `word-rotate`（合并 `flip-text`）, `gradient-text`（合并 `animated-gradient-text` / `aurora-text` / `animated-shiny-text`）, `decrypted-text`（合并 `shuffle`）, `blur-text`, `glitch-text`, `number-ticker`, `expandable-text`（小程序高频补充）, `markdown-view`（轻量纯原生 Markdown 渲染，源自 `markdown`）
- **♻️ 原有等价**：`section-header`
- **🚫 不适配小程序（重桌面/鼠标/WebGL/重公式库）**：`math`（KaTeX）, `code-diff`, `ascii-text`, `curved-loop`, `falling-text`, `fuzzy-text`, `scrambled-text`, `scroll-float`, `scroll-velocity`, `text-cursor`, `variable-proximity`, `line-shadow-text`, `sparkles-text`, `split-text`, `text-reveal`, `circular-text`, `scroll-reveal`, `true-focus`

### 3. AI 智能体 AI（源 17，全量覆盖！）→ `pages/demo/ai/index`
- **✅ 新沉淀（16，覆盖源库全部 17 项）**：`conversation`, `chat-message`, `prompt-input`, `typing-dots`, `thinking-block`, `tool-call`, `agent-plan`, `streaming-text`, `prompt-suggestions`, `message-actions`, `citation`, `artifact-card`（源自 `artifact`）, `confirm-card`, `thread-list`（合并 `conversation-list`）, `task-runner`, `dossier-card`（源自 `dossier`）

### 4. 反馈与提示 Feedback（源 25）→ `pages/demo/feedback/index`
- **✅ 新沉淀（14）**：`alert`, `banner`, `callout`, `toast-bar`（源自 `toast`）, `notification-banner`（合并 `notification` / `service-message`）, `alert-dialog`（合并 `dialog` / `modal`）, `drawer`, `popover`（合并 `tooltip` / `hover-card`）, `popconfirm`, `result`, `spinner`（合并 `spin`）, `progress`, `tour`, `floating-reactions`（合并 `gift-feed`）
- **♻️ 原有等价**：`base-popup`, `draggable-sheet`, `success-dialog`, `rule-dialog`, `page-access-guard`（对应 `intercept-card`）
- **🚫 不适配小程序（纯桌面鼠标悬停/DOM 选择）**：`glimpse`, `hero-video-dialog`, `element-selection-overlay`

### 5. 导航 Navigation（源 33）→ `pages/demo/navigation/index`
- **✅ 新沉淀（13）**：`accordion`, `collapsible`, `tabs`, `breadcrumb`, `pagination`, `steps`（合并 `stepper`）, `back-top`, `affix`, `anchor-nav`（源自 `anchor`）, `dropdown-menu`（源自 `menu`）, `action-toolbar`（合并 `toolbar` / `dock`）, `index-bar`（小程序通讯录/城市选择高频）, `link`
- **♻️ 原有等价**：`nav-bar`（`navbar` / `page-header`）, `segmented-tabs`, `sub-tabs`, `sort-tabs`, `chip-bar`, `grid-nav`（`app-launcher`）, `sticky-search-tabs`, `virtual-tab-bar`, `skyline-tab-bar`
- **🚫 不适配小程序（桌面侧栏/右键菜单/PC 路由）**：`route-tabs`, `beian-footer`, `brand`, `sidebar`, `nav-menu`, `navigation-menu`, `menubar`, `command`, `context-menu`, `animated-theme-toggler`, `bubble-menu`, `card-nav`, `flowing-menu`, `gooey-nav`, `pill-nav`, `staggered-menu`

### 6. 表单核心控件 Forms（源 71）→ `pages/demo/forms-kit/index`
- **✅ 新沉淀（18）**：`button`（合并 `shimmer-button` / `pulsating-button` / `rainbow-button` / `ripple-button`）, `button-group`, `input-field`（合并 `input` / `field` / `label` / `secret-field`）, `textarea-field`（源自 `textarea`）, `checkbox`, `checkbox-group`, `radio-group`（源自 `radio`）, `switch-control`（源自 `switch`）, `toggle-button`（源自 `toggle`）, `stepper-input`（源自 `number-field`）, `slider-field`（合并 `slider` / `elastic-slider`）, `rating`, `input-otp`, `choicebox`, `color-swatch`（合并 `color-swatch-picker` / `colorpicker`）, `select-field`（融合原生 picker 覆盖 `select` / `date-picker` / `time-picker`）, `cascader`（合并 `region-cascader`）, `voice-record`
- **♻️ 原有等价**：`brand-button`, `calendar`, `image-upload-grid`（`upload`）, `area-picker-popup`, `time-slot-picker`, `protocol-agree-row`, `search-bar`, `segmented-tabs`（`segmented`）
- **🚫 不适配小程序（PC 重型编辑器/桌面中后台编排器）**：`math-textarea`, `question-editor`, `question-answer`, `math-field`, `cell-editor`, `markdown-editor`, `novel-editor`, `rich-text-editor`, `code-editor`, `issue-reporter`, `inspector-panel`, `pro-form`, `steps-form`, `form-dialog`, `search-form`, `transfer`, `scope-matrix`, `region-select`, `image-cropper`, `click-captcha` 等

### 7. 数据展示与轻量可视化 Data Display（源 105）→ `pages/demo/data-kit/index`
- **✅ 新沉淀（20）**：`avatar`, `avatar-group`（源自 `avatar-circles`）, `badge`, `status-dot`（合并 `dot`）, `card`, `descriptions`, `user-card`（源自 `user`）, `comment-item`（源自 `comment`）, `relative-time`, `metric-card`（合并 `stat` / `statistic`）, `meter`, `score-ring`（纯 CSS 环形评分）, `sparkline`（纯 Flex 迷你趋势图）, `funnel-chart`（源自 `funnel`）, `heatmap-grid`（合并 `heatmap` / `contribution-graph`）, `marquee`（合并 `logo-loop`）, `bento-grid`, `tree-view`（合并 `tree` / `file-tree`）, `watermark`, `credit-card`（合并 `award-badge`）
- **♻️ 原有等价**：`table`, `tag`, `empty`, `empty-state`, `page-skeleton`（`skeleton`）, `reflective-card`, `stats-panel`, `progress-timeline`（`timeline`）, `coupon-card`（`coupon`）, `product-card`, `editorial-card`, `guarantee-bar`, `price-breakdown-list`, `media-banner`（`carousel`）, `media-card`, `media-viewer`（`image-viewer`）, `water-fall`, `count-down`, `calendar`
- **🚫 不适配小程序（重型桌面画布/IDE/WebGL 3D/大型图表库）**：`flow`, `design-canvas`, `stage-draw`, `slide-deck`, `presenter-view`, `kanban`, `gantt`, `scheduler`, `sankey`, `treemap`, `world-map`, `book-3d`, `flying-posters`, `dome-gallery`, `circular-gallery`, `infinite-menu`, `decay-card`, `pixel-card`, `folder`, `code-review-thread`, `log-viewer`, `json-viewer`, `novel-reader` 等

### 8. 轻量纯 CSS 装饰 Decoration（源 93，含 41 个 WebGL）→ `pages/demo/decoration/index`
- **✅ 新沉淀（12，纯 CSS 零包体积负担）**：`dot-pattern`, `grid-pattern`, `striped-pattern`, `aurora-bg`（合并 `aurora` / `soft-aurora`）, `border-beam`（合并 `shine-border` / `border-glow`）, `ripple-rings`（合并 `ripple` / `radar`）, `meteors`, `glass-surface`（合并 `glass-icons`）, `spotlight-card`（合并 `spotlight` / `card-spotlight`）, `fade-mask`（合并 `progressive-blur`）, `orbit-ring`（源自 `orbiting-circles`）, `confetti-burst`
- **🚫 不适配小程序（41 个 WebGL Shader + 桌面鼠标 Cursor 拖尾）**：`silk`, `iridescence`, `threads`, `orb`, `liquid-chrome`, `balatro`, `ballpit`, `beams`, `galaxy`, `hyperspeed`, `plasma`, `prism`, `blob-cursor`, `ghost-cursor`, `splash-cursor`, `target-cursor`, `magnet`, `ribbons`, `model-viewer` 等

### 9. 设备外壳 Mockups（源 8）
- **🚫 不适配小程序**：`safari`, `window-frame`, `chrome`, `terminal`, `iphone`, `android`, `tablet`, `watch`（小程序运行在真机内，无需套 PC 浏览器或手机壳）
