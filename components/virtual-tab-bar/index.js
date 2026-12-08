// components/virtual-tab-bar/index.js — 页内虚拟底部 tabbar
//   - show 显隐平滑过渡 + pointer-events: none 防弹窗穿透
//   - item.badge / item.dot 未读红点支持
//   - sharedPillKey 跨页共享胶囊连续滑移（模块级记录上页位置，新页先落旧位 24ms 后滑向当前 tab）

const _lastPillStateMap = Object.create(null)

Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    // tab 列表：[{ text, icon, activeIcon, path, badge?, dot? }]
    list: {
      type: Array,
      value: [],
      observer() {
        if (this._attached && this.properties.sharedPillKey) this._positionPill()
      },
    },
    current: {
      type: Number,
      value: 0,
      observer() {
        if (this._attached && this.properties.sharedPillKey) this._positionPill()
      },
    },
    // 是否显示底栏（false 时隐藏并禁用点击，防止弹窗打开期间误触穿透）
    show: {
      type: Boolean,
      value: true,
    },
    // 可选：启用跨页共享胶囊连续滑移的分组 key（如 'cs' / 'workspace'）
    sharedPillKey: {
      type: String,
      value: '',
    },
    showLogo: {
      type: Boolean,
      value: false,
    },
    logo: {
      type: String,
      value: '',
    },
    activeColor: {
      type: String,
      value: '',
    },
    inactiveColor: {
      type: String,
      value: '',
    },
  },

  data: {
    safeBottomRpx: 0,
    pillReady: false,
    pillAnimate: false,
    pillX: 0,
    pillWidth: 0,
  },

  lifetimes: {
    attached() {
      this._attached = true
      let safeBottomRpx = 0
      try {
        const info = wx.getWindowInfo()
        if (info && info.safeArea && info.screenHeight && info.windowWidth) {
          const insetPx = Math.max(info.screenHeight - info.safeArea.bottom, 0)
          safeBottomRpx = Math.round((insetPx / info.windowWidth) * 750)
        }
      } catch (e) {
        safeBottomRpx = 0
      }
      this.setData({ safeBottomRpx })
    },
    ready() {
      if (this.properties.sharedPillKey) this._positionPill()
    },
    detached() {
      this._attached = false
      if (this._moveTimer) {
        clearTimeout(this._moveTimer)
        this._moveTimer = null
      }
    },
  },

  methods: {
    _positionPill() {
      const key = this.properties.sharedPillKey
      const list = this.properties.list || []
      const activeIdx = this.properties.current
      if (!key || !this._attached || !list.length || activeIdx < 0 || activeIdx >= list.length) return

      const query = this.createSelectorQuery()
      query.select('.vtb-inner').boundingClientRect()
      query.selectAll('.vtb-item').boundingClientRect()
      query.exec((res) => {
        if (!this._attached || !res || !res[0] || !res[1] || !res[1][activeIdx]) return
        const inner = res[0]
        const items = res[1]
        const target = items[activeIdx]
        const inset = 6
        const targetW = Math.max(0, Number((target.width - inset * 2).toFixed(2)))
        const targetX = Number((target.left - inner.left + inset).toFixed(2))

        const prevState = _lastPillStateMap[key]
        const canSlide = prevState && prevState.count === list.length && prevState.index >= 0 && prevState.index !== activeIdx && items[prevState.index]

        _lastPillStateMap[key] = { index: activeIdx, count: list.length }

        if (canSlide) {
          const prev = items[prevState.index]
          const prevX = Number((prev.left - inner.left + inset).toFixed(2))
          const prevW = Math.max(0, Number((prev.width - inset * 2).toFixed(2)))
          this.setData({ pillReady: true, pillAnimate: false, pillX: prevX, pillWidth: prevW }, () => {
            if (this._moveTimer) clearTimeout(this._moveTimer)
            this._moveTimer = setTimeout(() => {
              this._moveTimer = null
              if (!this._attached) return
              this.setData({ pillAnimate: true, pillX: targetX, pillWidth: targetW })
            }, 24)
          })
        } else {
          this.setData({ pillReady: true, pillAnimate: false, pillX: targetX, pillWidth: targetW })
        }
      })
    },

    onTabClick(e) {
      const index = Number(e.currentTarget.dataset.index)
      const list = this.properties.list || []
      const item = list[index]
      if (!item) return
      const key = this.properties.sharedPillKey
      if (key) {
        _lastPillStateMap[key] = { index: this.properties.current, count: list.length }
      }
      this.triggerEvent('change', { index, path: item.path || '', item })
    },

    onLogoTap() {
      this.triggerEvent('logotap')
    },
  },
})
