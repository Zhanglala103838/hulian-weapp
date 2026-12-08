// components/notification-banner/index.js — 顶部滑入通知横幅（支持自动收起与点击回调）
const TONE_ICONS = {
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '×',
  neutral: '•',
}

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
    message: { type: String, value: '' },
    time: { type: String, value: '' },
    tone: {
      type: String,
      value: 'info',
      observer() {
        this._syncIcon()
      },
    },
    closable: { type: Boolean, value: true },
    duration: { type: Number, value: 3600 },
  },

  data: {
    rendered: false,
    shown: false,
    iconChar: 'i',
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._syncIcon()
      if (this.properties.visible) this._toggle(true)
    },
    detached() {
      this._attached = false
      this._clearTimers()
    },
  },

  methods: {
    _syncIcon() {
      const tone = this.properties.tone || 'info'
      this.setData({ iconChar: TONE_ICONS[tone] || 'i' })
    },

    _clearTimers() {
      if (this._animTimer) {
        clearTimeout(this._animTimer)
        this._animTimer = null
      }
      if (this._autoTimer) {
        clearTimeout(this._autoTimer)
        this._autoTimer = null
      }
    },

    _toggle(open) {
      this._clearTimers()
      if (open) {
        this.setData({ rendered: true, shown: false })
        this._animTimer = setTimeout(() => {
          this._animTimer = null
          if (!this._attached || !this.properties.visible) return
          this.setData({ shown: true })
        }, 20)

        const dur = Number(this.properties.duration)
        if (dur > 0) {
          this._autoTimer = setTimeout(() => {
            this._autoTimer = null
            if (!this._attached) return
            this.triggerEvent('close')
          }, dur)
        }
      } else if (this.data.rendered) {
        this.setData({ shown: false })
        this._animTimer = setTimeout(() => {
          this._animTimer = null
          if (!this._attached || this.properties.visible) return
          this.setData({ rendered: false })
        }, 260)
      }
    },

    onCardTap() {
      this.triggerEvent('tap')
    },

    onClose() {
      this.triggerEvent('close')
    },
  },
})
