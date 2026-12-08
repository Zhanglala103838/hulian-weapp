// components/aurora-bg/index.js — 柔和极光渐变背景容器（variant, animated, radius）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // primary | sunset | mint
    variant: { type: String, value: 'primary' },
    animated: { type: Boolean, value: true },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
})
