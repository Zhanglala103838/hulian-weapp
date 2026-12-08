// components/anchor-nav/index.js — 页内锚点导航条
Component({
  properties: {
    // 锚点列表：[{ id, label }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._syncActive()
      },
    },
    activeId: {
      type: String,
      value: '',
      observer() {
        this._syncActive()
      },
    },
    // 'pill' | 'underline'
    variant: {
      type: String,
      value: 'pill',
    },
  },

  data: {
    currentId: '',
    scrollIntoId: '',
  },

  lifetimes: {
    attached() {
      this._syncActive()
    },
  },

  methods: {
    _syncActive() {
      const items = this.properties.items || []
      let currentId = this.properties.activeId
      if (!currentId && items.length > 0) {
        currentId = String(items[0].id || '')
      }
      const idx = items.findIndex((i) => String(i.id) === String(currentId))
      this.setData({
        currentId: String(currentId || ''),
        scrollIntoId: idx >= 0 ? `x-anc-${idx}` : '',
      })
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      const item = items[idx]
      if (!item) return
      const id = String(item.id)
      this.setData({
        currentId: id,
        scrollIntoId: `x-anc-${idx}`,
      })
      const payload = { id, label: item.label, index: idx, item }
      this.triggerEvent('select', payload)
      this.triggerEvent('change', payload)
    },
  },
})
