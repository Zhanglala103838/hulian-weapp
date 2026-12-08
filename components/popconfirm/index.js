// components/popconfirm/index.js — 轻量气泡确认框（两阶段入退场 + 箭头原点缩放）
Component({
  properties: {
    title: { type: String, value: '确认执行此操作？' },
    confirmText: { type: String, value: '确认' },
    cancelText: { type: String, value: '取消' },
    danger: { type: Boolean, value: false },
    placement: { type: String, value: 'top' },
  },

  data: {
    rendered: false,
    isOpen: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
    },
    detached() {
      this._attached = false
      this._clearTimer()
    },
  },

  methods: {
    _clearTimer() {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
    },

    _setOpen(open) {
      this._clearTimer()
      if (open) {
        this.setData({ rendered: true, isOpen: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (this._attached) this.setData({ isOpen: true })
        }, 20)
      } else if (this.data.rendered) {
        this.setData({ isOpen: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (this._attached && !this.data.isOpen) this.setData({ rendered: false })
        }, 170)
      }
    },

    onToggle() {
      this._setOpen(!this.data.isOpen)
    },

    onCancel() {
      this._setOpen(false)
      this.triggerEvent('cancel')
    },

    onConfirm() {
      this._setOpen(false)
      this.triggerEvent('confirm')
    },
  },
})
