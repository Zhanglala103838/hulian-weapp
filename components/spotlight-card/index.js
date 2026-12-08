// components/spotlight-card/index.js — 径向高光焦点卡片（tone, radius）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // primary | warm | mint
    tone: { type: String, value: 'primary' },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
})
