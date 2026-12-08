// components/action-toolbar/index.js — 底部/悬浮工具栏
Component({
  properties: {
    // 工具项：[{ key, label, icon, active, disabled, badge }]
    items: {
      type: Array,
      value: [],
    },
    // 'bar' | 'floating'
    variant: {
      type: String,
      value: 'bar',
    },
    safeArea: {
      type: Boolean,
      value: false,
    },
  },

  methods: {
    onItemTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      const item = items[idx]
      if (!item || item.disabled) return
      this.triggerEvent('select', {
        key: item.key !== undefined ? item.key : String(idx),
        item,
        index: idx,
      })
    },
  },
})
