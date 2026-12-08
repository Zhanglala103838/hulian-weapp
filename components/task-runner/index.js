// components/task-runner/index.js — AI 后台任务执行卡
const STATUS_LABELS = {
  idle: '等待中',
  running: '执行中',
  success: '已完成',
  error: '执行失败',
}

Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '后台任务' },
    // 'running' | 'success' | 'error' | 'idle'
    status: { type: String, value: 'idle' },
    // 0 - 100
    progress: { type: Number, value: 0 },
    logs: { type: Array, value: [] },
    cancellable: { type: Boolean, value: false },
  },

  data: {
    safeProgress: 0,
    statusLabel: '等待中',
  },

  observers: {
    progress(val) {
      const n = Math.max(0, Math.min(100, Number(val) || 0))
      this.setData({ safeProgress: n })
    },
    status(val) {
      this.setData({ statusLabel: STATUS_LABELS[val] || STATUS_LABELS.idle })
    },
  },

  lifetimes: {
    attached() {
      const n = Math.max(0, Math.min(100, Number(this.data.progress) || 0))
      this.setData({
        safeProgress: n,
        statusLabel: STATUS_LABELS[this.data.status] || STATUS_LABELS.idle,
      })
    },
  },

  methods: {
    onCancelTap() {
      if (!this.data.cancellable || this.data.status !== 'running') return
      this.triggerEvent('cancel')
    },
  },
})
