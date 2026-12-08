// components/conversation/index.js — AI 消息流容器（scroll-view 封装，支持自动滚底与回到底部按钮）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    height: { type: String, value: '640rpx' },
    autoScroll: { type: Boolean, value: true },
    showBackBottom: { type: Boolean, value: true },
    scrollTrigger: { type: Number, value: 0 },
  },

  data: {
    scrollIntoView: '',
    atBottom: true,
    showBackBtn: false,
  },

  observers: {
    scrollTrigger(val) {
      if (val && this.data.autoScroll && this.data.atBottom) {
        this.scrollToBottom()
      }
    },
  },

  lifetimes: {
    attached() {
      this._maxScrollTop = 0
      this._scrollTimer = null
    },
    detached() {
      if (this._scrollTimer) {
        clearTimeout(this._scrollTimer)
        this._scrollTimer = null
      }
    },
  },

  methods: {
    scrollToBottom() {
      if (this._scrollTimer) {
        clearTimeout(this._scrollTimer)
      }
      this.setData({ scrollIntoView: '' })
      this._scrollTimer = setTimeout(() => {
        this._scrollTimer = null
        this.setData({
          scrollIntoView: 'x-conv-bottom',
          atBottom: true,
          showBackBtn: false,
        })
      }, 30)
    },

    onScroll(e) {
      const detail = e.detail || {}
      const scrollTop = detail.scrollTop || 0
      const scrollHeight = detail.scrollHeight || 0
      if (scrollTop > this._maxScrollTop) {
        this._maxScrollTop = scrollTop
      }
      const nearBottom = scrollHeight > 0
        ? (scrollHeight - scrollTop <= 600 && scrollTop >= this._maxScrollTop - 60)
        : scrollTop >= this._maxScrollTop - 60
      const shouldShow = this.data.showBackBottom && !nearBottom && this._maxScrollTop > 80
      if (this.data.atBottom !== nearBottom || this.data.showBackBtn !== shouldShow) {
        this.setData({
          atBottom: nearBottom,
          showBackBtn: shouldShow,
        })
      }
      this.triggerEvent('scroll', detail)
    },

    onScrollToLower(e) {
      this.setData({ atBottom: true, showBackBtn: false })
      this.triggerEvent('reachbottom', e.detail || {})
    },

    onBackBottomTap() {
      this.scrollToBottom()
      this.triggerEvent('backbottom')
    },
  },
})
