// components/pull-to-refresh/index.js — 小程序原生下拉刷新容器（源自 Hulian UI PullToRefresh，基于 scroll-view refresher）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    refreshing: { type: Boolean, value: false },
    height: { type: String, value: '480rpx' },
    pullText: { type: String, value: '下拉刷新' },
    releaseText: { type: String, value: '松手立即刷新' },
    loadingText: { type: String, value: '刷新中…' },
    threshold: { type: Number, value: 45 },
  },
  data: {
    pullState: 'idle', // 'idle' | 'pulling' | 'ready' | 'loading'
  },
  observers: {
    refreshing(val) {
      if (!val && this.data.pullState === 'loading') {
        this.setData({ pullState: 'idle' })
      }
    },
  },
  methods: {
    onPulling(e) {
      const dy = (e.detail && e.detail.dy) || 0
      const next = dy >= this.data.threshold ? 'ready' : 'pulling'
      if (next !== this.data.pullState) {
        this.setData({ pullState: next })
      }
    },
    onRefresh() {
      this.setData({ pullState: 'loading' })
      this.triggerEvent('refresh')
    },
    onRestore() {
      this.setData({ pullState: 'idle' })
    },
  },
})
