// components/draggable-sheet/index.js — 可拖拽半屏抽屉（原生触摸 16ms 节流 + 非对称节奏 + 异步 recede）
// 规避基础库 3.x wx:if 节点挂 WXS 导致的 Symbol(Symbol.iterator) 渲染层报错
import scrollLock from '../../utils/scrollLock'

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        if (val) this._open()
        else this._close()
      },
    },
    title: {
      type: String,
      value: '',
    },
    showHandle: {
      type: Boolean,
      value: true,
    },
    showClose: {
      type: Boolean,
      value: true,
    },
    closeOnMask: {
      type: Boolean,
      value: true,
    },
    lockScroll: {
      type: Boolean,
      value: true,
    },
    // 来源卡片坐标 { left, top, width, height }，用于来源方向展开/收拢
    sourceRect: {
      type: Object,
      value: null,
    },
  },

  data: {
    rendered: false,
    visible: false,
    contentReady: false,
    originStyle: '',
    dragging: false,
    dragStyle: '',
  },

  lifetimes: {
    attached() {
      this._attached = true
      if (this.properties.show) this._open()
    },
    detached() {
      this._attached = false
      this._clearTimers()
      this._unlockScroll()
    },
  },

  methods: {
    _lockScroll() {
      if (!this.properties.lockScroll || this._scrollLocked) return
      this._scrollLocked = true
      scrollLock.lock()
    },

    _unlockScroll() {
      if (!this._scrollLocked) return
      this._scrollLocked = false
      scrollLock.unlock()
    },

    _clearTimers() {
      if (this._enterTimer) {
        clearTimeout(this._enterTimer)
        this._enterTimer = null
      }
      if (this._leaveTimer) {
        clearTimeout(this._leaveTimer)
        this._leaveTimer = null
      }
      if (this._recedeTimer) {
        clearTimeout(this._recedeTimer)
        this._recedeTimer = null
      }
    },

    _emitRecede(active) {
      if (this._recedeTimer) clearTimeout(this._recedeTimer)
      this._recedeTimer = setTimeout(() => {
        this._recedeTimer = null
        if (this._attached) this.triggerEvent('recede', { active })
      }, 0)
    },

    _calcOriginStyle() {
      const rect = this.properties.sourceRect
      if (!rect || typeof rect.left !== 'number' || typeof rect.top !== 'number') return ''
      try {
        const win = wx.getWindowInfo()
        const cx = (win.windowWidth || 375) / 2
        const cy = (win.windowHeight || 667) * 0.72
        const dx = clamp(Math.round(rect.left + (rect.width || 0) / 2 - cx), -36, 36)
        const dy = clamp(Math.round(rect.top + (rect.height || 0) / 2 - cy), -36, 60)
        return `--ds-origin-x: ${dx}px; --ds-origin-y: ${dy}px;`
      } catch (e) {
        return ''
      }
    },

    _open() {
      this._clearTimers()
      this._lockScroll()
      this._emitRecede(true)
      this.setData({
        rendered: true,
        visible: false,
        contentReady: false,
        dragging: false,
        dragStyle: '',
        originStyle: this._calcOriginStyle(),
      })
      this._enterTimer = setTimeout(() => {
        this._enterTimer = null
        if (!this._attached || !this.properties.show) return
        this.setData({ visible: true, contentReady: true })
      }, 28)
    },

    _close() {
      if (!this.data.rendered) {
        this._unlockScroll()
        return
      }
      this._clearTimers()
      this._emitRecede(false)
      this.setData({ visible: false, contentReady: false, dragging: false, dragStyle: '' })
      this._leaveTimer = setTimeout(() => {
        this._leaveTimer = null
        if (!this._attached || this.properties.show) return
        this._unlockScroll()
        this.setData({ rendered: false })
        this.triggerEvent('closed')
      }, 340)
    },

    onDragStart(e) {
      if (!e.touches || !e.touches.length) return
      this._dragStartY = e.touches[0].clientY
      this._dragStartTs = Date.now()
      this._lastMoveTs = 0
      this._dragDy = 0
      this._dragActive = false
    },

    onDragMove(e) {
      if (!e.touches || !e.touches.length || typeof this._dragStartY !== 'number') return
      const now = Date.now()
      if (now - this._lastMoveTs < 16) return
      this._lastMoveTs = now
      const rawDy = e.touches[0].clientY - this._dragStartY
      if (!this._dragActive && Math.abs(rawDy) <= 4) return
      this._dragActive = true
      const damped = rawDy < 0 ? Math.round(rawDy * 0.18) : Math.round(rawDy)
      this._dragDy = damped
      this.setData({
        dragging: true,
        dragStyle: `transform: translate3d(0, ${damped}px, 0);`,
      })
    },

    onDragEnd() {
      if (!this._dragActive) return
      const dy = this._dragDy || 0
      const elapsed = Math.max(16, Date.now() - (this._dragStartTs || Date.now()))
      const velocity = dy / elapsed
      this._dragActive = false
      this._dragStartY = null
      this.setData({ dragging: false, dragStyle: '' })
      if (dy > 110 || (dy > 40 && velocity > 0.45)) {
        this.triggerEvent('close')
      }
    },

    onMaskTap() {
      if (!this.properties.closeOnMask) return
      this.triggerEvent('close')
    },

    onCloseTap() {
      this.triggerEvent('close')
    },

    noop() {},
  },
})
