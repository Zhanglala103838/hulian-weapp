// components/pagination/index.js — 移动端分页器
Component({
  properties: {
    current: {
      type: Number,
      value: 1,
      observer() {
        this._compute()
      },
    },
    total: {
      type: Number,
      value: 0,
      observer() {
        this._compute()
      },
    },
    pageSize: {
      type: Number,
      value: 10,
      observer() {
        this._compute()
      },
    },
    simple: {
      type: Boolean,
      value: false,
    },
    showTotal: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    safeCurrent: 1,
    totalPages: 1,
    pages: [],
  },

  lifetimes: {
    attached() {
      this._compute()
    },
  },

  methods: {
    _compute() {
      const size = Math.max(1, Number(this.properties.pageSize) || 10)
      const total = Math.max(0, Number(this.properties.total) || 0)
      const totalPages = Math.max(1, Math.ceil(total / size))
      const rawCurrent = Number(this.properties.current) || 1
      const safeCurrent = Math.min(totalPages, Math.max(1, rawCurrent))

      const pages = []
      if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i += 1) {
          pages.push({ key: `p-${i}`, type: 'page', value: i, label: String(i) })
        }
      } else {
        pages.push({ key: 'p-1', type: 'page', value: 1, label: '1' })
        if (safeCurrent > 3) {
          pages.push({ key: 'e-left', type: 'ellipsis', value: -1, label: '···' })
        }
        const start = Math.max(2, safeCurrent - 1)
        const end = Math.min(totalPages - 1, safeCurrent + 1)
        for (let i = start; i <= end; i += 1) {
          pages.push({ key: `p-${i}`, type: 'page', value: i, label: String(i) })
        }
        if (safeCurrent < totalPages - 2) {
          pages.push({ key: 'e-right', type: 'ellipsis', value: -1, label: '···' })
        }
        pages.push({
          key: `p-${totalPages}`,
          type: 'page',
          value: totalPages,
          label: String(totalPages),
        })
      }

      this.setData({ safeCurrent, totalPages, pages })
    },

    _goTo(nextPage) {
      const { safeCurrent, totalPages } = this.data
      if (nextPage < 1 || nextPage > totalPages || nextPage === safeCurrent) return
      this.triggerEvent('change', {
        current: nextPage,
        pageSize: this.properties.pageSize,
      })
    },

    onPrev() {
      this._goTo(this.data.safeCurrent - 1)
    },

    onNext() {
      this._goTo(this.data.safeCurrent + 1)
    },

    onPageTap(e) {
      const val = Number(e.currentTarget.dataset.page)
      if (val > 0) this._goTo(val)
    },
  },
})
