// components/fade-mask/index.js — 渐隐边缘遮罩容器（direction, size）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // bottom | top | horizontal
    direction: { type: String, value: 'bottom' },
    size: { type: Number, value: 64 },
    customStyle: { type: String, value: '' },
  },
})
