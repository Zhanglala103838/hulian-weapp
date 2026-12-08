// components/prompt-input/index.js — AI 提示词输入框（原生 textarea 自适应高度 + 发送/停止双态钮）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    value: { type: String, value: '' },
    placeholder: { type: String, value: '输入问题或指令...' },
    sending: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    maxLength: { type: Number, value: 2000 },
    showStop: { type: Boolean, value: true },
    safeArea: { type: Boolean, value: false },
  },

  data: {
    focused: false,
    innerValue: '',
  },

  observers: {
    value(val) {
      if (val !== this.data.innerValue) {
        this.setData({ innerValue: val || '' })
      }
    },
  },

  methods: {
    onInput(e) {
      const val = e.detail.value
      this.setData({ innerValue: val })
      this.triggerEvent('input', { value: val })
    },

    onFocus(e) {
      this.setData({ focused: true })
      this.triggerEvent('focus', e.detail || {})
    },

    onBlur(e) {
      this.setData({ focused: false })
      this.triggerEvent('blur', e.detail || {})
    },

    onConfirm() {
      this.onSendTap()
    },

    onSendTap() {
      if (this.data.disabled) return
      if (this.data.sending && this.data.showStop) {
        this.triggerEvent('stop')
        return
      }
      const text = (this.data.innerValue || '').trim()
      if (!text || this.data.sending) return
      this.triggerEvent('send', { value: text })
    },
  },
})
