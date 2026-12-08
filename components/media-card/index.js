// components/media-card/index.js — 图片卡片
// countdown 具名插槽 + 点击一律事件化 triggerEvent('tap')。
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    // 封面图地址（外部注入，无内置默认图；为空时显示占位）
    cover: {
      type: String,
      value: '',
    },
    // 右上角标文案（为空不显示；也可用具名 slot="badge" 完全自定义）
    badgeText: {
      type: String,
      value: '',
    },
    // 角标置灰样式（如「已结束」态），默认 false 用主色角标
    badgeMuted: {
      type: Boolean,
      value: false,
    },
    // 封面高度（rpx）
    height: {
      type: Number,
      value: 214,
    },
  },

  data: {
    imgLoaded: false, // 封面加载完成（用于淡入）
  },

  methods: {
    onImgLoad() {
      this.setData({ imgLoaded: true })
    },
    // 点击卡片：事件化回传，业务由使用方处理
    onTap() {
      this.triggerEvent('tap')
    },
  },
})
