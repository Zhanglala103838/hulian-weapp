// components/container/index.js — 页面内容安全容器（源自 Hulian UI Container）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'sm' | 'md' | 'lg' | 'full'
    size: { type: String, value: 'md' },
    // 水平内边距（rpx）
    paddingX: { type: Number, value: 32 },
    // 垂直内边距（rpx）
    paddingY: { type: Number, value: 0 },
  },
})
