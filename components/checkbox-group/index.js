// components/checkbox-group/index.js — 复选框组（支持纵向/横向排列与最大可选数限制）
Component({
  properties: {
    options: { type: Array, value: [] },
    value: { type: Array, value: [] },
    direction: { type: String, value: 'column' }, // column | row
    max: { type: Number, value: 0 }, // 0 表示不限制
  },

  data: {
    items: [],
  },

  observers: {
    'options, value, max'() {
      this._syncItems()
    },
  },

  lifetimes: {
    attached() {
      this._syncItems()
    },
  },

  methods: {
    _syncItems() {
      const options = Array.isArray(this.properties.options) ? this.properties.options : []
      const selected = Array.isArray(this.properties.value) ? this.properties.value : []
      const max = Number(this.properties.max) || 0
      const reachedMax = max > 0 && selected.length >= max

      const items = options.map((opt) => {
        const checked = selected.indexOf(opt.value) !== -1
        const disabled = Boolean(opt.disabled) || (!checked && reachedMax)
        return {
          label: opt.label || '',
          value: opt.value,
          desc: opt.desc || '',
          checked,
          disabled,
        }
      })
      this.setData({ items })
    },

    onToggleItem(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = this.data.items[idx]
      if (!item || item.disabled) return

      const selected = Array.isArray(this.properties.value) ? this.properties.value.slice() : []
      const pos = selected.indexOf(item.value)
      if (pos !== -1) {
        selected.splice(pos, 1)
      } else {
        const max = Number(this.properties.max) || 0
        if (max > 0 && selected.length >= max) return
        selected.push(item.value)
      }

      this.setData({ value: selected })
      this._syncItems()
      this.triggerEvent('change', { value: selected })
    },
  },
})
