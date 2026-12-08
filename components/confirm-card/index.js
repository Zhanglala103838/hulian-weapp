// components/confirm-card/index.js — AI 敏感操作人工确认卡
const STATUS_TEXT = {
  pending: '待确认',
  approved: '已批准',
  rejected: '已拒绝',
}

Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '请确认以下操作' },
    description: { type: String, value: '' },
    // [{ label, value }]
    fields: { type: Array, value: [] },
    // 'pending' | 'approved' | 'rejected'
    status: { type: String, value: 'pending' },
    confirmText: { type: String, value: '批准执行' },
    cancelText: { type: String, value: '拒绝' },
  },

  data: {
    statusText: '待确认',
  },

  observers: {
    status(val) {
      this.setData({ statusText: STATUS_TEXT[val] || STATUS_TEXT.pending })
    },
  },

  lifetimes: {
    attached() {
      this.setData({ statusText: STATUS_TEXT[this.data.status] || STATUS_TEXT.pending })
    },
  },

  methods: {
    onConfirmTap() {
      if (this.data.status !== 'pending') return
      this.triggerEvent('confirm')
    },

    onCancelTap() {
      if (this.data.status !== 'pending') return
      this.triggerEvent('cancel')
    },
  },
})
