// utils/pageScaffold.js — 二级页共享脚手架（navbar 让位测量 + 骨架状态机 + goBack 兜底）
//
// 微信 Page() 不支持 Behaviors（那是 Component() 的能力），故以「显式 helper」形式复用：
// 各二级页在 onLoad/onUnload/goBack 里调用本模块，避免每页逐字复制同一套样板。
// 单一来源——骨架时序 / 导航测量 / 卸载清理只此一处，修一处全站生效。
//
// 纯 wx.* + page.data 依赖，无任何组件/业务/OSS 耦合，可跨项目直接复用。
// 与 styles/skeleton.wxss 配套：本模块管「时序状态机」，skeleton.wxss 管「视觉」。
//
// 用法（自绘导航的二级页）：
//   const sc = require('../../utils/pageScaffold')
//   Page({
//     data: { ...sc.navData(), /* 页面自有字段 */ },
//     onLoad(options) { sc.initNav(this); sc.initSkeleton(this); /* setData 页面数据 */ sc.markDone(this) },
//     onUnload() { sc.teardown(this) },
//     goBack() { sc.goBack('/pages/home/index') }, // 兜底 tab 各页自定
//     /* 页面自有方法 */
//   })
// 接后端后：把 onLoad 末尾的 sc.markDone(this) 换成 fetchXxx().finally(() => sc.markDone(this))。
//
// 注：页面若用 <nav-bar> 组件（组件自测状态栏），可只用骨架机而不调 initNav，
//     initNav 是给「页面自绘沉浸式导航」的场景测量胶囊让位用。

const DEFAULT_SK = { MIN_DISPLAY_MS: 600, MAX_TIMEOUT_MS: 8000 }

// 通用初始 data：骨架开关 + 自定义导航测量位 + 吸顶态（各页 spread 进 data）
function navData() {
  return { isLoading: true, contentReady: false, statusBarHeight: 0, navBarHeight: 44, navPadRight: 96, navCompact: false }
}

// 测量自定义导航：状态栏高 + 导航条高 + 右侧让位微信胶囊。写入 page.data。
// 整次调用加 try/catch：旧基础库或异常场景下保持默认值，不打断页面 onLoad。
function initNav(page) {
  try {
    const info = wx.getWindowInfo()
    const menu = wx.getMenuButtonBoundingClientRect()
    if (!info || !menu) return
    const statusBarHeight = info.statusBarHeight || 0
    const navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height
    const navPadRight = info.windowWidth - menu.left + 8
    page.setData({
      statusBarHeight,
      navBarHeight: navBarHeight > 0 ? navBarHeight : 44,
      navPadRight: navPadRight > 0 ? navPadRight : 96,
    })
  } catch (e) {}
}

// 吸顶导航栏滚动差值同步（兼容页面 onPageScroll 与 Skyline scroll-view bindscroll）
function syncNavCompact(page, scrollTop, threshold = 36) {
  let top = 0
  if (typeof scrollTop === 'number') {
    top = scrollTop
  } else if (scrollTop && scrollTop.detail && typeof scrollTop.detail.scrollTop === 'number') {
    top = scrollTop.detail.scrollTop
  } else if (scrollTop && typeof scrollTop.scrollTop === 'number') {
    top = scrollTop.scrollTop
  }
  const next = top > threshold
  if (page && page.data && next !== !!page.data.navCompact) {
    page.setData({ navCompact: next })
  }
}

// 标记跳过下一次 onShow 重载（解决 wx.previewImage / 系统选择框关闭回页触发 onShow 闪 loading）
function markSkipShow(page) {
  if (page) page._skipShowReload = true
}

function consumeSkipShow(page) {
  if (page && page._skipShowReload) {
    page._skipShowReload = false
    return true
  }
  return false
}

// 页面级定时器统一管理（随 teardown 自动全清，杜绝卸载后 setData 与 ASI 手写数组清理风险）
function setTimer(page, key, fn, ms) {
  if (!page) return null
  if (!page._timers) page._timers = Object.create(null)
  if (page._timers[key] !== undefined) clearTimeout(page._timers[key])
  const id = setTimeout(() => {
    if (page._timers) delete page._timers[key]
    fn()
  }, ms)
  page._timers[key] = id
  return id
}

function setIntervalTimer(page, key, fn, ms) {
  if (!page) return null
  if (!page._intervals) page._intervals = Object.create(null)
  if (page._intervals[key] !== undefined) clearInterval(page._intervals[key])
  const id = setInterval(fn, ms)
  page._intervals[key] = id
  return id
}

function clearTimers(page) {
  if (!page) return
  if (page._timers) {
    const keys = Object.keys(page._timers)
    for (let i = 0; i < keys.length; i++) {
      clearTimeout(page._timers[keys[i]])
      delete page._timers[keys[i]]
    }
  }
  if (page._intervals) {
    const keys = Object.keys(page._intervals)
    for (let i = 0; i < keys.length; i++) {
      clearInterval(page._intervals[keys[i]])
      delete page._intervals[keys[i]]
    }
  }
}

// 短时高频多路异步回填合并 setData（如首屏 3~5 个并行接口陆续回来，delayMs 窗口内合为一次通信）
function installBufferedSetData(page, delayMs = 60) {
  if (!page || typeof page.setData !== 'function') return () => {}
  let pending = null
  let timer = null

  function flush() {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
    if (!pending) return
    const patch = pending
    pending = null
    page.setData(patch)
  }

  function push(patch) {
    if (!patch || typeof patch !== 'object') return
    pending = Object.assign(pending || {}, patch)
    if (timer === null) {
      timer = setTimeout(flush, delayMs)
    }
  }

  page._bufferedFlushCleanup = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
    pending = null
  }

  return Object.assign(push, { flush })
}

// 启动骨架时序。mock 页随后直接 markDone；接后端页在 fetch.finally 里 markDone。
function initSkeleton(page, cfg) {
  if (page._sk) teardown(page) // 重入（如 reload 复位骨架）先清旧 timer，防旧句柄丢失后仍 fire setData
  page._sk = {
    cfg: Object.assign({}, DEFAULT_SK, cfg || {}),
    startedAt: Date.now(),
    done: 0,
    maxTimer: null,
    minTimer: null,
    contentTimer: null,
  }
  page._sk.maxTimer = setTimeout(() => hideSkeleton(page, true), page._sk.cfg.MAX_TIMEOUT_MS)
}

// 标记一路数据就绪（多数据源页可多次调用；任一路就绪即揭示，渐进——非等齐所有源）。
function markDone(page) {
  if (!page._sk) return
  page._sk.done += 1
  hideSkeleton(page, false)
}

// 揭示内容：满足「已就绪(或 force 超时兜底) + 满足最短展示时长」才收骨架。
// force=true 为 MAX_TIMEOUT 兜底，不等 done。
function hideSkeleton(page, force) {
  const sk = page._sk
  if (!sk || !page.data.isLoading) return
  if (!force && sk.done < 1) return
  clearTimeout(sk.maxTimer)
  const remain = sk.cfg.MIN_DISPLAY_MS - (Date.now() - sk.startedAt)
  const hide = () => {
    page.setData({ isLoading: false })
    // content-gate：骨架收起后下一 tick 揭示内容，规避同帧闪烁
    sk.contentTimer = setTimeout(() => page.setData({ contentReady: true }), 50)
  }
  if (remain > 0) sk.minTimer = setTimeout(hide, remain)
  else hide()
}

// onUnload 调用：清理全部 timer（骨架 max/min/content + 页面业务 timer + 缓冲 setData），杜绝 setData-after-unload 告警。
function teardown(page) {
  if (!page) return
  const sk = page._sk
  if (sk) {
    clearTimeout(sk.maxTimer)
    clearTimeout(sk.minTimer)
    clearTimeout(sk.contentTimer)
  }
  clearTimers(page)
  if (typeof page._bufferedFlushCleanup === 'function') {
    page._bufferedFlushCleanup()
    page._bufferedFlushCleanup = null
  }
}

// 返回上一页；深链首页无栈可退时兜底 switchTab 到指定 tab。
function goBack(fallbackTab) {
  wx.navigateBack({
    delta: 1,
    fail: () => wx.switchTab({
      url: fallbackTab || '/pages/home/index',
      fail: () => wx.reLaunch({ url: fallbackTab || '/pages/home/index' }),
    }),
  })
}

module.exports = {
  navData,
  initNav,
  syncNavCompact,
  markSkipShow,
  consumeSkipShow,
  setTimer,
  setIntervalTimer,
  clearTimers,
  installBufferedSetData,
  initSkeleton,
  markDone,
  hideSkeleton,
  teardown,
  goBack,
}
