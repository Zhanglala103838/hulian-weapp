// components/ripple-rings/index.js — 同心脉冲扩散圆环（tone, size, active）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // primary | success | danger
    tone: { type: String, value: 'primary' },
    size: { type: Number, value: 160 },
    active: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
})
