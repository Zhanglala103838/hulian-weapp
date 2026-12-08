// components/tag/index.js — 语义徽章标签（支持 5 种语义色 × 3 种形态 × 2 种尺寸，全 token 化随主题切换）
Component({
  properties: {
    text: { type: String, value: '' },
    // 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
    tone: { type: String, value: 'neutral' },
    // 'soft' | 'solid' | 'outline'
    variant: { type: String, value: 'soft' },
    // 'sm' | 'md'
    size: { type: String, value: 'md' },
  },
})
