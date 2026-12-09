// components/list-state-view/index.js — 列表状态视图（loading / error / empty / nomore / more 五态，支持紧凑模式与自定义空态插图）
Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    // 当前列表状态：loading | error | empty | nomore | more
    status: {
      type: String,
      value: 'loading',
    },
    compact: {
      type: Boolean,
      value: false,
    },
    // 可选自定义空态插画路径
    emptyImage: {
      type: String,
      value: '',
    },
    emptyText: {
      type: String,
      value: '暂无数据',
    },
    errorText: {
      type: String,
      value: '加载失败，点击重试',
    },
    loadingText: {
      type: String,
      value: '加载中...',
    },
    moreText: {
      type: String,
      value: '上滑加载更多',
    },
    nomoreText: {
      type: String,
      value: '没有更多了',
    },
  },

  methods: {
    onRetry() {
      if (this.properties.status === 'error') {
        this.triggerEvent('retry')
      }
    },
  },
})
