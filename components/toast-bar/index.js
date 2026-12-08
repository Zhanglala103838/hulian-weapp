// components/toast-bar/index.js — 轻量自定义 Toast 提示（支持 top / center / bottom 与自动消失）
const TONE_ICONS = {
  neutral: '',
  success: '✓',
  warning: '!',
  danger: '×',
  loading: '',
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
    message: { type: String, value: '' },
    tone: {
      type: String,
      value: 'neutral',
      observer() {
        this._syncIcon()
      },
    },
    position: { type: String, value: 'center' },
    duration: { type: Number, value: 2200 },
  },

  data: {
    rendered: false,
    shown: false,
    iconChar: '',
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
      const tone = this.properties.tone || 'neutral'
      this.setData({ iconChar: TONE_ICONS[tone] || '' })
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
        if (dur > 0 && this.properties.tone !== 'loading') {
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
        }, 220)
      }
    },
  },
})
