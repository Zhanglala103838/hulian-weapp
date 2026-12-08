// components/grid-pattern/index.js — 网格装饰背景容器（size, opacity, radius）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    size: { type: Number, value: 36 },
    opacity: { type: Number, value: 0.5 },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
})
