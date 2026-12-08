// components/rating/index.js — 星级评分（支持自定义满分、只读与评价文案）
const SIZE_MAP = {
  sm: 32,
  md: 44,
  lg: 56,
}

Component({
  properties: {
    value: { type: Number, value: 0 },
    max: { type: Number, value: 5 },
    readonly: { type: Boolean, value: false },
    size: {
      type: String,
      optionalTypes: [Number],
      value: 'md',
    },
    showText: { type: Boolean, value: false },
    labels: {
      type: Array,
      value: ['很差', '较差', '一般', '满意', '非常满意'],
    },
  },

  data: {
    stars: [],
    starSize: 44,
    activeLabel: '',
  },

  observers: {
    'value, max, size, labels'() {
      this._syncView()
    },
  },

  lifetimes: {
    attached() {
      this._syncView()
    },
  },

  methods: {
    _syncView() {
      const max = Math.max(1, Number(this.properties.max) || 5)
      const val = Math.max(0, Math.min(max, Number(this.properties.value) || 0))
      const rawSize = this.properties.size
      const starSize = typeof rawSize === 'number' ? rawSize : SIZE_MAP[rawSize] || Number(rawSize) || 44
      const labels = Array.isArray(this.properties.labels) ? this.properties.labels : []
      const stars = []
      for (let i = 1; i <= max; i += 1) {
        stars.push({ index: i, active: i <= val })
      }
      const activeLabel = val > 0 ? labels[val - 1] || `${val} 分` : ''
      this.setData({ stars, starSize, activeLabel })
    },

    onSelect(e) {
      if (this.properties.readonly) return
      const next = Number(e.currentTarget.dataset.score) || 0
      this.setData({ value: next })
      this._syncView()
      this.triggerEvent('change', { value: next })
    },
  },
})
