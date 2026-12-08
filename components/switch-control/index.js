// components/switch-control/index.js — 开关控件（支持加载态、文字标签与轻触反馈）
Component({
  properties: {
    checked: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    size: { type: String, value: 'md' }, // sm | md
    checkedLabel: { type: String, value: '' },
    uncheckedLabel: { type: String, value: '' },
    haptic: { type: Boolean, value: true },
  },

  methods: {
    onToggle() {
      if (this.properties.disabled || this.properties.loading) return
      const next = !this.properties.checked
      if (this.properties.haptic && typeof wx !== 'undefined' && wx.vibrateShort) {
        try {
          wx.vibrateShort({ type: 'light' })
        } catch (e) {}
      }
      this.setData({ checked: next })
      this.triggerEvent('change', { checked: next })
    },
  },
})
