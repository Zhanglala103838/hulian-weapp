// components/progress/index.js — 线性进度条（支持语义色、斜纹、标签与高度定制）
Component({
  properties: {
    percent: {
      type: Number,
      value: 0,
      observer(val) {
        this._syncPercent(val)
      },
    },
    tone: { type: String, value: 'primary' },
    showLabel: { type: Boolean, value: true },
    striped: { type: Boolean, value: false },
    height: { type: Number, value: 14 },
    label: { type: String, value: '' },
  },

  data: {
    safePercent: 0,
  },

  lifetimes: {
    attached() {
      this._syncPercent(this.properties.percent)
    },
  },

  methods: {
    _syncPercent(val) {
      const num = Number(val)
      const clamped = Number.isNaN(num) ? 0 : Math.max(0, Math.min(100, Math.round(num)))
      this.setData({ safePercent: clamped })
    },
  },
})
