// components/page-container/index.js — 页面级滚动容器（自带 IntersectionObserver 吸顶哨兵、导航高度预留与滚动锁开关）
const { readNavMetrics } = require('../../utils/navMetrics')

Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    // 是否自动预留顶部自定义导航栏高度
    reserveNav: {
      type: Boolean,
      value: false,
    },
    bgMode: {
      type: String,
      value: 'color', // 'image' | 'color'
    },
    bgImg: {
      type: String,
      value: '',
    },
    colorStyle: {
      type: String,
      value: '',
    },
    // 是否允许内部 scroll-view 滚动（弹层打开时可动态置 false 锁定背景滚动）
    scrollEnabled: {
      type: Boolean,
      value: true,
    },
    refresherEnabled: {
      type: Boolean,
      value: false,
    },
    refresherTriggered: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    isScrolled: false,
    navigationInset: 64,
  },

  lifetimes: {
    attached() {
      this.setData({ navigationInset: readNavMetrics().navigationInset })
      let nativeMode = false
      try {
        if (typeof wx !== 'undefined' && typeof wx.getAppBaseInfo === 'function') {
          const sdk = ((wx.getAppBaseInfo() && wx.getAppBaseInfo().SDKVersion) || '0').split('.').map(Number)
          nativeMode = sdk[0] > 3 || (sdk[0] === 3 && (sdk[1] > 5 || (sdk[1] === 5 && sdk[2] >= 7)))
        }
      } catch (e) {}

      this._observer = this.createIntersectionObserver({
        observeAll: false,
        nativeMode,
      })
      this._observer.relativeTo('.page-scroll-container').observe('.scroll-sentinel', (res) => {
        const isScrolled = res.intersectionRatio === 0
        if (isScrolled !== this.data.isScrolled) {
          this.setData({ isScrolled })
          this.triggerEvent('scrollStateChange', { isScrolled })
        }
      })
    },
    detached() {
      if (this._observer) {
        this._observer.disconnect()
      }
    },
  },

  methods: {
    onRefresherRefresh() {
      this.triggerEvent('refresherrefresh')
    },
    onScrollToLower() {
      this.triggerEvent('scrolltolower')
    },
    getScrollPosition(callback) {
      this.createSelectorQuery()
        .select('.page-scroll-container')
        .scrollOffset()
        .exec((res) => {
          if (res && res[0] && typeof callback === 'function') callback(res[0].scrollTop)
        })
    },
    scrollTo(top, animated = true) {
      this.createSelectorQuery()
        .select('.page-scroll-container')
        .node()
        .exec((res) => {
          if (res && res[0] && res[0].node) {
            res[0].node.scrollTo({ top, animated })
          }
        })
    },
  },
})
