// components/callout/index.js — 文档高亮提示框（左侧语义色条 + 柔和浅底）
const DEFAULT_ICONS = {
  info: 'ℹ',
  success: '✓',
  warning: '!',
  danger: '×',
  neutral: '•',
}

Component({
  properties: {
    title: { type: String, value: '' },
    content: { type: String, value: '' },
    tone: {
      type: String,
      value: 'info',
      observer() {
        this._syncIcon()
      },
    },
    icon: {
      type: String,
      value: '',
      observer() {
        this._syncIcon()
      },
    },
  },

  data: {
    displayIcon: 'ℹ',
  },

  lifetimes: {
    attached() {
      this._syncIcon()
    },
  },

  methods: {
    _syncIcon() {
      const { icon, tone } = this.properties
      this.setData({
        displayIcon: icon || DEFAULT_ICONS[tone || 'info'] || 'ℹ',
      })
    },
  },
})
