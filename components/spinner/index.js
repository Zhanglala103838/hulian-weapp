// components/spinner/index.js — 纯 CSS 加载器与容器遮罩（ring / dots / bars）
Component({
  properties: {
    type: { type: String, value: 'ring' },
    size: { type: String, value: 'md' },
    text: { type: String, value: '' },
    overlay: { type: Boolean, value: false },
  },
})
