// components/scroll-area/index.js — 原生增强滚动容器（源自 Hulian UI ScrollArea，基于 <scroll-view>）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'vertical' | 'horizontal'
    direction: { type: String, value: 'vertical' },
    height: { type: String, value: '400rpx' },
    showScrollbar: { type: Boolean, value: false },
    fadeEdge: { type: Boolean, value: true },
    scrollWithAnimation: { type: Boolean, value: true },
  },
  methods: {
    onScroll(e) {
      this.triggerEvent('scroll', e.detail)
    },
    onScrollToLower(e) {
      this.triggerEvent('reachbottom', e.detail)
    },
    onScrollToUpper(e) {
      this.triggerEvent('reachtop', e.detail)
    },
  },
})
