// components/safe-area/index.js — 安全区适配占位（源自 Hulian UI SafeArea，结合微信 env(safe-area-inset-*) 与 getWindowInfo）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'bottom' | 'top'
    position: { type: String, value: 'bottom' },
    // 最小兜底高度（rpx），防止非刘海屏为 0 时过于紧贴
    minHeight: { type: Number, value: 0 },
    background: { type: String, value: 'transparent' },
  },
  data: {
    statusBarPx: 0,
  },
  lifetimes: {
    attached() {
      if (this.data.position === 'top') {
        try {
          const info = wx.getWindowInfo ? wx.getWindowInfo() : null
          if (info && info.statusBarHeight) {
            this.setData({ statusBarPx: info.statusBarHeight })
          }
        } catch (e) {}
      }
    },
  },
})
