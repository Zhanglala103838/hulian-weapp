Component({
  options: {
    styleIsolation: 'shared'  // 允许外部样式影响组件
  },
  properties: {
    // 列表是否有数据
    hasData: {
      type: Boolean,
      value: false
    },
    // 是否正在加载
    isLoading: {
      type: Boolean,
      value: false
    },
    // 是否还有更多数据
    hasMore: {
      type: Boolean,
      value: true
    },
    // 空数据提示文字
    emptyText: {
      type: String,
      value: '暂无数据'
    },
    // 加载中提示文字
    loadingText: {
      type: String,
      value: '加载中...'
    },
    // 没有更多提示文字
    noMoreText: {
      type: String,
      value: '没有更多了'
    },
    // 上滑加载更多提示文字
    moreText: {
      type: String,
      value: '上滑加载更多'
    }
  }
})
