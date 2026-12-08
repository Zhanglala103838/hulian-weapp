// components/banner/index.js — 顶部通栏公告条（支持滚动跑马灯、操作按钮与关闭）
Component({
  properties: {
    text: { type: String, value: '' },
    tone: { type: String, value: 'info' },
    closable: { type: Boolean, value: false },
    actionText: { type: String, value: '' },
    marquee: { type: Boolean, value: false },
  },

  data: {
    closed: false,
  },

  methods: {
    onAction() {
      this.triggerEvent('action')
    },

    onClose() {
      this.setData({ closed: true })
      this.triggerEvent('close')
    },
  },
})
