// components/message-actions/index.js — AI 消息底部操作条（复制 / 重新生成 / 赞踩反馈）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    copyText: { type: String, value: '' },
    // '' | 'up' | 'down'
    liked: { type: String, value: '' },
    showRegenerate: { type: Boolean, value: true },
    showCopy: { type: Boolean, value: true },
    showFeedback: { type: Boolean, value: true },
  },

  data: {
    copied: false,
    currentLiked: '',
  },

  observers: {
    liked(val) {
      this.setData({ currentLiked: val || '' })
    },
  },

  lifetimes: {
    attached() {
      this._copyTimer = null
      this.setData({ currentLiked: this.data.liked || '' })
    },
    detached() {
      if (this._copyTimer) {
        clearTimeout(this._copyTimer)
        this._copyTimer = null
      }
    },
  },

  methods: {
    onCopyTap() {
      const text = this.data.copyText || ''
      if (text) {
        wx.setClipboardData({
          data: text,
          success: () => {
            this.markCopied()
          },
        })
      } else {
        this.markCopied()
      }
      this.triggerEvent('copy', { text })
    },

    markCopied() {
      if (this._copyTimer) {
        clearTimeout(this._copyTimer)
      }
      this.setData({ copied: true })
      this._copyTimer = setTimeout(() => {
        this._copyTimer = null
        this.setData({ copied: false })
      }, 1500)
    },

    onRegenerateTap() {
      this.triggerEvent('regenerate')
    },

    onFeedbackTap(e) {
      const val = e.currentTarget.dataset.value
      const next = this.data.currentLiked === val ? '' : val
      this.setData({ currentLiked: next })
      this.triggerEvent('feedback', { value: next })
    },
  },
})
