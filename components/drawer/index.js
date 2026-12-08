// components/drawer/index.js — 四向抽屉（bottom / right / left / top + 两阶段滑入 + 安全区）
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
    placement: {
      type: String,
      value: 'bottom',
      observer() {
        this._syncSizeStyle()
      },
    },
    title: { type: String, value: '' },
    size: {
      type: String,
      value: '',
      observer() {
        this._syncSizeStyle()
      },
    },
    closable: { type: Boolean, value: true },
    maskClosable: { type: Boolean, value: true },
    safeArea: { type: Boolean, value: true },
  },

  data: {
    rendered: false,
    shown: false,
    panelStyle: '',
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._syncSizeStyle()
      if (this.properties.visible) this._toggle(true)
    },
    detached() {
      this._attached = false
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      if (this._recedeTimer) {
        clearTimeout(this._recedeTimer)
        this._recedeTimer = null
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
    _syncSizeStyle() {
      const { placement, size } = this.properties
      if (!size) {
        this.setData({ panelStyle: '' })
        return
      }
      const isHorizontal = placement === 'left' || placement === 'right'
      this.setData({
        panelStyle: isHorizontal ? `width: ${size};` : `height: ${size};`,
      })
    },

    _emitRecede(active) {
      if (this._recedeTimer) clearTimeout(this._recedeTimer)
      this._recedeTimer = setTimeout(() => {
        this._recedeTimer = null
        if (this._attached) this.triggerEvent('recede', { active })
      }, 0)
    },

    _toggle(open) {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
      if (open) {
        this._lockScroll()
        this._emitRecede(true)
        this.setData({ rendered: true, shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || !this.properties.visible) return
          this.setData({ shown: true })
        }, 20)
      } else if (this.data.rendered) {
        this._emitRecede(false)
        this.setData({ shown: false })
        this._timer = setTimeout(() => {
          this._timer = null
          if (!this._attached || this.properties.visible) return
          this._unlockScroll()
          this.setData({ rendered: false })
          this.triggerEvent('closed')
        }, 340)
      } else {
        this._unlockScroll()
      }
    },

    onMaskTap() {
      if (!this.properties.maskClosable) return
      this.triggerEvent('close')
    },

    onClose() {
      this.triggerEvent('close')
    },

    noop() {},
  },
})
