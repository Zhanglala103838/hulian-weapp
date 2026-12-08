// components/tool-call/index.js — AI 工具调用状态卡
const STATUS_LABELS = {
  running: '调用中',
  success: '已完成',
  error: '调用失败',
}

Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    name: { type: String, value: '' },
    // 'running' | 'success' | 'error'
    status: { type: String, value: 'running' },
    inputSummary: { type: String, value: '' },
    outputSummary: { type: String, value: '' },
    duration: { type: String, value: '' },
    expandable: { type: Boolean, value: true },
    defaultOpen: { type: Boolean, value: false },
  },

  data: {
    open: false,
    statusLabel: '调用中',
  },

  observers: {
    status(val) {
      this.setData({ statusLabel: STATUS_LABELS[val] || STATUS_LABELS.running })
    },
  },

  lifetimes: {
    attached() {
      this.setData({
        open: !!this.data.defaultOpen,
        statusLabel: STATUS_LABELS[this.data.status] || STATUS_LABELS.running,
      })
    },
  },

  methods: {
    onToggle() {
      if (!this.data.expandable) return
      const next = !this.data.open
      this.setData({ open: next })
      this.triggerEvent('toggle', { open: next })
    },
  },
})
