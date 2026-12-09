// utils/sheetDrag.js — 半屏抽屉/底部面板下拉关闭手势状态机（纯 JS 零 wx 依赖，60fps 节流 + 死区 + 上拉橡皮筋阻尼 + 速度继承）
const DRAG_DEADZONE = 4
const DRAG_CLOSE_DISTANCE = 80
const DRAG_CLOSE_VELOCITY = 0.45
const DRAG_UPWARD_DAMPING = 0.18
const FRAME_INTERVAL = 16

function createSheetDrag({
  canDrag = null,
  onDismiss = null,
  closeDistance = DRAG_CLOSE_DISTANCE,
  closeVelocity = DRAG_CLOSE_VELOCITY,
  upwardDamping = DRAG_UPWARD_DAMPING,
} = {}) {
  return {
    data: {
      dragging: false,
      dragStyle: '',
    },
    methods: {
      resetSheetDrag() {
        this._drag = null
        this._sheetScrollTop = 0
      },
      onSheetScroll(e) {
        this._sheetScrollTop = (e && e.detail && Number(e.detail.scrollTop)) || 0
      },
      onSheetTouchStart(e) {
        const touch = e && e.touches && e.touches[0]
        if (!touch) return
        if (typeof canDrag === 'function' && !canDrag.call(this, touch)) return
        this._drag = {
          startX: touch.clientX,
          startY: touch.clientY,
          startTime: Date.now(),
          lastFrame: 0,
          dy: 0,
          active: false,
        }
      },
      onSheetTouchMove(e) {
        const drag = this._drag
        if (!drag) return
        const touch = e && e.touches && e.touches[0]
        if (!touch) return
        const dx = touch.clientX - drag.startX
        const dy = touch.clientY - drag.startY
        if (!drag.active) {
          if (dy <= DRAG_DEADZONE || Math.abs(dy) <= Math.abs(dx) * 1.2) return
          drag.active = true
        }
        const offsetY = dy < 0 ? dy * upwardDamping : dy
        drag.dy = offsetY
        const now = Date.now()
        if (now - drag.lastFrame < FRAME_INTERVAL) return
        drag.lastFrame = now
        this.setData({
          dragging: true,
          dragStyle: `transform: translate3d(0, ${offsetY.toFixed(1)}px, 0);`,
        })
      },
      onSheetTouchEnd() {
        const drag = this._drag
        this._drag = null
        if (!drag || !drag.active) return
        const elapsed = Math.max(1, Date.now() - drag.startTime)
        const velocity = drag.dy / elapsed
        const shouldClose = drag.dy >= closeDistance || (drag.dy >= 24 && velocity >= closeVelocity)
        this.setData({ dragging: false, dragStyle: '' })
        if (shouldClose && typeof onDismiss === 'function') onDismiss.call(this)
      },
      onSheetTouchCancel() {
        const drag = this._drag
        this._drag = null
        if (!drag || !drag.active) return
        this.setData({ dragging: false, dragStyle: '' })
      },
    },
  }
}

module.exports = {
  createSheetDrag,
  DRAG_DEADZONE,
  DRAG_CLOSE_DISTANCE,
  DRAG_CLOSE_VELOCITY,
  DRAG_UPWARD_DAMPING,
}
