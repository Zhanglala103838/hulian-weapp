// components/meter/index.js — 语义度量条（占比可视化 + 数值读数）
Component({
  properties: {
    value: {
      type: Number,
      value: 0,
      observer() {
        this._syncPercent()
      },
    },
    max: {
      type: Number,
      value: 100,
      observer() {
        this._syncPercent()
      },
    },
    label: {
      type: String,
      value: '',
    },
    showValue: {
      type: Boolean,
      value: true,
    },
    tone: {
      type: String,
      value: 'primary', // primary | success | warning | danger
    },
  },

  data: {
    percent: 0,
    displayValue: '0 / 100',
  },

  lifetimes: {
    attached() {
      this._syncPercent()
    },
  },

  methods: {
    _syncPercent() {
      const max = Number(this.properties.max) > 0 ? Number(this.properties.max) : 100
      const raw = Number(this.properties.value)
      const val = Number.isNaN(raw) ? 0 : Math.max(0, Math.min(max, raw))
      const percent = Math.round((val / max) * 1000) / 10
      const displayValue = max === 100 ? `${Math.round(percent)}%` : `${val} / ${max}`
      this.setData({ percent, displayValue })
    },
  },
})
