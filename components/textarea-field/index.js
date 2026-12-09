// components/textarea-field/index.js — 多行文本域（支持字数统计、自适应高度、最小高度与无框分组表单行）
Component({
  properties: {
    label: { type: String, value: '' },
    // 布局方向：'vertical'（标题在上）| 'horizontal'（标题在左，适合分组表单行）
    layout: { type: String, value: 'vertical' },
    // 横向布局时的标题列宽
    labelWidth: { type: String, value: '136rpx' },
    // 是否渲染独立描边与白底（置于分组卡片内时设为 false）
    bordered: { type: Boolean, value: true },
    // 自定义文本域最小高度（如 '280rpx'）
    minHeight: { type: String, value: '' },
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
