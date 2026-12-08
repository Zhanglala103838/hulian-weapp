// components/tabs/index.js — 通用标签页（line / pill / card，共享滑移指示器）
Component({
  properties: {
    // 选项数组：[{ key, label, badge, disabled }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._syncActive()
      },
    },
    activeKey: {
      type: String,
      value: '',
      observer() {
        this._syncActive()
      },
    },
    // 'line' | 'pill' | 'card'
    variant: {
      type: String,
      value: 'line',
      observer() {
        this._scheduleMeasure()
      },
    },
    // 是否支持横向滚动
    scrollable: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    currentKey: '',
    scrollIntoId: '',
    sliderX: 0,
    sliderW: 0,
    sliderScaleX: 0,
    sliderReady: false,
    sliderAnimate: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._hasMeasured = false
      this._lastIdx = -1
      this._syncActive()
    },
    ready() {
      this._measure()
    },
    detached() {
      this._attached = false
      if (this._measureTimer) {
        clearTimeout(this._measureTimer)
        this._measureTimer = null
      }
    },
  },

  methods: {
    _syncActive() {
      const items = this.properties.items || []
      let currentKey = this.properties.activeKey
      if (!currentKey && items.length > 0) {
        const firstEnabled = items.find((i) => !i.disabled) || items[0]
        currentKey = firstEnabled ? String(firstEnabled.key) : ''
      }
      const idx = items.findIndex((i) => String(i.key) === String(currentKey))
      this.setData({
        currentKey: String(currentKey || ''),
        scrollIntoId: idx >= 0 ? `x-tab-${idx}` : '',
      })
      this._scheduleMeasure()
    },

    _scheduleMeasure() {
      if (!this._attached) return
      if (this._measureTimer) clearTimeout(this._measureTimer)
      this._measureTimer = setTimeout(() => {
        this._measureTimer = null
        this._measure()
      }, 24)
    },

    _measure() {
      const items = this.properties.items || []
      if (!items.length || !this._attached) return
      const idx = Math.max(0, items.findIndex((i) => String(i.key) === String(this.data.currentKey)))
      const query = this.createSelectorQuery()
      query.select('.x-tabs-list').boundingClientRect()
      query.selectAll('.x-tabs-item').boundingClientRect()
      query.exec((res) => {
        if (!this._attached || !res || !res[0] || !res[1] || !res[1][idx]) return
        const listRect = res[0]
        const itemRect = res[1][idx]
        const isLine = this.properties.variant === 'line'
        const inset = isLine ? Math.min(12, Math.round(itemRect.width * 0.16)) : 0
        const sliderX = Math.max(0, Math.round(itemRect.left - listRect.left + inset))
        const sliderW = Math.max(8, Math.round(itemRect.width - inset * 2))
        const sliderScaleX = Number((sliderW / 100).toFixed(4))
        const animate = this._hasMeasured
        this._hasMeasured = true
        this._lastIdx = idx
        this.setData({
          sliderX,
          sliderW,
          sliderScaleX,
          sliderReady: true,
          sliderAnimate: animate,
        })
      })
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      const item = items[idx]
      if (!item || item.disabled) return
      const key = String(item.key)
      if (key === this.data.currentKey) return
      const prevIdx = this._lastIdx >= 0 ? this._lastIdx : 0
      const direction = idx > prevIdx ? 'right' : 'left'
      this.setData({
        currentKey: key,
        scrollIntoId: `x-tab-${idx}`,
      })
      this._scheduleMeasure()
      this.triggerEvent('change', {
        key,
        item,
        index: idx,
        direction,
      })
    },
  },
})
