// components/spacer/index.js — 语义间距占位（源自 Hulian UI Spacer）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 间距大小（rpx）
    size: { type: Number, value: 24 },
    // 'vertical' | 'horizontal' | 'both'
    axis: { type: String, value: 'vertical' },
    // 在 flex 容器中自动撑开剩余空间
    grow: { type: Boolean, value: false },
  },
})
