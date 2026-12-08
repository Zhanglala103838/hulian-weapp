// utils/waitFor.js — 通用条件等待器（带超时，CJS：与 node 单测共用）
// 只用于"没有 promise 可等"的外部条件。等登录请用 getApp().ensureLogin()：
// 它单飞、失败立即 reject；用 waitFor 轮询 isLogin 会每个调用者一个定时器，且登录已失败也要等满超时
// 用法：waitFor(() => someExternalFlag).then(run).catch(onTimeout)
function waitFor(predicate, options) {
  const { interval = 50, timeout = 10000 } = options || {}
  return new Promise((resolve, reject) => {
    if (predicate()) return resolve()
    const start = Date.now()
    const timer = setInterval(() => {
      if (predicate()) {
        clearInterval(timer)
        resolve()
      } else if (Date.now() - start >= timeout) {
        clearInterval(timer)
        reject(new Error('waitFor timeout'))
      }
    }, interval)
  })
}

module.exports = { waitFor }
