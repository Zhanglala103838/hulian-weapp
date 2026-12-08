// components/setting-group/index.js — iOS Settings 风格分组列表容器（圆角浮卡 + 内缩分割线 + 角标/图标/危险项）
Component({
  properties: {
    title: { type: String, value: '' },
    // [{ key?, label, value?, desc?, icon?, badge?, isLink?, danger? }]
    items: { type: Array, value: [] },
  },

  methods: {
    onItemTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.items || [])[idx]
      if (!item) return
      this.triggerEvent('itemtap', { index: idx, key: item.key || '', item })
    },
  },
})
