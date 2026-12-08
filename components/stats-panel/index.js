Component({
  properties: {
    // 统计项数组：[{ value, label }]
    items: {
      type: Array,
      value: []
    }
  },

  methods: {
    onItemTap(e) {
      const index = e.currentTarget.dataset.index
      const item = this.data.items[index]
      this.triggerEvent('itemtap', { index, item })
    }
  }
})
