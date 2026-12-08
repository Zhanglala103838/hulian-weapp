// components/segmented-tabs/index.js — 分段胶囊 Tab
// 特性：
//   - createSelectorQuery 实测滑块位置与宽度
//   - 仅用 CSS transition 驱动 transform/width，避免同元素叠加 @keyframes transform 导致瞬移抖动
//   - 首测禁用动画防滑块乱飞；change 事件回传 { key, index, direction: 'left'|'right' }
Component({
  properties: {
    // 选项数组：[{ key, label, badge? }]
    tabs: {
      type: Array,
      value: [],
      observer() {
        this._scheduleMeasure()
      },
    },
    active: {
      type: String,
      value: '',
      observer() {
        this._scheduleMeasure()
      },
    },
    // 'light' | 'dark'
    theme: {
      type: String,
      value: 'light',
    },
  },

  data: {
    pillX: 0,
    pillW: 0,
    pillReady: false,
    pillAnimate: false,
    pillSquash: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._hasMeasured = false
      this._lastIndex = -1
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
      if (this._squashTimer) {
        clearTimeout(this._squashTimer)
        this._squashTimer = null
      }
    },
  },

  methods: {
    _scheduleMeasure() {
      if (!this._attached) return
      if (this._measureTimer) clearTimeout(this._measureTimer)
      this._measureTimer = setTimeout(() => {
        this._measureTimer = null
        this._measure()
      }, 24)
    },

    _getActiveIndex() {
      const tabs = this.properties.tabs || []
      const active = this.properties.active
      const idx = tabs.findIndex((t) => String(t.key) === String(active))
      return idx >= 0 ? idx : 0
    },

    _measure() {
      const tabs = this.properties.tabs || []
      if (!tabs.length || !this._attached) return
      const idx = this._getActiveIndex()
      const query = this.createSelectorQuery()
      query.select('.st-track').boundingClientRect()
      query.selectAll('.st-item').boundingClientRect()
      query.exec((res) => {
        if (!this._attached || !res || !res[0] || !res[1] || !res[1][idx]) return
        const trackRect = res[0]
        const itemRect = res[1][idx]
        const pillX = Math.max(0, Math.round(itemRect.left - trackRect.left))
        const pillW = Math.round(itemRect.width)
        const animate = this._hasMeasured && this._lastIndex !== idx
        this._hasMeasured = true
        this._lastIndex = idx
        this.setData({ pillX, pillW, pillReady: true, pillAnimate: animate, pillSquash: animate })
        if (animate) {
          if (this._squashTimer) clearTimeout(this._squashTimer)
          this._squashTimer = setTimeout(() => {
            this._squashTimer = null
            if (this._attached) this.setData({ pillSquash: false })
          }, 190)
        }
      })
    },

    onTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const tabs = this.properties.tabs || []
      const item = tabs[idx]
      if (!item || String(item.key) === String(this.properties.active)) return
      const prevIdx = this._lastIndex >= 0 ? this._lastIndex : this._getActiveIndex()
      const direction = idx > prevIdx ? 'right' : 'left'
      this.triggerEvent('change', { key: item.key, index: idx, direction })
    },
  },
})
