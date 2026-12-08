// components/aspect-ratio/index.js — 宽高比锁定容器（源自 Hulian UI AspectRatio，padding-top 兼容全基础库与 Skyline）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 宽高比，如 1.7778 (16/9)、1.3333 (4/3)、1 (1/1)
    ratio: { type: Number, value: 16 / 9 },
    radius: { type: String, value: 'var(--radius-container, 28rpx)' },
  },
  data: {
    paddingTop: '56.25%',
  },
  observers: {
    ratio(val) {
      const r = Number(val)
      const pct = r > 0 ? (100 / r).toFixed(4) : '56.25'
      this.setData({ paddingTop: `${pct}%` })
    },
  },
})
