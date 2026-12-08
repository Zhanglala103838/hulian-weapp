// components/confetti-burst/index.js — 礼花喷射庆祝动效（扇形初速爆发 + 重力抛物落体 + 3D 翻滚）
function buildPieces(count) {
  const n = Math.max(12, Math.min(44, Number(count) || 32))
  const list = []
  for (let i = 0; i < n; i++) {
    // 黄金角伪随机分布，彻底消除机械斜线感
    const r1 = ((i * 0.6180339887) % 1)
    const r2 = (((i + 7) * 0.3819660113) % 1)
    const r3 = (((i + 13) * 0.7548776662) % 1)

    // 扇形发射角（-68deg ~ +68deg），模拟礼花筒向上喷射再散落
    const spread = (r1 - 0.5) * 2 // -1 .. 1
    const power = 0.62 + r2 * 0.58 // 0.62 .. 1.2
    const peakX = Math.round(spread * 220 * power)
    const peakY = Math.round(-(130 + r3 * 160) * power)
    const endX = Math.round(peakX + spread * 95 + (r2 - 0.5) * 40)
    const endY = Math.round(140 + r2 * 130)
    const rot = Math.round((r1 > 0.5 ? 1 : -1) * (240 + r3 * 420))
    const delay = Number((r2 * 0.14).toFixed(3))
    const duration = Number((1.15 + r3 * 0.65).toFixed(2))

    const shapeIdx = i % 3
    const shape = shapeIdx === 0 ? 'ribbon' : shapeIdx === 1 ? 'rect' : 'round'
    const width = shape === 'ribbon' ? 8 + Math.round(r1 * 4) : shape === 'round' ? 10 + Math.round(r2 * 6) : 12 + Math.round(r1 * 6)
    const height = shape === 'ribbon' ? 22 + Math.round(r3 * 10) : shape === 'round' ? width : 10 + Math.round(r2 * 8)

    list.push({
      id: i,
      colorIdx: i % 5,
      shape,
      width,
      height,
      delay,
      duration,
      style: `width:${width}rpx;height:${height}rpx;--px:${peakX}rpx;--py:${peakY}rpx;--ex:${endX}rpx;--ey:${endY}rpx;--rot:${rot}deg;animation-delay:${delay}s;animation-duration:${duration}s;`,
    })
  }
  return list
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    active: { type: Boolean, value: false },
    count: { type: Number, value: 32 },
    tapToReplay: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
  data: {
    pieces: buildPieces(32),
    playing: false,
  },
  observers: {
    count(val) {
      this.setData({ pieces: buildPieces(val) })
    },
    active(val) {
      if (!this._mounted) return
      if (val) {
        this._triggerBurst()
      } else {
        this._clearTimers()
        this.setData({ playing: false })
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      if (this.data.active) {
        this._triggerBurst()
      }
    },
    detached() {
      this._mounted = false
      this._clearTimers()
    },
  },
  methods: {
    _clearTimers() {
      if (this._replayTimer) {
        clearTimeout(this._replayTimer)
        this._replayTimer = null
      }
      if (this._endTimer) {
        clearTimeout(this._endTimer)
        this._endTimer = null
      }
    },
    _triggerBurst() {
      this._clearTimers()
      this.setData({ playing: false })
      this._replayTimer = setTimeout(() => {
        if (this._mounted) {
          this.setData({ playing: true })
          this._endTimer = setTimeout(() => {
            if (this._mounted) this.setData({ playing: false })
            this._endTimer = null
          }, 2100)
        }
        this._replayTimer = null
      }, 32)
    },
    onTapReplay() {
      if (!this.data.tapToReplay) return
      this._triggerBurst()
      this.triggerEvent('replay')
    },
  },
})
