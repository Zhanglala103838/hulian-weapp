// components/typing-dots/index.js — AI 输入中三点跳动指示器
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    label: { type: String, value: '' },
    // 'sm' | 'md' | 'lg'
    size: { type: String, value: 'md' },
    // 'primary' | 'muted' | 'inverse'
    tone: { type: String, value: 'primary' },
  },
})
