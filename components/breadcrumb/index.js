// components/breadcrumb/index.js — 面包屑导航
Component({
  properties: {
    // 路径数组：[{ key, label }]
    items: {
      type: Array,
      value: [],
    },
    separator: {
      type: String,
      value: '/',
    },
    clickable: {
      type: Boolean,
      value: true,
    },
  },

  methods: {
    onItemTap(e) {
      if (!this.properties.clickable) return
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      if (idx < 0 || idx >= items.length - 1) return
      const item = items[idx]
      this.triggerEvent('select', {
        key: item.key !== undefined ? item.key : String(idx),
        item,
        index: idx,
      })
    },
  },
})
