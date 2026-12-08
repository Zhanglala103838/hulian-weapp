// pages/network-error/index.js — 网络异常兜底页
Page({
  onRetry() {
    wx.navigateBack({ fail: () => wx.reLaunch({ url: '/pages/home/index' }) })
  },
})
