// components/prose/index.js — 文章排版容器（清晰的阅读行高、字距与段落节奏）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 排版尺码：sm | md | lg
    size: { type: String, value: 'md' },
    // 可选最大宽度（如 680rpx）
    maxWidth: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
})
