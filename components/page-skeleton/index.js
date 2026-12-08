// components/page-skeleton/index.js — 多变体页面级骨架屏
// 支持 5 种标准页面骨架形态：home | detail | list | summary-list | form
Component({
  properties: {
    type: {
      type: String,
      value: 'list', // 'home' | 'detail' | 'list' | 'summary-list' | 'form'
    },
    // 顶部留白（rpx），用于避让自定义导航栏
    topGap: {
      type: Number,
      value: 0,
    },
    // 列表/表单条目数
    count: {
      type: Number,
      value: 3,
      observer(n) {
        this._syncRows(n)
      },
    },
  },

  data: {
    rows: [1, 2, 3],
  },

  lifetimes: {
    attached() {
      this._syncRows(this.properties.count)
    },
  },

  methods: {
    _syncRows(n) {
      const len = Math.max(1, Math.min(8, Number(n) || 3))
      const rows = []
      for (let i = 1; i <= len; i++) rows.push(i)
      this.setData({ rows })
    },
  },
})
