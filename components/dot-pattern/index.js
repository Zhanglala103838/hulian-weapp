// components/dot-pattern/index.js — 点阵装饰背景容器（size, opacity, radius）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    size: { type: Number, value: 24 },
    opacity: { type: Number, value: 0.45 },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
})
