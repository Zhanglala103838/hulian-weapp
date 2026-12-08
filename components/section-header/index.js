// components/section-header/index.js — 统一区块标题栏
Component({
  options: { multipleSlots: true },
  properties: {
    title: { type: String, value: '' },
    subtitle: { type: String, value: '' },
    actionText: { type: String, value: '' },
    showArrow: { type: Boolean, value: true },
  },
  methods: {
    onAction() {
      this.triggerEvent('action')
    },
  },
})
