// components/avatar-group/index.js — 堆叠头像组（最大显示数与 +N 溢出角标）
Component({
  properties: {
    items: {
      type: Array,
      value: [],
      observer() {
        this._rebuild()
      },
    },
    max: {
      type: Number,
      value: 4,
      observer() {
        this._rebuild()
      },
    },
    size: {
      type: String,
      value: 'md', // xs | sm | md | lg | xl
    },
  },

  data: {
    visibleItems: [],
    overflowCount: 0,
  },

  lifetimes: {
    attached() {
      this._rebuild()
    },
  },

  methods: {
    _rebuild() {
      const list = Array.isArray(this.properties.items) ? this.properties.items : []
      const limit = Math.max(1, Number(this.properties.max) || 4)
      const sliced = list.slice(0, limit).map((item, idx) => {
        const text = String((item && item.text) || '').trim()
        return {
          src: (item && item.src) || '',
          initial: text ? text.slice(0, 1).toUpperCase() : '?',
          toneIdx: idx % 5,
          imgError: false,
        }
      })
      const overflowCount = Math.max(0, list.length - limit)
      this.setData({ visibleItems: sliced, overflowCount })
    },
    onImageError(e) {
      const idx = e.currentTarget.dataset.index
      if (idx === undefined) return
      this.setData({ [`visibleItems[${idx}].imgError`]: true })
    },
    onTapGroup() {
      this.triggerEvent('tap')
    },
  },
})
