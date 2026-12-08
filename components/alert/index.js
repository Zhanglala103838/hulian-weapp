// components/alert/index.js — 语义提示条（支持 soft / outline / solid 变体与可关闭）
const TONE_ICONS = {
  info: 'i',
  success: '✓',
  warning: '!',
  danger: '×',
}

Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    title: { type: String, value: '' },
    description: { type: String, value: '' },
    tone: {
      type: String,
      value: 'info',
      observer() {
        this._syncIcon()
      },
    },
    closable: { type: Boolean, value: false },
    variant: { type: String, value: 'soft' },
  },

  data: {
    closed: false,
    iconChar: 'i',
  },

  lifetimes: {
    attached() {
      this._syncIcon()
    },
  },

  methods: {
    _syncIcon() {
      const tone = this.properties.tone || 'info'
      this.setData({ iconChar: TONE_ICONS[tone] || 'i' })
    },

    onClose() {
      this.setData({ closed: true })
      this.triggerEvent('close')
    },
  },
})
