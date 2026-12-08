// custom-tab-bar/index.js — 自定义 5 Tab 悬浮毛玻璃底栏（跨页共享胶囊滑移承接）
// 防闪烁机制：选中态唯一来源是 store.tabbarSelected，由每个 tab 页 onShow 写入，本组件只读
import { storeBindingsBehavior } from 'mobx-miniprogram-bindings'
import { store } from '../store/index'
import scrollLock from '../utils/scrollLock'

// 模块级记忆上一 Tab 索引，跨 Tab 页承接共享胶囊滑移
let lastTabIndex = 0

Component({
  behaviors: [storeBindingsBehavior],
  storeBindings: {
    store,
    fields: ['tabbarSelected', 'bottomLiftHeight', 'themeClass'],
    actions: [],
  },
  data: {
    hiddenByOverlay: false,
    pillIndex: 0,
    pillAnimated: false,
    pillSquash: false,
    list: [
      { pagePath: '/pages/home/index', text: '首页', icon: 'house', activeIcon: 'house' },
      { pagePath: '/pages/demo/index', text: '组件', icon: 'layout-grid', activeIcon: 'layout-grid' },
      { pagePath: '/pages/demo/blocks/index', text: '区块', icon: 'network', activeIcon: 'network' },
      { pagePath: '/pages/demo/pages/index', text: '页面', icon: 'file-text', activeIcon: 'file-text' },
      { pagePath: '/pages/my/index', text: '我的', icon: 'user', activeIcon: 'user-round' },
    ],
  },
  observers: {
    tabbarSelected(nextIdx) {
      if (typeof nextIdx !== 'number' || !this._attached) return
      this._syncPill(nextIdx)
    },
  },
  lifetimes: {
    attached() {
      this._attached = true
      const current = typeof store.tabbarSelected === 'number' ? store.tabbarSelected : 0
      this.setData({
        hiddenByOverlay: scrollLock.locked,
        pillIndex: lastTabIndex,
        pillAnimated: false,
      })
      if (current !== lastTabIndex) {
        this._syncPill(current)
      } else {
        this.setData({ pillIndex: current })
      }
      this._unsubOverlay = scrollLock.subscribe((locked) => {
        this.setData({ hiddenByOverlay: locked })
      })
    },
    detached() {
      this._attached = false
      this._clearTimers()
      if (this._unsubOverlay) {
        this._unsubOverlay()
        this._unsubOverlay = null
      }
    },
  },
  methods: {
    _clearTimers() {
      if (this._moveTimer) {
        clearTimeout(this._moveTimer)
        this._moveTimer = null
      }
      if (this._squashTimer) {
        clearTimeout(this._squashTimer)
        this._squashTimer = null
      }
    },
    _syncPill(targetIdx) {
      this._clearTimers()
      const fromIdx = lastTabIndex
      if (fromIdx === targetIdx) {
        this.setData({ pillIndex: targetIdx, pillAnimated: false, pillSquash: false })
        return
      }
      this.setData({ pillIndex: fromIdx, pillAnimated: false, pillSquash: false })
      this._moveTimer = setTimeout(() => {
        this._moveTimer = null
        if (!this._attached) return
        lastTabIndex = targetIdx
        this.setData({ pillIndex: targetIdx, pillAnimated: true, pillSquash: true })
        this._squashTimer = setTimeout(() => {
          this._squashTimer = null
          if (this._attached) this.setData({ pillSquash: false })
        }, 200)
      }, 20)
    },
    onTabTap(e) {
      const { index, path } = e.currentTarget.dataset
      if (index === this.data.tabbarSelected) return
      lastTabIndex = typeof this.data.tabbarSelected === 'number' ? this.data.tabbarSelected : lastTabIndex
      wx.switchTab({
        url: path,
        fail: (err) => console.warn('[custom-tab-bar] switchTab fail:', path, err),
      })
    },
  },
})
