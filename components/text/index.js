// components/text/index.js — 语义文本（tone / size / weight / lines / selectable / copyable）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // default | secondary | tertiary | primary | success | warning | danger
    tone: { type: String, value: 'default' },
    // xs | sm | md | lg
    size: { type: String, value: 'md' },
    // normal | medium | semibold | bold
    weight: { type: String, value: 'normal' },
    // 多行省略行数（0 表示不限制）
    lines: { type: Number, value: 0 },
    selectable: { type: Boolean, value: false },
    copyable: { type: Boolean, value: false },
    // 文本内容（未传时走默认插槽；copyable 时建议传入 text）
    text: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
  data: {
    copied: false,
  },
  lifetimes: {
    detached() {
      if (this._copyTimer) {
        clearTimeout(this._copyTimer)
        this._copyTimer = null
      }
    },
  },
  methods: {
    onTap() {
      if (!this.data.copyable || !this.data.text) return
      wx.setClipboardData({
        data: this.data.text,
        success: () => {
          this.setData({ copied: true })
          this.triggerEvent('copy', { text: this.data.text })
          if (this._copyTimer) clearTimeout(this._copyTimer)
          this._copyTimer = setTimeout(() => {
            this.setData({ copied: false })
            this._copyTimer = null
          }, 1600)
        },
      })
    },
  },
})
