// components/chat-message/index.js — AI 对话气泡（支持 user / assistant / system 与流式/错误态）
Component({
  options: {
    styleIsolation: 'apply-shared',
    multipleSlots: true,
  },

  properties: {
    // 'user' | 'assistant' | 'system'
    role: { type: String, value: 'assistant' },
    content: { type: String, value: '' },
    name: { type: String, value: '' },
    avatarText: { type: String, value: '' },
    time: { type: String, value: '' },
    streaming: { type: Boolean, value: false },
    // 'done' | 'sending' | 'error'
    status: { type: String, value: 'done' },
  },

  data: {
    displayAvatar: 'AI',
  },

  observers: {
    'role, avatarText'(role, avatarText) {
      if (avatarText) {
        this.setData({ displayAvatar: avatarText })
      } else {
        this.setData({ displayAvatar: role === 'user' ? '我' : 'AI' })
      }
    },
  },

  methods: {
    onRetryTap() {
      this.triggerEvent('retry')
    },
  },
})
