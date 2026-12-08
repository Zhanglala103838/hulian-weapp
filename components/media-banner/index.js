// components/media-banner/index.js — 图片/视频混排轮播
// 数据模型统一为 list: [{ type:'image'|'video', url, poster }]，点击一律事件化回传 index/item。
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    // 轮播数据：[{ type:'image'|'video', url, poster }]
    list: {
      type: Array,
      value: [],
    },
    // 容器宽度（rpx），用于按首图宽高比计算自适应高度
    boxWidth: {
      type: Number,
      value: 750,
    },
    // 固定高度（rpx）；为 0 时按首图宽高比自适应
    height: {
      type: Number,
      value: 0,
      observer(val) {
        if (val) this.setData({ wrapHeight: val })
      },
    },
    autoplay: {
      type: Boolean,
      value: true,
      observer(val) {
        this.setData({ playAuto: val })
      },
    },
    interval: {
      type: Number,
      value: 5000,
    },
    duration: {
      type: Number,
      value: 500,
    },
    // 是否显示指示点
    showDots: {
      type: Boolean,
      value: true,
    },
    // 小号指示点
    dotSmall: {
      type: Boolean,
      value: false,
    },
    // 是否显示页码角标（current+1/total）
    showPage: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    playAuto: true,
    current: 0,
    dotCurrent: 0,
    wrapHeight: 0, // 容器实际高度（rpx）
    imgHeights: [], // 每张图片按比例算出的高度
    imgLoaded: {}, // 图片加载完成状态（用于淡入）
  },

  lifetimes: {
    attached() {
      // 首图加载前给一个占位高度，避免容器塌陷
      const fallback = this.data.height || Math.round(this.data.boxWidth / 2)
      this.setData({ playAuto: this.data.autoplay, wrapHeight: fallback })
    },
  },

  pageLifetimes: {
    hide() {
      // 离页停止轮播自动播放并暂停所有视频
      this.setData({ playAuto: false })
      this.pauseVideos()
    },
    show() {
      this.setData({ playAuto: this.data.autoplay })
    },
  },

  methods: {
    onImageLoad(e) {
      const index = e.currentTarget.dataset.index
      const { width, height } = e.detail
      if (!width || !height) return
      const ratio = width / height
      const viewHeight = Math.round(this.data.boxWidth / ratio)
      const imgHeights = this.data.imgHeights.slice()
      imgHeights[index] = viewHeight
      const patch = {
        imgHeights,
        ['imgLoaded[' + index + ']']: true,
      }
      // 未固定高度时，容器高度跟随首图
      if (!this.data.height && index === 0) patch.wrapHeight = viewHeight
      this.setData(patch)
    },

    onAnimationEnd(e) {
      this.setData({ current: e.detail.current })
      this.triggerEvent('change', { current: e.detail.current })
    },

    onChange(e) {
      this.setData({
        current: e.detail.current,
        dotCurrent: e.detail.current,
      })
    },

    onItemTap(e) {
      const index = e.currentTarget.dataset.index
      this.triggerEvent('itemtap', { index, item: this.data.list[index] })
    },

    pauseVideos() {
      const list = this.data.list || []
      list.forEach((item, i) => {
        if (item && item.type === 'video') {
          wx.createVideoContext('mb-video-' + i, this).pause()
        }
      })
    },
  },
})
