// components/score-ring/index.js — 环形评分环（纯 CSS conic-gradient + 等宽数字）
Component({
  properties: {
    score: {
      type: Number,
      value: 0,
      observer() {
        this._syncRing()
      },
    },
    max: {
      type: Number,
      value: 100,
      observer() {
        this._syncRing()
      },
    },
    label: {
      type: String,
      value: '',
    },
    size: {
      type: Number,
      value: 140,
      observer() {
        this._syncRing()
      },
    },
    tone: {
      type: String,
      value: 'primary', // primary | success | warning | danger
    },
  },

  data: {
    deg: 0,
    displayScore: '0',
    innerSize: 112,
  },

  lifetimes: {
    attached() {
      this._syncRing()
    },
  },

  methods: {
    _syncRing() {
      const max = Number(this.properties.max) > 0 ? Number(this.properties.max) : 100
      const raw = Number(this.properties.score)
      const clamped = Number.isNaN(raw) ? 0 : Math.max(0, Math.min(max, raw))
      const ratio = clamped / max
      const deg = Math.round(ratio * 360 * 10) / 10
      const size = Math.max(80, Number(this.properties.size) || 140)
      const stroke = Math.max(10, Math.round(size * 0.1))
      const innerSize = size - stroke * 2
      const displayScore = Number.isInteger(clamped) ? String(clamped) : clamped.toFixed(1)
      this.setData({ deg, displayScore, innerSize })
    },
  },
})
