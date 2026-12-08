// components/empty-state/index.js
// 纯 CSS 插画空状态：title/subtitle + 可选 action 按钮，零依赖零图片。
Component({
  properties: {
    // 主标题
    title: { type: String, value: '这里空空如也' },
    // 副标题（可选，为空则不渲染）
    subtitle: { type: String, value: '' },
    // 操作按钮文案（可选，为空则不渲染按钮）
    actionText: { type: String, value: '' },
  },
  methods: {
    onAction() {
      // 交互事件化：由父级监听 bind:action 决定跳转/刷新等业务行为
      this.triggerEvent('action', {})
    },
  },
})
