// components/input-field/index.js — 语义单行输入框
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    label: { type: String, value: '' },
    required: { type: Boolean, value: false },
    value: { type: String, value: '' },
    placeholder: { type: String, value: '请输入' },
    type: { type: String, value: 'text' },
    password: { type: Boolean, value: false },
    passwordToggle: { type: Boolean, value: false },
    clearable: { type: Boolean, value: false },
    error: { type: String, value: '' },
    helper: { type: String, value: '' },
    prefix: { type: String, value: '' },
    suffix: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
    maxLength: { type: Number, value: 140 },
    confirmType: { type: String, value: 'done' },
  },

  data: {
    focused: false,
    showPassword: false,
  },

  methods: {
    onInput(e) {
      const value = e.detail.value
      this.setData({ value })
      this.triggerEvent('input', { value })
      this.triggerEvent('change', { value })
    },

    onFocus(e) {
      this.setData({ focused: true })
      this.triggerEvent('focus', e.detail)
    },

    onBlur(e) {
      this.setData({ focused: false })
      this.triggerEvent('blur', e.detail)
    },

    onConfirm(e) {
      this.triggerEvent('confirm', { value: e.detail.value })
    },

    onClear() {
      if (this.properties.disabled) return
      this.setData({ value: '' })
      this.triggerEvent('input', { value: '' })
      this.triggerEvent('change', { value: '' })
      this.triggerEvent('clear')
    },

    onTogglePassword() {
      if (this.properties.disabled) return
      this.setData({ showPassword: !this.data.showPassword })
    },
  },
})
