// components/citation/index.js — AI 引用来源角标与出处列表
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    // [{ index, title, source, url, snippet }]
    items: { type: Array, value: [] },
    title: { type: String, value: '引用来源' },
  },

  data: {
    activeIdx: -1,
    activeItem: null,
  },

  observers: {
    items(list) {
      const arr = Array.isArray(list) ? list : []
      if (this.data.activeIdx >= arr.length) {
        this.setData({ activeIdx: -1, activeItem: null })
      } else if (this.data.activeIdx >= 0) {
        this.setData({ activeItem: arr[this.data.activeIdx] || null })
      }
    },
  },

  methods: {
    onChipTap(e) {
      const idx = e.currentTarget.dataset.index
      const list = this.data.items || []
      const item = list[idx]
      if (!item) return
      const nextIdx = this.data.activeIdx === idx ? -1 : idx
      this.setData({
        activeIdx: nextIdx,
        activeItem: nextIdx >= 0 ? item : null,
      })
      this.triggerEvent('select', { item, index: idx, expanded: nextIdx >= 0 })
    },

    onCopyUrl() {
      const item = this.data.activeItem
      if (!item || !item.url) return
      wx.setClipboardData({
        data: item.url,
        success: () => {
          wx.showToast({ title: '已复制链接', icon: 'none' })
        },
      })
    },
  },
})
