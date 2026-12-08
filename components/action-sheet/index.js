// components/action-sheet/index.js — Apple 式底部操作菜单（支持危险项/副文案/禁用态/两阶段动画/scrollLock）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        this._setVisible(!!val)
      },
    },
    title: { type: String, value: '' },
    description: { type: String, value: '' },
    // [{ name, subname?, danger?, disabled? }]
    actions: { type: Array, value: [] },
    cancelText: { type: String, value: '取消' },
    closeOnMask: { type: Boolean, value: true },
  },

  data: {
    rendered: false,
    visible: false,
  },

  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.show) this._setVisible(true)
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

    _setVisible(open) {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      if (open) {
        this._lockScroll()
        this.setData({ rendered: true, visible: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || !this.properties.show) return
          this.setData({ visible: true })
        }, 24)
      } else if (this.data.rendered) {
        this.setData({ visible: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || this.properties.show) return
          this._unlockScroll()
          this.setData({ rendered: false })
        }, 300)
      } else {
        this._unlockScroll()
      }
    },

    onMaskTap() {
      if (!this.properties.closeOnMask) return
      this.triggerEvent('close')
    },

    onCancel() {
      this.triggerEvent('close')
    },

    onSelect(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.properties.actions || [])[idx]
      if (!item || item.disabled) return
      this.triggerEvent('select', { index: idx, item })
    },

    noop() {},
  },
})
