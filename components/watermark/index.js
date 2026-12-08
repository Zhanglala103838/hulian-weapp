// components/watermark/index.js — 水印叠加层（网格斜排水印，pointer-events: none）
Component({
  properties: {
    text: {
      type: String,
      value: '',
    },
    subText: {
      type: String,
      value: '',
    },
    opacity: {
      type: Number,
      value: 0.08,
    },
    rows: {
      type: Number,
      value: 3,
      observer() {
        this._buildGrid()
      },
    },
    cols: {
      type: Number,
      value: 2,
      observer() {
        this._buildGrid()
      },
    },
  },

  data: {
    cells: [],
  },

  lifetimes: {
    attached() {
      this._buildGrid()
    },
  },

  methods: {
    _buildGrid() {
      const r = Math.max(1, Math.min(8, Number(this.properties.rows) || 3))
      const c = Math.max(1, Math.min(6, Number(this.properties.cols) || 2))
      const total = r * c
      const cells = []
      for (let i = 0; i < total; i += 1) {
        cells.push(i)
      }
      this.setData({ cells })
    },
  },
})
