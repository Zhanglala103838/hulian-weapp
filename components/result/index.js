// components/result/index.js — 操作结果页（成功 / 失败 / 警告 / 信息）
const STATUS_ICONS = {
  success: '✓',
  error: '×',
  warning: '!',
  info: 'i',
}

Component({
  properties: {
    status: {
      type: String,
      value: 'success',
      observer() {
        this._syncIcon()
      },
    },
    title: { type: String, value: '' },
    subtitle: { type: String, value: '' },
    primaryText: { type: String, value: '' },
    secondaryText: { type: String, value: '' },
  },

  data: {
    iconChar: '✓',
  },

  lifetimes: {
    attached() {
      this._syncIcon()
    },
  },

  methods: {
    _syncIcon() {
      const s = this.properties.status || 'success'
      this.setData({ iconChar: STATUS_ICONS[s] || '✓' })
    },

    onPrimary() {
      this.triggerEvent('primary')
    },

    onSecondary() {
      this.triggerEvent('secondary')
    },
  },
})
