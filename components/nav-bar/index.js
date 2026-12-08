// components/nav-bar/index.js — 全站统一自定义吸顶磨砂导航栏
// 特性：
//   - 精确测量微信胶囊（statusBarHeight / menuTop / menuHeight / headHeight），自带等高占位块（placeholder=true）
//   - showBack / showHome 独立可控（tab 页可设 showBack="{{false}}"，二级页默认展示返回键）
//   - compact / isScrolled 滚动吸顶收紧态：毛玻璃 backdrop-filter + 极细底边线 + 标题从 scale(1.06) 微缩至 scale(1)
//   - receded 弹窗景深退让态：与页面 .motion-backdrop-layer 同频缩放，避免 fixed 顶栏放进 transform 容器被劫持
//   - 点击标题平滑回顶（tapToTop=true）+ goBack fail 兜底 + prefers-reduced-motion 无障碍降级
import { storeBindingsBehavior } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'

function applySystemNavColor(dark) {
  try {
    if (wx.setNavigationBarColor) {
      wx.setNavigationBarColor({
        frontColor: dark ? '#ffffff' : '#000000',
        backgroundColor: dark ? '#0c0c0e' : '#fafaf9',
        fail: () => {},
      })
      if (wx.setBackgroundColor) {
        wx.setBackgroundColor({
          backgroundColor: dark ? '#0c0c0e' : '#fafaf9',
          backgroundColorTop: dark ? '#0c0c0e' : '#fafaf9',
          backgroundColorBottom: dark ? '#0c0c0e' : '#fafaf9',
          fail: () => {},
        })
      }
    }
  } catch (e) {}
}

Component({
  behaviors: [storeBindingsBehavior],
  storeBindings: {
    store,
    fields: ['colorMode'],
    actions: [],
  },
  options: {
    multipleSlots: true,
  },

  properties: {
    title: {
      type: String,
      value: '',
    },
    mode: {
      type: String,
      value: 'light', // 'light'（浅底深字，默认） | 'dark'（深/透明底白字）
    },
    bgColor: {
      type: String,
      value: '', // 自定义初始背景色（透明可传 'transparent'）
    },
    // 是否 fixed 定位并自动渲染等高占位（默认 true，开箱即用）
    fixed: {
      type: Boolean,
      value: true,
    },
    placeholder: {
      type: Boolean,
      value: true,
    },
    showBack: {
      type: Boolean,
      value: true,
    },
    showHome: {
      type: Boolean,
      value: false,
    },
    isScrolled: {
      type: Boolean,
      value: false,
    },
    compact: {
      type: Boolean,
      value: false,
    },
    receded: {
      type: Boolean,
      value: false,
    },
    tapToTop: {
      type: Boolean,
      value: true,
    },
    homePath: {
      type: String,
      value: '/pages/home/index',
    },
  },

  data: {
    menuTop: 48,
    menuHeight: 32,
    headHeight: 88,
    capsuleSideWidth: 96,
  },

  lifetimes: {
    attached() {
      let statusBarHeight = 20
      let menuTop = 26
      let menuHeight = 32
      let headHeight = 68
      let capsuleSideWidth = 96
      try {
        const win = wx.getWindowInfo()
        if (win && typeof win.statusBarHeight === 'number') {
          statusBarHeight = win.statusBarHeight
        }
        const menu = wx.getMenuButtonBoundingClientRect && wx.getMenuButtonBoundingClientRect()
        if (menu && menu.height > 0 && menu.top >= 0) {
          menuTop = Math.round(menu.top)
          menuHeight = Math.round(menu.height)
          headHeight = Math.ceil(menuTop + menuHeight + 10)
          if (win && win.windowWidth && menu.left) {
            capsuleSideWidth = Math.max(88, win.windowWidth - menu.left + 12)
          }
        } else {
          menuTop = statusBarHeight + 6
          headHeight = statusBarHeight + 44
        }
      } catch (e) {}
      this._metrics = { headHeight, statusBarHeight, menuTop, menuHeight }
      this.setData({ menuTop, menuHeight, headHeight, capsuleSideWidth })
      applySystemNavColor(store.colorMode === 'dark' || this.properties.mode === 'dark')
      this.triggerEvent('ready', this._metrics)
    },
    ready() {
      if (this._metrics) {
        this.triggerEvent('ready', this._metrics)
      }
    },
  },

  pageLifetimes: {
    show() {
      applySystemNavColor(store.colorMode === 'dark' || this.properties.mode === 'dark')
    },
  },

  methods: {
    goBack() {
      this.triggerEvent('back')
      const home = this.properties.homePath || '/pages/home/index'
      const fallback = () => {
        wx.switchTab({
          url: home,
          fail: () => wx.reLaunch({ url: home }),
        })
      }
      const pages = getCurrentPages()
      if (pages.length > 1) {
        wx.navigateBack({ delta: 1, fail: fallback })
      } else {
        fallback()
      }
    },

    goHome() {
      const home = this.properties.homePath || '/pages/home/index'
      wx.switchTab({
        url: home,
        fail: () => wx.reLaunch({ url: home }),
      })
    },

    onTitleTap() {
      if (!this.properties.tapToTop) return
      wx.pageScrollTo({ scrollTop: 0, duration: 400 })
      this.triggerEvent('scrolltop')
    },
  },
})
