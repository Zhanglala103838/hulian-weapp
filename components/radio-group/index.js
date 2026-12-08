// components/radio-group/index.js — 单选框组（支持纵向/横向排列与描述文案）
Component({
  properties: {
    options: { type: Array, value: [] },
    value: {
      type: String,
      optionalTypes: [Number, Boolean],
      value: '',
    },
    direction: { type: String, value: 'column' }, // column | row
  },

  data: {
    items: [],
  },

  observers: {
    'options, value'() {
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
      const current = this.properties.value
      const items = options.map((opt) => ({
        label: opt.label || '',
        value: opt.value,
        desc: opt.desc || '',
        disabled: Boolean(opt.disabled),
        checked: opt.value === current,
      }))
      this.setData({ items })
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = this.data.items[idx]
      if (!item || item.disabled || item.checked) return

      this.setData({ value: item.value })
      this._syncItems()
      this.triggerEvent('change', {
        value: item.value,
        option: this.properties.options[idx],
      })
    },
  },
})
