// components/overlay/index.js — 独立通用遮罩层（两阶段淡入淡出 + 轻模糊 + scrollLock）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        this._toggle(!!val)
      },
    },
    zIndex: { type: Number, value: 980 },
    blur: { type: Boolean, value: true },
    lockScroll: { type: Boolean, value: true },
    closeOnClick: { type: Boolean, value: true },
  },
  data: {
    rendered: false,
    visible: false,
  },
  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.show) this._toggle(true)
    },
    detached() {
      this._attached = false
      this._clearTimer()
      this._unlockScroll()
    },
  },
  methods: {
    _clearTimer() {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
    },
    _lockScroll() {
      if (!this.properties.lockScroll || this._locked) return
      this._locked = true
      scrollLock.lock()
    },
    _unlockScroll() {
      if (!this._locked) return
      this._locked = false
      scrollLock.unlock()
    },
    _toggle(open) {
      this._clearTimer()
      if (open) {
        this._lockScroll()
        this.setData({ rendered: true, visible: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (this._attached && this.properties.show) this.setData({ visible: true })
        }, 20)
      } else if (this.data.rendered) {
        this.setData({ visible: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (this._attached && !this.properties.show) {
            this._unlockScroll()
            this.setData({ rendered: false })
            this.triggerEvent('closed')
          }
        }, 240)
      } else {
        this._unlockScroll()
      }
    },
    onMaskTap() {
      this.triggerEvent('click')
      if (this.properties.closeOnClick) {
        this.triggerEvent('close')
      }
    },
    noop() {},
  },
})
