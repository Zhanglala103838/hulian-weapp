// utils/matchRoute.js — 原型 / H5 路由字符串 → 小程序页面 URL 解析（纯函数 · 零 wx 依赖 · 可单测）
//
// 适用场景：原型/设计稿或前后端共用契约用 H5 路径（如 '/'、'/quiz'、'/shop/3?from=home'、'item/abc'）
// 标注跳转意图，本解析器把它映射为已注册页面的 switchTab/navigateTo 目标；未建页返回 null。
//
// ★ 配线 SSoT（唯一处）★：clone 项目新增页时只需改 DEFAULT_CONFIG 或按需注入 config：
//   0) rootTab（可选）：根路径 '/' 对应的首页 tab 目录名（如 'home'）
//   1) 单段命中 tabRouteToPage → switchTab（route 段名可能 ≠ 目录名，如 route 'me' → 目录 'my'）
//   2) dynamicRoutes 正则捕获动态参数 → navigateTo?query（目标 page 须已注册；支持 'shop/detail' 子文件写法）
//   3) routeAlias 命中别名 → navigateTo（目标 page 须已注册）
//   4) 兜底 '-'.join(route) 作页 key → navigateTo（须已注册）
//   输入自带的 ?query 自动保留并追加在动态参数之后；全部未命中 → null。

const DEFAULT_CONFIG = {
  // 可选：H5 根路径 '/' 映射的 tab 目录名（如 'home'）；为空时不匹配 '/'
  rootTab: '',
  // tabBar 页：route 段 → 工程页目录 key。示例：{ home: 'home', me: 'my' }
  tabRouteToPage: {},
  // 已建可 navigateTo 的页 key 集合（数组或 Set）。支持目录名 'profile'（→ /pages/profile/index）或子路径 'shop/detail'（→ /pages/shop/detail）
  registeredPages: [],
  // 动态 id 路由：{ re, page(m), query(m) }。命中且目标 page 已注册才 navigateTo。
  dynamicRoutes: [],
  // 别名：route 串 → 页 key（少数 '-'.join 不等于页 key 的情形）。
  routeAlias: {},
}

function mergeQuery(q1, q2) {
  if (q1 && q2) return `${q1}&${q2}`
  return q1 || q2 || ''
}

function pageUrl(key, query) {
  const base = key.indexOf('/') >= 0 ? '/pages/' + key : '/pages/' + key + '/index'
  return base + (query ? '?' + query : '')
}

// 原型 route 串 → { url, tab }；未建页返回 null。config 缺省用 DEFAULT_CONFIG。
function resolveAppRoute(route, config) {
  if (!route || typeof route !== 'string') return null
  const cfg = config || DEFAULT_CONFIG
  const tabMap = cfg.tabRouteToPage || {}
  const registered = cfg.registeredPages instanceof Set ? cfg.registeredPages : new Set(cfg.registeredPages || [])
  const dynamics = cfg.dynamicRoutes || []
  const alias = cfg.routeAlias || {}

  const qIdx = route.indexOf('?')
  const rawPath = qIdx >= 0 ? route.slice(0, qIdx) : route
  const rawQuery = qIdx >= 0 ? route.slice(qIdx + 1) : ''

  if (rawPath === '/' && cfg.rootTab) {
    return { url: pageUrl(cfg.rootTab, rawQuery), tab: true }
  }

  const parts = rawPath.split('/').filter(Boolean)
  if (!parts.length) return null
  const normalizedRoute = parts.join('/')
  const head = parts[0]

  // 1. tab 页（单段）→ switchTab
  if (parts.length === 1 && tabMap[head]) {
    return { url: pageUrl(tabMap[head], rawQuery), tab: true }
  }
  // 2. 动态 id 路由
  for (const r of dynamics) {
    const m = r.re.exec(normalizedRoute)
    if (m) {
      const key = r.page(m)
      const dynQuery = typeof r.query === 'function' ? r.query(m) : ''
      return registered.has(key) ? { url: pageUrl(key, mergeQuery(dynQuery, rawQuery)), tab: false } : null
    }
  }
  // 3. 别名
  if (Object.prototype.hasOwnProperty.call(alias, normalizedRoute)) {
    const key = alias[normalizedRoute]
    return registered.has(key) ? { url: pageUrl(key, rawQuery), tab: false } : null
  }
  // 4. 兜底：'-'.join → 页 key
  const key = parts.join('-')
  return registered.has(key) ? { url: pageUrl(key, rawQuery), tab: false } : null
}

// wx 依赖：按原型 route 串跳转（tab→switchTab / 页→navigateTo / 未建→toast）。
function navByRoute(route, config) {
  const t = resolveAppRoute(route, config)
  if (!t) {
    wx.showToast({ title: '「' + route + '」开发中', icon: 'none' })
    return
  }
  const fail = () => wx.showToast({ title: '页面开发中', icon: 'none' })
  if (t.tab) wx.switchTab({ url: t.url.split('?')[0], fail })
  else wx.navigateTo({ url: t.url, fail })
}

module.exports = { DEFAULT_CONFIG, resolveAppRoute, navByRoute, pageUrl }
