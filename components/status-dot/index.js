// components/status-dot/index.js — 健康状态指示点（支持脉冲动画与语义文本）
Component({
  properties: {
    status: {
      type: String,
      value: 'online', // online | busy | away | offline | error
    },
    label: {
      type: String,
      value: '',
    },
    pulse: {
      type: Boolean,
      value: false,
    },
  },
})
