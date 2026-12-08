// components/sparkline/index.js — 内联迷你趋势图（纯 Flex 柱状迷你图）
Component({
  properties: {
    values: {
      type: Array,
      value: [],
      observer() {
        this._buildBars()
      },
    },
    height: {
      type: Number,
      value: 64,
    },
    tone: {
      type: String,
      value: 'primary', // primary | success | warning | danger
    },
    showBaseline: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    bars: [],
  },

  lifetimes: {
    attached() {
      this._buildBars()
    },
  },

  methods: {
    _buildBars() {
      const raw = Array.isArray(this.properties.values) ? this.properties.values : []
      const nums = raw.map((n) => (Number.isFinite(Number(n)) ? Number(n) : 0))
      if (!nums.length) {
        this.setData({ bars: [] })
        return
      }
      const max = Math.max(...nums)
      const min = Math.min(...nums, 0)
      const span = max - min || 1
      const bars = nums.map((val) => {
        const pct = Math.max(12, Math.round(((val - min) / span) * 100))
        return {
          val,
          pct,
          isPeak: val === max && max > 0,
        }
      })
      this.setData({ bars })
    },
  },
})
