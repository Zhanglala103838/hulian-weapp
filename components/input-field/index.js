// components/input-field/index.js — 语义单行输入框（支持独立描边块与分组无框横向表单行）
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    label: { type: String, value: '' },
    // 布局方向：'vertical'（标题在上）| 'horizontal'（标题在左，适合分组表单行）
    layout: { type: String, value: 'vertical' },
    // 横向布局时的标题列宽
    labelWidth: { type: String, value: '136rpx' },
    // 是否渲染独立描边与白底（置于分组卡片内时设为 false）
    bordered: { type: Boolean, value: true },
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
