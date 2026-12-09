// utils/navMetrics.js — 自定义导航栏与胶囊物理像素测量（供 nav-bar / page-container 共用同一几何真源）
function readNavMetrics() {
  let statusBarHeight = 20
  let windowWidth = 375
  let rightInset = 96
  let navigationHeight = 44

  try {
    if (typeof wx !== 'undefined' && typeof wx.getWindowInfo === 'function') {
      const win = wx.getWindowInfo()
      if (win && Number.isFinite(win.statusBarHeight)) {
        statusBarHeight = Math.max(0, win.statusBarHeight)
      }
      if (win && (win.windowWidth || win.screenWidth)) {
        windowWidth = win.windowWidth || win.screenWidth
      }
    }
    if (typeof wx !== 'undefined' && typeof wx.getMenuButtonBoundingClientRect === 'function') {
      const menu = wx.getMenuButtonBoundingClientRect()
      if (menu && menu.width > 0 && menu.left > 0 && menu.left < windowWidth) {
        rightInset = windowWidth - menu.left + 8
      }
    }
  } catch (e) {
    // 旧基础库或无胶囊预览环境保持保守留白
  }

  return {
    statusBarHeight,
    navigationHeight,
    navigationInset: statusBarHeight + navigationHeight,
    rightInset,
    titleMaxWidth: Math.max(0, windowWidth - 2 * Math.max(60, rightInset)),
  }
}

module.exports = { readNavMetrics }
