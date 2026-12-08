// components/popover/index.js — 点击触发气泡浮层（两阶段入退场 + 箭头原点缩放 + 条目交错）
Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
      observer(val) {
        this._setOpen(!!val)
      },
    },
    content: { type: String, value: '' },
    placement: { type: String, value: 'top' },
    // [{ key?, label, icon?, danger? }]
    items: { type: Array, value: [] },
  },

  data: {
    rendered: false,
    isOpen: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.visible) {
        this._setOpen(true)
      }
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
      const next = !this.data.isOpen
      this._setOpen(next)
      this.triggerEvent('change', { visible: next })
    },

    onBackdropTap() {
      if (!this.data.isOpen) return
      this._setOpen(false)
      this.triggerEvent('change', { visible: false })
      this.triggerEvent('close')
    },

    onSelectItem(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.items || [])[idx]
      if (!item) return
      this._setOpen(false)
      this.triggerEvent('select', { index: idx, item })
      this.triggerEvent('change', { visible: false })
    },
  },
})
