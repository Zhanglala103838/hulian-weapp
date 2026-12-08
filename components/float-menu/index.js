// components/float-menu/index.js — 可拖拽悬浮按钮
// 能力：拖拽 + 松手吸边 + edgeGap 屏幕边缘安全留白 + 展开方向防裁切（isDown / isRight）
Component({
  options: {
    multipleSlots: true,
  },

  externalClasses: ['icon-shadow'],

  properties: {
    // 吸边距屏幕左右边缘的安全留白（rpx）
    edgeGap: {
      type: Number,
      value: 20,
    },
    // 顶部可拖拽安全边界（px）
    topSafe: {
      type: Number,
      value: 100,
    },
    // 底部可拖拽安全边界（px）
    bottomSafe: {
      type: Number,
      value: 120,
    },
  },

  data: {
    floatTop: '',
    floatLeft: '',
    floatWidth: 0,
    floatHeight: 0,
    windowHeight: 0,
    windowWidth: 0,
    edgeGapPx: 10,
    isMoving: false,
    isDown: false,
    isRight: false,
  },

  methods: {
    moveStart() {
      const query = this.createSelectorQuery()
      query
        .select('#float-icon')
        .boundingClientRect((rect) => {
          if (!rect) return
          this.data.floatWidth = rect.width
          this.data.floatHeight = rect.height
        })
        .exec()
      try {
        const win = wx.getWindowInfo()
        this.data.windowHeight = win.screenHeight || 667
        this.data.windowWidth = win.windowWidth || 375
        this.data.edgeGapPx = Math.round((this.data.windowWidth * (this.properties.edgeGap || 0)) / 750)
      } catch (e) {}
    },

    moveIng(e) {
      const touch = e.touches && e.touches[0]
      if (!touch) return
      const gap = this.data.edgeGapPx || 0
      const x = touch.clientX - this.data.floatWidth / 2
      const y = touch.clientY - this.data.floatHeight / 2
      const maxX = Math.max(gap, this.data.windowWidth - this.data.floatWidth - gap)
      const maxY = Math.max(this.properties.topSafe, this.data.windowHeight - this.data.floatHeight - this.properties.bottomSafe)
      this.setData({
        floatLeft: Math.min(Math.max(x, gap), maxX),
        floatTop: Math.min(Math.max(y, this.properties.topSafe), maxY),
      })
      this.data.isMoving = true
    },

    // 松手吸边（左右就近 + 保留 edgeGap 留白 + 回传展开防裁切方向）
    moveEnd() {
      if (!this.data.isMoving) return
      const gap = this.data.edgeGapPx || 0
      const snapLeft = this.data.floatLeft < this.data.windowWidth / 2 - this.data.floatWidth / 2
      const nextLeft = snapLeft ? gap : Math.max(gap, this.data.windowWidth - this.data.floatWidth - gap)
      const isDown = this.data.floatTop < this.properties.topSafe + 120
      const isRight = snapLeft
      this.setData({ floatLeft: nextLeft, isDown, isRight })
      this.data.isMoving = false
      this.triggerEvent('snap', { side: snapLeft ? 'left' : 'right', isDown, isRight })
    },

    onTap() {
      if (this.data.isMoving) return
      this.triggerEvent('tap')
    },
  },
})
