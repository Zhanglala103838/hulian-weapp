// components/voice-record/index.js — 按住说话语音录制组件（计时 + 声波动画 + 上滑取消）
function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

Component({
  properties: {
    disabled: { type: Boolean, value: false },
    maxDuration: { type: Number, value: 60 },
    idleText: { type: String, value: '按住 说话' },
    recordingText: { type: String, value: '松开 结束' },
    cancelText: { type: String, value: '松开 取消' },
    cancelDistance: { type: Number, value: 60 },
  },

  data: {
    recording: false,
    canceling: false,
    duration: 0,
    formattedTime: '00:00',
  },

  lifetimes: {
    detached() {
      this._clearTimer()
    },
  },

  methods: {
    _clearTimer() {
      if (this._timer) {
        clearInterval(this._timer)
        this._timer = null
      }
    },

    onTouchStart(e) {
      if (this.properties.disabled || this.data.recording) return
      const touch = e.touches && e.touches[0]
      this._startY = touch ? touch.clientY : 0
      this._startAt = Date.now()

      if (typeof wx !== 'undefined' && wx.vibrateShort) {
        try {
          wx.vibrateShort({ type: 'light' })
        } catch (err) {}
      }

      this.setData({
        recording: true,
        canceling: false,
        duration: 0,
        formattedTime: '00:00',
      })
      this.triggerEvent('start')

      this._clearTimer()
      this._timer = setInterval(() => {
        const elapsed = (Date.now() - this._startAt) / 1000
        const maxDur = Number(this.properties.maxDuration) || 60
        if (elapsed >= maxDur) {
          this._finish(false)
          return
        }
        this.setData({
          duration: Math.floor(elapsed),
          formattedTime: formatTime(elapsed),
        })
      }, 250)
    },

    onTouchMove(e) {
      if (!this.data.recording) return
      const touch = e.touches && e.touches[0]
      if (!touch) return
      const deltaY = this._startY - touch.clientY
      const threshold = Number(this.properties.cancelDistance) || 60
      const nextCanceling = deltaY >= threshold
      if (nextCanceling !== this.data.canceling) {
        this.setData({ canceling: nextCanceling })
      }
    },

    onTouchEnd() {
      if (!this.data.recording) return
      this._finish(this.data.canceling)
    },

    onTouchCancel() {
      if (!this.data.recording) return
      this._finish(true)
    },

    _finish(isCancel) {
      this._clearTimer()
      const elapsedSec = Math.max(0.1, (Date.now() - (this._startAt || Date.now())) / 1000)
      const duration = Number(elapsedSec.toFixed(1))
      const formatted = formatTime(elapsedSec)
      this.setData({
        recording: false,
        canceling: false,
      })
      if (isCancel) {
        this.triggerEvent('cancel', { duration })
      } else {
        this.triggerEvent('stop', { duration, formatted })
      }
    },
  },
})
