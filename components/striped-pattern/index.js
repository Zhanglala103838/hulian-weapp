// components/striped-pattern/index.js — 斜条纹装饰背景容器（opacity, radius）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    opacity: { type: Number, value: 0.55 },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
})
