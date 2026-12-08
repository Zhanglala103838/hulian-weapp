// components/sticky-search-tabs/index.js — 吸顶搜索栏 + pill tabs
//
// 核心：正常流 + 吸顶层双份渲染切换（规避 scroll-view 内 CSS position:sticky 机型失效）。
// 关键修复：
//   1. 微信原生 <slot> 不支持 fallback 默认内容：新增 useSearchSlot 开关，默认直接渲染内置搜索栏；
//   2. 支持整页沉浸（contained=false, safeTop=true）与局部容器（contained=true, safeTop=false）两种吸顶模式。
Component({
  options: { multipleSlots: true },
  properties: {
    tabs: { type: Array, value: [] },
    activeIndex: { type: Number, value: 0 },
    placeholder: { type: String, value: '搜索' },
    showSearch: { type: Boolean, value: true },
    // 自定义搜索栏开关：为 true 时渲染 <slot name="search">，默认渲染内置搜索栏
    useSearchSlot: { type: Boolean, value: false },
    scrollHeight: { type: String, value: '100vh' },
    // 顶部是否增加状态栏内边距（全屏沉浸页 true；普通有导航栏页/局部演示 false）
    safeTop: { type: Boolean, value: true },
    // 局部容器模式：吸顶层改为 position:absolute 吸在组件顶部而非整个视口顶部
    contained: { type: Boolean, value: false },
  },
  data: {
    active: 0,
    tabFix: false,
    statusBarHeightRpx: 88,
  },
  observers: {
    activeIndex(v) {
      const n = Number(v) || 0
      if (n !== this.data.active) this.setData({ active: n })
    },
  },
  lifetimes: {
    attached() {
      let sbPx = 44
      let sw = 375
      try {
        const win = (wx.getWindowInfo && wx.getWindowInfo()) || {}
        if (win.statusBarHeight) sbPx = win.statusBarHeight
        if (win.screenWidth) sw = win.screenWidth
      } catch (e) {}
      this.setData({
        statusBarHeightRpx: Math.round((sbPx * 750) / sw),
        active: Number(this.data.activeIndex) || 0,
      })
    },
    ready() {
      this._measureSearchHeight()
    },
  },
  methods: {
    _measureSearchHeight() {
      if (!this.data.showSearch) {
        this._searchH = 0
        return
      }
      const q = this.createSelectorQuery()
      q.select('.sst-search-row').boundingClientRect()
      q.exec((res) => {
        const rect = res && res[0]
        this._searchH = rect && rect.height ? rect.height : 44
      })
    },

    onScroll() {
      const now = Date.now()
      if (this._lastT && now - this._lastT < 40) return
      this._lastT = now
      const q = this.createSelectorQuery()
      q.select('#sst-root').boundingClientRect()
      q.select('#sst-anchor').boundingClientRect()
      q.exec((res) => {
        const rootRect = res && res[0]
        const anchorRect = res && res[1]
        if (!anchorRect) return
        const topPad = this.properties.safeTop ? this.data.statusBarHeight : 0
        const baseTop = this.properties.contained && rootRect ? rootRect.top : 0
        const threshold = baseTop + topPad + (this._searchH || 0)
        const shouldStick = anchorRect.top <= threshold
        if (shouldStick !== this.data.tabFix) {
          this.setData({ tabFix: shouldStick })
        }
      })
    },

    onTabTap(e) {
      const index = Number(e.currentTarget.dataset.index)
      if (index === this.data.active) return
      const item = this.data.tabs[index]
      this.setData({ active: index })
      this.triggerEvent('tabchange', {
        index,
        id: item ? item.id : undefined,
        item,
      })
    },

    onSearchTap() {
      this.triggerEvent('searchtap')
    },
  },
})
