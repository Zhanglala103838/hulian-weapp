// components/code-block/index.js — 代码块与行内代码（支持语言标签、行号、一键复制）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    code: { type: String, value: '' },
    language: { type: String, value: '' },
    inline: { type: Boolean, value: false },
    showLineNumbers: { type: Boolean, value: false },
    copyable: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
  data: {
    lines: [],
    copied: false,
  },
  observers: {
    code(val) {
      this._syncLines(val)
    },
  },
  lifetimes: {
    attached() {
      this._syncLines(this.data.code)
    },
    detached() {
      if (this._copyTimer) {
        clearTimeout(this._copyTimer)
        this._copyTimer = null
      }
    },
  },
  methods: {
    _syncLines(val) {
      const str = String(val || '').replace(/\r\n/g, '\n').replace(/\n$/, '')
      this.setData({ lines: str ? str.split('\n') : [''] })
    },
    onCopy() {
      if (!this.data.copyable || !this.data.code) return
      wx.setClipboardData({
        data: this.data.code,
        success: () => {
          this.setData({ copied: true })
          this.triggerEvent('copy', { code: this.data.code })
          if (this._copyTimer) clearTimeout(this._copyTimer)
          this._copyTimer = setTimeout(() => {
            this.setData({ copied: false })
            this._copyTimer = null
          }, 1800)
        },
      })
    },
  },
})
