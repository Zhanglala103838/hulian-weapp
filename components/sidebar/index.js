// components/sidebar/index.js — 侧边竖向导航栏（共享竖条滑移指示器）
Component({
  properties: {
    // [{ key, label, badge?, dot?, disabled? }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._sync()
      },
    },
    activeKey: {
      type: String,
      value: '',
      observer() {
        this._sync()
      },
    },
    width: { type: String, value: '184rpx' },
  },
  data: {
    currentKey: '',
    barY: 0,
    barReady: false,
    barAnimated: false,
  },
  lifetimes: {
    attached() {
      this._attached = true
      this._hasMeasured = false
      this._sync()
    },
    ready() {
      this._measure()
    },
    detached() {
      this._attached = false
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
    },
  },
  methods: {
    _sync() {
      const items = this.properties.items || []
      let key = this.properties.activeKey
      if (!key && items.length) {
        const first = items.find((i) => !i.disabled) || items[0]
        key = first ? String(first.key) : ''
      }
      this.setData({ currentKey: String(key || '') })
      this._scheduleMeasure()
    },
    _scheduleMeasure() {
      if (!this._attached) return
      if (this._timer) clearTimeout(this._timer)
      this._timer = setTimeout(() => {
        this._timer = null
        this._measure()
      }, 24)
    },
    _measure() {
      const items = this.properties.items || []
      if (!items.length || !this._attached) return
      const idx = Math.max(0, items.findIndex((i) => String(i.key) === String(this.data.currentKey)))
      const q = this.createSelectorQuery()
      q.select('.x-sb').boundingClientRect()
      q.selectAll('.x-sb__item').boundingClientRect()
      q.exec((res) => {
        if (!this._attached || !res || !res[0] || !res[1] || !res[1][idx]) return
        const rootRect = res[0]
        const itemRect = res[1][idx]
        const barY = Math.round(itemRect.top - rootRect.top + (itemRect.height - 20) / 2)
        const animate = this._hasMeasured
        this._hasMeasured = true
        this.setData({ barY, barReady: true, barAnimated: animate })
      })
    },
    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.items || [])[idx]
      if (!item || item.disabled) return
      const key = String(item.key)
      if (key === this.data.currentKey) return
      this.setData({ currentKey: key })
      this._scheduleMeasure()
      this.triggerEvent('change', { key, item, index: idx })
    },
  },
})
