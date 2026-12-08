// components/link/index.js — 语义链接组件
Component({
  properties: {
    text: {
      type: String,
      value: '',
    },
    url: {
      type: String,
      value: '',
    },
    // 'navigate' | 'redirect' | 'switchTab' | 'copy'
    openType: {
      type: String,
      value: 'navigate',
    },
    underline: {
      type: Boolean,
      value: false,
    },
    // 'primary' | 'neutral' | 'danger'
    tone: {
      type: String,
      value: 'primary',
    },
    disabled: {
      type: Boolean,
      value: false,
    },
    showArrow: {
      type: Boolean,
      value: false,
    },
  },

  methods: {
    onTap() {
      if (this.properties.disabled) return
      const { url, openType, text } = this.properties
      this.triggerEvent('taplink', { url, openType, text })

      if (!url) return
      if (openType === 'copy') {
        wx.setClipboardData({ data: url })
      } else if (openType === 'redirect') {
        wx.redirectTo({ url })
      } else if (openType === 'switchTab') {
        wx.switchTab({ url })
      } else {
        wx.navigateTo({ url })
      }
    },
  },
})
