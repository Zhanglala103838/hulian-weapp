// components/heatmap-grid/index.js — 贡献热力图网格（0~4 五档强度热力矩阵）
Component({
  properties: {
    cells: {
      type: Array,
      value: [],
      observer() {
        this._syncCells()
      },
    },
    columns: {
      type: Number,
      value: 14,
    },
    label: {
      type: String,
      value: '',
    },
  },

  data: {
    normalized: [],
  },

  lifetimes: {
    attached() {
      this._syncCells()
    },
  },

  methods: {
    _syncCells() {
      const list = Array.isArray(this.properties.cells) ? this.properties.cells : []
      const normalized = list.map((v) => {
        const n = Math.round(Number(v) || 0)
        return Math.max(0, Math.min(4, n))
      })
      this.setData({ normalized })
    },
  },
})
