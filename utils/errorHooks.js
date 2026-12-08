// utils/errorHooks.js — 全局错误兜底
// 在 app.js onLaunch 调用 registerGlobalErrorHooks()。保守策略：未处理 rejection 静默捕获不崩溃，
// 仅在明确网络错误时跳兜底页（避免业务错误误跳）。上报钩子可选注入。
export function registerGlobalErrorHooks(options = {}) {
  const {
    onReport = () => {},
    onMemoryWarning = null,
    networkErrorPage = '/pages/network-error/index',
  } = options

  // 未处理的 Promise 拒绝：静默捕获，防止小程序抛未捕获错误
  wx.onUnhandledRejection((res) => {
    const reason = res && res.reason
    const netErr = isNetworkError(reason)
    // 无 JS 堆栈的纯 request:fail 标记 isNetworkFail，便于上报方过滤避免污染 JS 异常指纹
    onReport({ type: 'unhandledRejection', reason, isNetworkFail: netErr && !hasJsStack(reason) })
    if (netErr) redirectOnce(networkErrorPage)
  })

  // 全局 JS 错误兜底
  wx.onError((err) => {
    onReport({ type: 'error', error: err })
  })

  // 内存告警单独归入观测钩子（不混入 JS 报错聚合）
  if (typeof onMemoryWarning === 'function' && typeof wx.onMemoryWarning === 'function') {
    wx.onMemoryWarning((res) => {
      let pageDepth = 0
      try {
        pageDepth = getCurrentPages().length
      } catch (e) {}
      onMemoryWarning({ level: res && res.level, pageDepth })
    })
  }
}

function hasJsStack(reason) {
  return !!(reason && typeof reason === 'object' && typeof reason.stack === 'string' && reason.stack.length > 0)
}

function isNetworkError(reason) {
  if (!reason) return false
  const msg = typeof reason === 'string' ? reason : reason.errMsg || reason.message || ''
  return /request:fail|timeout|网络|ERR_/i.test(msg)
}

let _redirected = false
function redirectOnce(url) {
  if (_redirected) return
  _redirected = true
  wx.redirectTo({ url, complete: () => setTimeout(() => { _redirected = false }, 3000) })
}
