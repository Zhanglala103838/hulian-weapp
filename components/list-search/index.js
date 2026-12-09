// components/list-search/index.js — 列表检索与弹层实时筛选栏（支持 default 搜索+重置双按钮模式与 inline 弹层内联筛选模式）
Component({
  properties: {
    value: { type: String, value: '' },
    placeholder: { type: String, value: '请输入关键词' },
    label: { type: String, value: '搜索内容' },
    resetText: { type: String, value: '重置' },
    disabled: { type: Boolean, value: false },
    // 'default' | 'inline'（inline 用于弹层内实时筛选，保留输入与清除，不显示右侧提交按钮组）
    mode: { type: String, value: 'default' },
    adjustPosition: { type: Boolean, value: true },
    maxlength: { type: Number, value: 140 },
  },
  methods: {
    onInput(e) {
      this.triggerEvent('change', { value: e.detail.value })
    },
    onKeyboardHeightChange(e) {
      this.triggerEvent('keyboardheightchange', e.detail)
    },
    onSearch() {
      if (!this.properties.disabled) this.triggerEvent('search')
    },
    onReset() {
      if (!this.properties.disabled) this.triggerEvent('reset')
    },
  },
})
