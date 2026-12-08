// components/choicebox/index.js — 卡片式单选 / 多选选择器
Component({
  properties: {
    options: { type: Array, value: [] },
    value: {
      type: String,
      optionalTypes: [Number, Array],
      value: '',
    },
    multiple: { type: Boolean, value: false },
    columns: { type: Number, value: 1 },
  },

  data: {
    items: [],
  },

  observers: {
    'options, value, multiple'() {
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
      const multiple = Boolean(this.properties.multiple)
      const val = this.properties.value
      const selectedList = multiple ? (Array.isArray(val) ? val : []) : []

      const items = options.map((opt) => ({
        value: opt.value,
        title: opt.title || opt.label || '',
        desc: opt.desc || '',
        badge: opt.badge || '',
        disabled: Boolean(opt.disabled),
        selected: multiple ? selectedList.indexOf(opt.value) !== -1 : opt.value === val,
      }))
      this.setData({ items })
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = this.data.items[idx]
      if (!item || item.disabled) return

      if (this.properties.multiple) {
        const cur = Array.isArray(this.properties.value) ? this.properties.value.slice() : []
        const pos = cur.indexOf(item.value)
        if (pos !== -1) cur.splice(pos, 1)
        else cur.push(item.value)
        this.setData({ value: cur })
        this._syncItems()
        this.triggerEvent('change', { value: cur })
      } else {
        if (item.selected) return
        this.setData({ value: item.value })
        this._syncItems()
        this.triggerEvent('change', {
          value: item.value,
          option: this.properties.options[idx],
        })
      }
    },
  },
})
