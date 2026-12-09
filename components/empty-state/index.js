// components/empty-state/index.js — 富空态占位（默认零图片纯 CSS 插画，支持紧凑模式、自定义品牌插图与带图标操作按钮）
Component({
  properties: {
    compact: { type: Boolean, value: false },
    // 可选自定义空态插画路径（为空时默认渲染纯 CSS 同心圆几何插画）
    image: { type: String, value: '' },
    // 主标题
    title: { type: String, value: '这里空空如也' },
    // 副标题（可选，为空则不渲染）
    subtitle: { type: String, value: '' },
    // 操作按钮文案（可选，为空则不渲染按钮）
    actionText: { type: String, value: '' },
    // 可选操作按钮图标名
    actionIcon: { type: String, value: '' },
    // 'left' | 'right'
    actionIconPosition: { type: String, value: 'left' },
  },
  methods: {
    onAction() {
      this.triggerEvent('action', {})
    },
  },
})
