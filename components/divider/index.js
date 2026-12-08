// components/divider/index.js — 分隔线（合并 Hulian UI Divider & Separator，支持水平/垂直/带文字/虚线）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    // 'center' | 'left' | 'right'
    orientation: { type: String, value: 'center' },
    // 'horizontal' | 'vertical'
    direction: { type: String, value: 'horizontal' },
    dashed: { type: Boolean, value: false },
    hairline: { type: Boolean, value: true },
    margin: { type: Number, value: 24 },
  },
})
