// components/swipe-action/index.js — 列表项左/右滑操作（源自 Hulian UI SwipeAction，小程序触摸手势优先）
const BTN_WIDTH_RPX = 148

Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    // [{ key, label, tone: 'neutral'|'primary'|'warning'|'danger' }]
    left: { type: Array, value: [] },
    right: { type: Array, value: [] },
    disabled: { type: Boolean, value: false },
    autoClose: { type: Boolean, value: true },
  },
  data: {
    offsetX: 0,
    moving: false,
  },
  methods: {
    _getLimits() {
      const leftMax = (this.data.left || []).length * BTN_WIDTH_RPX
      const rightMax = (this.data.right || []).length * BTN_WIDTH_RPX
      return { leftMax, rightMax }
    },
    onTouchStart(e) {
      if (this.data.disabled || !e.touches || !e.touches.length) return
      this._startX = e.touches[0].clientX
      this._startY = e.touches[0].clientY
      this._baseOffset = this.data.offsetX
      this._locked = false
      this._isHoriz = false
      this.setData({ moving: true })
    },
    onTouchMove(e) {
      if (this.data.disabled || !e.touches || !e.touches.length) return
      const dxPx = e.touches[0].clientX - this._startX
      const dyPx = e.touches[0].clientY - this._startY
      if (!this._locked) {
        if (Math.abs(dxPx) < 6 && Math.abs(dyPx) < 6) return
        this._locked = true
        this._isHoriz = Math.abs(dxPx) > Math.abs(dyPx)
      }
      if (!this._isHoriz) return
      const dxRpx = dxPx * 2
      const { leftMax, rightMax } = this._getLimits()
      let next = this._baseOffset + dxRpx
      if (next > leftMax) next = leftMax
      if (next < -rightMax) next = -rightMax
      this.setData({ offsetX: next })
    },
    onTouchEnd() {
      if (this.data.disabled) return
      const { leftMax, rightMax } = this._getLimits()
      const cur = this.data.offsetX
      let target = 0
      if (cur > 0 && leftMax > 0) {
        target = cur > leftMax * 0.4 ? leftMax : 0
      } else if (cur < 0 && rightMax > 0) {
        target = Math.abs(cur) > rightMax * 0.4 ? -rightMax : 0
      }
      this.setData({ offsetX: target, moving: false })
    },
    onActionTap(e) {
      const { side, index } = e.currentTarget.dataset
      const list = side === 'left' ? this.data.left : this.data.right
      const item = (list || [])[index]
      if (this.data.autoClose) {
        this.setData({ offsetX: 0, moving: false })
      }
      if (item) {
        this.triggerEvent('action', { key: item.key, side, item, index })
      }
    },
    close() {
      this.setData({ offsetX: 0, moving: false })
    },
  },
})
