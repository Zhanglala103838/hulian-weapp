// components/alert-dialog/index.js — 居中确认对话框（支持危险操作态、遮罩点击与两阶段动效）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
      observer(val) {
        this._toggle(!!val)
      },
    },
    title: { type: String, value: '' },
    content: { type: String, value: '' },
    confirmText: { type: String, value: '确认' },
    cancelText: { type: String, value: '取消' },
    showCancel: { type: Boolean, value: true },
    danger: { type: Boolean, value: false },
    maskClosable: { type: Boolean, value: true },
  },

  data: {
    rendered: false,
    shown: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.visible) this._toggle(true)
    },
    detached() {
      this._attached = false
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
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

    _toggle(open) {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      if (open) {
        this._lockScroll()
        this.setData({ rendered: true, shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || !this.properties.visible) return
          this.setData({ shown: true })
        }, 20)
      } else if (this.data.rendered) {
        this.setData({ shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || this.properties.visible) return
          this._unlockScroll()
          this.setData({ rendered: false })
        }, 240)
      } else {
        this._unlockScroll()
      }
    },

    onMaskTap() {
      if (!this.properties.maskClosable) return
      this.triggerEvent('cancel')
      this.triggerEvent('close')
    },

    onCancel() {
      this.triggerEvent('cancel')
      this.triggerEvent('close')
    },

    onConfirm() {
      this.triggerEvent('confirm')
    },

    noop() {},
  },
})
