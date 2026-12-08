// utils/asyncGuards.js — 通用异步防线合集
//
// 包含四个零依赖纯逻辑工具：
//   1. withTimeout(promise, ms, fallback) — 关键路径超时放行（如开屏广告 500ms 超时直接进首页）
//   2. withLock(ctx, key, asyncFn)        — 防重提交锁，try/finally 强制释放，杜绝漏 .catch() 导致按钮永久死锁
//   3. createDelayedLoading(options)      — 延迟 Loading（250ms 内返回不闪遮罩）+ 序号防串台 + dispose() 卸载清理
//   4. createTimerBag()                   — 页面/组件定时器统一注册表，clearAll() 一键清空，消灭泄漏与 ASI 手写风险

/**
 * 超时竞态保护：promise 在 ms 内未 settle 时自动以 fallback resolve（传 Error 实例或 onTimeout 可自定义）
 */
function withTimeout(promise, ms, fallback) {
  let timer = null
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => {
      resolve(typeof fallback === 'function' ? fallback() : fallback)
    }, ms)
  })
  return Promise.race([
    Promise.resolve(promise).finally(() => {
      if (timer !== null) {
        clearTimeout(timer)
        timer = null
      }
    }),
    timeoutPromise,
  ])
}

/**
 * 防重入锁：同一 ctx[key] 在途时忽略重复触发；无论 resolve / reject / 同步抛错，finally 必释放锁。
 * 若 ctx 支持 setData 且传入 syncData: true，会同步写入 data[key] 供按钮禁用态绑定。
 */
function withLock(ctx, key, asyncFn, options = {}) {
  const { syncData = false } = options
  if (!ctx) return Promise.resolve(undefined)
  if (!ctx._locks) ctx._locks = Object.create(null)
  if (ctx._locks[key]) return Promise.resolve({ locked: true })

  ctx._locks[key] = true
  if (syncData && typeof ctx.setData === 'function') {
    ctx.setData({ [key]: true })
  }

  return Promise.resolve()
    .then(() => asyncFn())
    .finally(() => {
      ctx._locks[key] = false
      if (syncData && typeof ctx.setData === 'function') {
        ctx.setData({ [key]: false })
      }
    })
}

/**
 * 延迟 Loading + 序号防串台（适用于点击预检/轻量异步操作：快请求不闪 loading，慢请求再弹，页面隐藏/卸载自动关闭）
 */
function createDelayedLoading(options = {}) {
  const {
    delayMs = 250,
    title = '加载中...',
    mask = true,
    showLoading = (opt) => typeof wx !== 'undefined' && wx.showLoading && wx.showLoading(opt),
    hideLoading = () => typeof wx !== 'undefined' && wx.hideLoading && wx.hideLoading(),
  } = options

  let _seq = 0
  let _timer = null
  let _shown = false

  function begin(customTitle) {
    _seq += 1
    const mySeq = _seq
    if (_timer !== null) {
      clearTimeout(_timer)
      _timer = null
    }
    _timer = setTimeout(() => {
      _timer = null
      if (mySeq !== _seq) return
      _shown = true
      showLoading({ title: customTitle || title, mask })
    }, delayMs)
    return mySeq
  }

  function end(seq) {
    if (seq !== undefined && seq !== _seq) return false
    if (_timer !== null) {
      clearTimeout(_timer)
      _timer = null
    }
    if (_shown) {
      _shown = false
      hideLoading()
    }
    return true
  }

  function isCurrent(seq) {
    return seq === _seq
  }

  function dispose() {
    _seq += 1
    if (_timer !== null) {
      clearTimeout(_timer)
      _timer = null
    }
    if (_shown) {
      _shown = false
      hideLoading()
    }
  }

  return { begin, end, isCurrent, dispose }
}

/**
 * 定时器统一管理袋：按 key 覆盖旧 timer，onUnload / detached 调 clearAll() 一键全清。
 */
function createTimerBag() {
  const _timeouts = Object.create(null)
  const _intervals = Object.create(null)

  function setTimeoutNamed(key, fn, ms) {
    if (_timeouts[key] !== undefined) clearTimeout(_timeouts[key])
    const id = setTimeout(() => {
      delete _timeouts[key]
      fn()
    }, ms)
    _timeouts[key] = id
    return id
  }

  function setIntervalNamed(key, fn, ms) {
    if (_intervals[key] !== undefined) clearInterval(_intervals[key])
    const id = setInterval(fn, ms)
    _intervals[key] = id
    return id
  }

  function clear(key) {
    if (_timeouts[key] !== undefined) {
      clearTimeout(_timeouts[key])
      delete _timeouts[key]
    }
    if (_intervals[key] !== undefined) {
      clearInterval(_intervals[key])
      delete _intervals[key]
    }
  }

  function clearAll() {
    const tKeys = Object.keys(_timeouts)
    for (let i = 0; i < tKeys.length; i++) {
      clearTimeout(_timeouts[tKeys[i]])
      delete _timeouts[tKeys[i]]
    }
    const iKeys = Object.keys(_intervals)
    for (let i = 0; i < iKeys.length; i++) {
      clearInterval(_intervals[iKeys[i]])
      delete _intervals[iKeys[i]]
    }
  }

  function activeCount() {
    return Object.keys(_timeouts).length + Object.keys(_intervals).length
  }

  return {
    setTimeout: setTimeoutNamed,
    setInterval: setIntervalNamed,
    clear,
    clearAll,
    activeCount,
  }
}

module.exports = {
  withTimeout,
  withLock,
  createDelayedLoading,
  createTimerBag,
}
