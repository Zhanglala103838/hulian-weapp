// components/textarea-field/index.js — 多行文本域（支持字数统计、自适应高度与校验态）
Component({
  properties: {
    label: { type: String, value: '' },
    required: { type: Boolean, value: false },
    value: {
      type: String,
      value: '',
      observer(val) {
        this.setData({ charCount: String(val || '').length })
      },
    },
    placeholder: { type: String, value: '请输入内容' },
    maxLength: { type: Number, value: 200 },
    showCount: { type: Boolean, value: true },
    autoHeight: { type: Boolean, value: false },
    error: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
  },

  data: {
    focused: false,
    charCount: 0,
  },

  lifetimes: {
    attached() {
      this.setData({ charCount: String(this.properties.value || '').length })
    },
  },

  methods: {
    onInput(e) {
      const value = e.detail.value
      this.setData({ value, charCount: value.length })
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
  },
})
