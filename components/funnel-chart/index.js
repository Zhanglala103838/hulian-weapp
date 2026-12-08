// components/funnel-chart/index.js — 漏斗转化图（居中递减条形 + 转化率）
Component({
  properties: {
    items: {
      type: Array,
      value: [], // [{ label, value, rate }]
      observer() {
        this._buildStages()
      },
    },
  },

  data: {
    stages: [],
  },

  lifetimes: {
    attached() {
      this._buildStages()
    },
  },

  methods: {
    _buildStages() {
      const raw = Array.isArray(this.properties.items) ? this.properties.items : []
      if (!raw.length) {
        this.setData({ stages: [] })
        return
      }
      const nums = raw.map((item) => Math.max(0, Number(item && item.value) || 0))
      const maxVal = Math.max(...nums, 1)
      const stages = raw.map((item, idx) => {
        const val = nums[idx]
        const widthPct = Math.max(28, Math.round((val / maxVal) * 100))
        const rate = item && item.rate !== undefined && item.rate !== ''
          ? String(item.rate)
          : `${Math.round((val / maxVal) * 100)}%`
        return {
          label: (item && item.label) || '',
          value: val,
          rate,
          widthPct,
          stepIdx: idx % 5,
        }
      })
      this.setData({ stages })
    },
  },
})
