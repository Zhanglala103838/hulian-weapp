// components/list-state-view/index.js — 列表状态视图
// 相比已有 list-status：本件把四态收敛为单一 status 枚举，并新增 error+retry 态与 loading 动画
// status: loading | error | empty | nomore | more
// error 态点击整块触发 bind:retry，由页面自行重新拉取
Component({
  options: {
    styleIsolation: 'shared', // 允许外部样式影响组件
  },

  properties: {
    // 当前列表状态：loading | error | empty | nomore | more
    status: {
      type: String,
      value: 'loading',
    },
    // 空态提示文字
    emptyText: {
      type: String,
      value: '暂无数据',
    },
    // 错误态提示文字（点击整块重试）
    errorText: {
      type: String,
      value: '加载失败，点击重试',
    },
    // 加载中提示文字
    loadingText: {
      type: String,
      value: '加载中...',
    },
    // 上滑加载更多提示文字
    moreText: {
      type: String,
      value: '上滑加载更多',
    },
    // 没有更多提示文字
    nomoreText: {
      type: String,
      value: '没有更多了',
    },
  },

  methods: {
    onRetry() {
      // 仅 error 态可点击；业务重试逻辑交回页面
      if (this.properties.status === 'error') {
        this.triggerEvent('retry')
      }
    },
  },
})
