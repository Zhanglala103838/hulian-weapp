// components/glass-surface/index.js — 磨砂玻璃卡片容器（radius, bordered）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    radius: { type: String, value: 'lg' },
    bordered: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
})
