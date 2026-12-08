// components/editorial-card/index.js — 2026 编辑风高定商品/内容卡（支持 grid 双列与 row 横行双形态）
// 特性：无图时自动渲染高定莫兰迪/深墨色板封面，有图时 aspectFill 圆角裁剪；右上/左上角标 + 等宽数字价格 + 快捷动作圆钮
Component({
  properties: {
    // 'grid' | 'row'
    layout: { type: String, value: 'grid' },
    cover: { type: String, value: '' },
    // 无图色板主题：'sand' | 'mist' | 'sage' | 'slate'
    tone: { type: String, value: 'sand' },
    tag: { type: String, value: '' },
    code: { type: String, value: '' },
    caption: { type: String, value: '' },
    title: { type: String, value: '' },
    subtitle: { type: String, value: '' },
    price: { type: String, value: '' },
    originPrice: { type: String, value: '' },
    showAction: { type: Boolean, value: true },
  },

  methods: {
    onCardTap() {
      this.triggerEvent('tap', { title: this.properties.title })
    },
    onActionTap() {
      this.triggerEvent('action', { title: this.properties.title })
    },
  },
})
