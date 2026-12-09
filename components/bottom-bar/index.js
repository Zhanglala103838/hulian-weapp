// components/bottom-bar/index.js — Skyline 安全吸底操作栏容器（<root-portal> + 字面色值 + 安全区与可选占位）
//
// 解决 Skyline 下页面根 scroll-view 裁剪 position:fixed 以及 <root-portal> 内无法继承 page CSS 变量的真机痛点。
// 页面把任意按钮/价格/评论框放入默认 <slot/>，本组件统一接管 root-portal、底部安全区与等高流内占位。
Component({
  externalClasses: ['custom-class', 'spacer-class'],
  properties: {
    // 是否显示（如骨架屏加载中可传 !isLoading）
    show: { type: Boolean, value: true },
    // 是否启用 root-portal 脱离页面 scroll-view 层叠上下文（Skyline 下默认开启）
    usePortal: { type: Boolean, value: true },
    // ★ <root-portal> 内读不到 page 级 CSS 变量，背景色与顶边线色通过字面量属性注入
    bgColor: { type: String, value: '#ffffff' },
    borderColor: { type: String, value: '#e7e5e0' },
    // 内边距（不含底部安全区，底部安全区自动叠加 env(safe-area-inset-bottom)）
    paddingX: { type: String, value: '36rpx' },
    paddingTop: { type: String, value: '28rpx' },
    paddingBottom: { type: String, value: '36rpx' },
    gap: { type: String, value: '20rpx' },
    zIndex: { type: Number, value: 40 },
    // 是否在当前位置自动渲染流内底部避让占位块（替代手写 .bottom-safe）
    spacer: { type: Boolean, value: false },
    spacerHeight: { type: String, value: '180rpx' },
    shadow: { type: Boolean, value: false },
  },
})
