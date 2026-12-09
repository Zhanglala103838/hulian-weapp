// components/tag/index.js — 语义徽章标签（支持 5 种语义色 × 3 种形态 × 2 种尺寸 + 自定义颜色/描边扩展）
Component({
  externalClasses: ['custom-class'],
  properties: {
    text: { type: String, value: '' },
    // 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
    tone: { type: String, value: 'neutral' },
    // 'soft' | 'solid' | 'outline'
    variant: { type: String, value: 'soft' },
    // 'sm' | 'md'
    size: { type: String, value: 'md' },
    color: { type: String, value: '' },
    textColor: { type: String, value: '' },
    plain: { type: Boolean, value: false },
    round: { type: Boolean, value: true },
  },
})
