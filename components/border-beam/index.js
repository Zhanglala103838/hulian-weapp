// components/border-beam/index.js — 流光描边卡片容器（duration, radius, active）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    duration: { type: Number, value: 6 },
    radius: { type: String, value: 'lg' },
    active: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
})
