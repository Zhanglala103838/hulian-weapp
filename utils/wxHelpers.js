// utils/wxHelpers.js — 微信原生 API 轻封装（CJS：与库内其它 util 一致）
// 只收录 v2 缺口：myShowToast（延迟 300ms 显示，避免被同帧 hideLoading 吞掉）、copyText。
// 导航类（goPage/backToPage）不收，与 v2 既有导航方案重叠。

/**
 * 轻提示（延迟 300ms 后显示，防止被同一帧的 wx.hideLoading 吞掉）
 * @param {string} msg - 提示文本
 * @param {string} [icon='none'] - 图标类型：none / success / error / loading
 * @param {Function} [callback] - 提示消失（2000ms）后回调，用于串联下一步（如跳转）
 */
function myShowToast(msg, icon, callback) {
  setTimeout(function () {
    wx.showToast({
      title: msg,
      icon: icon || 'none',
      mask: true,
      duration: 2000
    })
    if (typeof callback === 'function') {
      setTimeout(callback, 2000)
    }
  }, 300)
}

/**
 * 复制文本到剪贴板
 * @param {string} text - 要复制的文本
 * @param {Function} [callback] - 复制成功后回调（可选）
 */
function copyText(text, callback) {
  wx.setClipboardData({
    data: text,
    success: function () {
      if (typeof callback === 'function') callback()
    }
  })
}

module.exports = {
  myShowToast: myShowToast,
  copyText: copyText
}
