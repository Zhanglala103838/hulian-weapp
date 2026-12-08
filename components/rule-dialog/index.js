// components/rule-dialog/index.js — 富文本规则/协议弹窗
// 特性：
//   - 原生 rich-text 渲染（零 wxParse 依赖），严格受控（关闭仅 triggerEvent('close')）
//   - 两阶段入退场（showLayer -> wx.nextTick -> isEntering；关闭 isEntering=false -> 280ms 卸载）
//   - 统一 scrollLock 锁背景滚动，detached 清理 timer 并兜底解锁
import scrollLock from '../../utils/scrollLock'

Component({
  options: {
    addGlobalClass: true,
  },

  properties: {
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        this._setVisible(!!val)
      },
    },
    title: {
      type: String,
      value: '活动规则',
    },
    content: {
      type: String,
      value: '',
    },
  },

  data: {
    showLayer: false,
    isEntering: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.show) this._setVisible(true)
    },
    detached() {
      this._attached = false
      if (this._closeTimer) {
        clearTimeout(this._closeTimer)
        this._closeTimer = null
      }
      this._unlockScroll()
    },
  },

  methods: {
    _lockScroll() {
      if (this._scrollLocked) return
      this._scrollLocked = true
      scrollLock.lock()
    },

    _unlockScroll() {
      if (!this._scrollLocked) return
      this._scrollLocked = false
      scrollLock.unlock()
    },

    _setVisible(visible) {
      if (this._closeTimer) {
        clearTimeout(this._closeTimer)
        this._closeTimer = null
      }
      if (visible) {
        this._lockScroll()
        this.setData({ showLayer: true }, () => {
          wx.nextTick(() => {
            if (!this._attached || !this.properties.show) return
            this.setData({ isEntering: true })
          })
        })
      } else if (this.data.showLayer) {
        this.setData({ isEntering: false })
        this._closeTimer = setTimeout(() => {
          this._closeTimer = null
          if (!this._attached || this.properties.show) return
          this._unlockScroll()
          this.setData({ showLayer: false })
        }, 280)
      } else {
        this._unlockScroll()
      }
    },

    onClose() {
      this.triggerEvent('close')
    },

    noop() {},
  },
})
