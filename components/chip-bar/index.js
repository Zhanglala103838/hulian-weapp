// components/chip-bar/index.js — 横向可滚动筛选胶囊栏
// 特性：
//   - 选中项自动计算 ideal scrollLeft 平滑居中
//   - 实测滑块位置 + 纯 transition 丝滑过渡
//   - 支持 light / dark 双主题与等宽 block 模式
Component({
  properties: {
    // 筛选项：[{ key, label }]
    items: {
      type: Array,
      value: [],
    },
    active: {
      type: String,
      value: '',
    },
    // 'light' | 'dark'
    theme: {
      type: String,
      value: 'light',
    },
    // true = 等分铺满容器，false = 横向可滚动并自动居中
    block: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    indicatorReady: false,
    animate: false,
    pillX: 0,
    pillWidth: 0,
    scrollLeft: 0,
  },

  observers: {
    'active, items': function () {
      if (this._attached) {
        this._scheduleUpdate(this._hasMeasured)
      }
    },
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._hasMeasured = false
      this._lastKey = ''
    },
    ready() {
      this._updateIndicator(false)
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
    _scheduleUpdate(withAnim) {
      if (this._measureTimer) clearTimeout(this._measureTimer)
      this._measureTimer = setTimeout(() => {
        this._measureTimer = null
        this._updateIndicator(withAnim)
      }, 24)
    },

    _updateIndicator(withAnim) {
      const items = this.properties.items || []
      if (!items.length || !this._attached) return
      const idx = items.findIndex((i) => String(i.key) === String(this.properties.active))
      if (idx < 0) {
        this.setData({ indicatorReady: false })
        this._lastKey = ''
        return
      }

      const query = this.createSelectorQuery()
      query.select('.cb-scroll').boundingClientRect()
      query.select('.cb-track').boundingClientRect()
      query.selectAll('.cb-btn').boundingClientRect()
      query.exec((res) => {
        if (!this._attached || !res) return
        const scrollRect = res[0]
        const trackRect = res[1]
        const btns = res[2]
        if (!trackRect || !btns || !btns[idx] || !btns[idx].width) return

        const target = btns[idx]
        const x = Number((target.left - trackRect.left).toFixed(2))
        const w = Number(target.width.toFixed(2))
        const changed = this._hasMeasured && this._lastKey !== String(this.properties.active)

        this._hasMeasured = true
        this._lastKey = String(this.properties.active)

        let nextScrollLeft = this.data.scrollLeft
        if (!this.properties.block && scrollRect && scrollRect.width > 0) {
          const ideal = x - (scrollRect.width - w) / 2
          nextScrollLeft = Math.max(0, Math.round(ideal))
        }

        this.setData({
          indicatorReady: true,
          animate: !!(withAnim && changed),
          pillX: x,
          pillWidth: w,
          scrollLeft: nextScrollLeft,
        })
      })
    },

    onTapChip(e) {
      const ds = e.currentTarget.dataset || {}
      if (ds.key === undefined || ds.key === null) return
      this.triggerEvent('change', {
        key: String(ds.key),
        index: Number(ds.index),
      })
    },
  },
})
