// components/search-bar/index.js — 独立胶囊搜索栏（支持输入模式 & 只读点击跳转模式）
Component({
  properties: {
    value: { type: String, value: '' },
    placeholder: { type: String, value: '搜索内容或关键词' },
    readonly: { type: Boolean, value: false },
    clearable: { type: Boolean, value: true },
    actionText: { type: String, value: '' },
  },

  methods: {
    onWrapTap() {
      if (this.properties.readonly) {
        this.triggerEvent('tap')
      }
    },
    onInput(e) {
      this.triggerEvent('input', { value: e.detail.value })
    },
    onConfirm(e) {
      this.triggerEvent('confirm', { value: e.detail.value })
    },
    onClear() {
      this.triggerEvent('clear')
      this.triggerEvent('input', { value: '' })
    },
    onAction() {
      this.triggerEvent('action', { value: this.properties.value })
    },
  },
})
