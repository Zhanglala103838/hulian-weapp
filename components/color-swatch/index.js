// components/color-swatch/index.js — 预设色块单选器
const SIZE_MAP = {
  sm: 44,
  md: 56,
  lg: 72,
}

Component({
  properties: {
    colors: {
      type: Array,
      value: ['#2f5ce0', '#0d9488', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#1d1d1f'],
    },
    value: { type: String, value: '' },
    shape: { type: String, value: 'circle' }, // circle | square
    size: {
      type: String,
      optionalTypes: [Number],
      value: 'md',
    },
  },

  data: {
    items: [],
    swatchSize: 56,
  },

  observers: {
    'colors, value, size'() {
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
      const list = Array.isArray(this.properties.colors) ? this.properties.colors : []
      const current = String(this.properties.value || '').toLowerCase()
      const rawSize = this.properties.size
      const swatchSize =
        typeof rawSize === 'number' ? rawSize : SIZE_MAP[rawSize] || Number(rawSize) || 56

      const items = list.map((entry) => {
        const color = typeof entry === 'string' ? entry : entry.value || ''
        const label = typeof entry === 'string' ? entry : entry.label || color
        return {
          color,
          label,
          selected: color.toLowerCase() === current,
        }
      })
      this.setData({ items, swatchSize })
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = this.data.items[idx]
      if (!item) return
      this.setData({ value: item.color })
      this._syncItems()
      this.triggerEvent('change', { value: item.color, label: item.label })
    },
  },
})
