// utils/safeNav.js — 安全导航与防重入路由守卫
//
// 解决四个微信路由高频坑：
//   1. 同一 tick 内多处异步回调并发双 reLaunch / switchTab 锁死 custom-tab-bar 与页面滚动 → 导航锁 + 600ms 同 URL 去重；
//   2. 对 tabBar 页面误调 wx.navigateTo 静默失败 → 按 tabPages 自动走 switchTab；
//   3. 页面栈满 10 层继续 navigateTo 失败 → 自动降级 redirectTo；
//   4. 冷启动单栈启动页同步 reLaunch 偶发锁死滚动 → 跳非 tab 页优先 redirectTo，失败再降级 reLaunch。

const MAX_PAGE_STACK = 10
const DEDUP_WINDOW_MS = 600

function normalizePath(url) {
  if (!url || typeof url !== 'string') return ''
  const path = url.split('?')[0].trim()
  return path.charAt(0) === '/' ? path : '/' + path
}

function createSafeNavigator(options = {}) {
  const {
    tabPages = [],
    homeTab = '/pages/home/index',
    dedupMs = DEDUP_WINDOW_MS,
    wxApi = null,
    getPages = null,
    now = () => Date.now(),
  } = options

  const resolveWx = () => wxApi || (typeof wx !== 'undefined' ? wx : null)
  const resolvePages = () => {
    const fn = getPages || (typeof getCurrentPages === 'function' ? getCurrentPages : null)
    return typeof fn === 'function' ? fn() || [] : []
  }

  const tabSet = new Set(tabPages.map(normalizePath))
  let _lastUrl = ''
  let _lastAt = 0
  let _navigating = false

  function isTabPage(url) {
    return tabSet.has(normalizePath(url))
  }

  function runWxNav(method, url) {
    return new Promise((resolve, reject) => {
      const api = resolveWx()
      if (!api || typeof api[method] !== 'function') {
        return reject(new Error(`safeNav: 缺少 ${method}`))
      }
      api[method]({
        url,
        success: () => resolve({ method, url }),
        fail: (err) => reject(err),
      })
    })
  }

  function navigate(url, navOptions = {}) {
    if (!url || typeof url !== 'string') return Promise.resolve({ skipped: true })
    const { replace = false, force = false } = navOptions
    const ts = now()

    if (!force && (_navigating || (url === _lastUrl && ts - _lastAt < dedupMs))) {
      return Promise.resolve({ skipped: true, reason: 'dedup' })
    }

    _navigating = true
    _lastUrl = url
    _lastAt = ts

    const release = () => {
      _navigating = false
    }

    // 1. 目标是 tabBar 页：必须 switchTab（注意 switchTab 不支持带 query）
    if (isTabPage(url)) {
      const pureUrl = normalizePath(url)
      return runWxNav('switchTab', pureUrl)
        .catch(() => runWxNav('reLaunch', pureUrl))
        .finally(release)
    }

    // 2. 非 tabBar 页：页面栈满或显式 replace 走 redirectTo
    const pages = resolvePages()
    const method = replace || pages.length >= MAX_PAGE_STACK ? 'redirectTo' : 'navigateTo'
    return runWxNav(method, url)
      .catch(() => (method === 'navigateTo' ? runWxNav('redirectTo', url) : runWxNav('reLaunch', url)))
      .finally(release)
  }

  function goBackOrHome(fallbackTab, delta = 1) {
    const target = fallbackTab || homeTab
    const safeDelta = delta > 0 ? delta : 1
    const pages = resolvePages()
    const api = resolveWx()
    if (pages.length > safeDelta && api && typeof api.navigateBack === 'function') {
      return new Promise((resolve) => {
        api.navigateBack({
          delta: safeDelta,
          success: () => resolve({ method: 'navigateBack', delta: safeDelta }),
          fail: () => navigate(target, { force: true }).then(resolve),
        })
      })
    }
    return navigate(target, { force: true })
  }

  // 创建同步路由守卫（支持直接传目标 URL 字符串或 { shouldBlock, blockUrl, entryRoutes }；自动豁免目标拦截页自身，防死循环）
  function createGuard(guardOpts) {
    const normalizedOpts =
      typeof guardOpts === 'string'
        ? { shouldBlock: () => true, blockUrl: guardOpts, entryRoutes: [] }
        : guardOpts || {}
    const { shouldBlock, blockUrl, entryRoutes = [] } = normalizedOpts
    const blockPath = normalizePath(blockUrl)
    const entrySet = new Set(entryRoutes.map(normalizePath))
    return function checkGuard() {
      if (typeof shouldBlock !== 'function' || !shouldBlock()) return false
      const pages = resolvePages()
      const cur = pages.length ? normalizePath(pages[pages.length - 1].route) : ''
      if (cur === blockPath) return false // 自豁免
      // 冷启动单栈启动页优先 redirectTo，避免同步 reLaunch 偶发锁死滚动
      const useRedirect = pages.length === 1 && entrySet.has(cur)
      navigate(blockUrl, { replace: useRedirect }).catch(() => {})
      return true
    }
  }

  return { normalizePath, isTabPage, navigate, to: navigate, goBackOrHome, createGuard }
}

const safeNav = createSafeNavigator()

module.exports = {
  createSafeNavigator,
  normalizePath,
  safeNav,
  navigate: safeNav.navigate,
  to: safeNav.to,
  goBackOrHome: safeNav.goBackOrHome,
  createGuard: safeNav.createGuard,
}
