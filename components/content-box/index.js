// components/content-box/index.js — 区块卡片容器
// 带标题 + 查看全部 + loading 态 + 默认 slot；OSS 箭头图换 x-icon
// props: title/moreText/showMore/loading；点击「查看全部」触发 bind:more
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    title: {
      type: String,
      value: '',
    },
    moreText: {
      type: String,
      value: '查看全部',
    },
    showMore: {
      type: Boolean,
      value: false,
    },
    loading: {
      type: Boolean,
      value: false,
    },
  },

  methods: {
    onMoreTap() {
      this.triggerEvent('more')
    },
  },
})
