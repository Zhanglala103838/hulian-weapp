// utils/matchRoute.js — 原型 data-route 字符串 → 小程序页面 URL 解析（纯函数 · 零 wx 依赖 · 可单测）
//
// 机制自业务项目 yh-football 抽出、剥离全部业务路由表。适用场景：原型/设计稿用
// data-route="a/b/c" 式路由串标注跳转意图（'/' 分段），本解析器把它映射为已注册页面的
// switchTab/navigateTo 目标；未建页返回 null，交调用方 toast 占位。
//
// ★ 配线 SSoT（唯一处）★：clone 项目新增页时只需改下面的 DEFAULT_CONFIG——
//   ① app.json pages 注册路由；
//   ② 把页 key 加进 registeredPages；
//   ③ 若 route 串 '-'.join 不等于页 key（别名）或带动态 id → 补 routeAlias / dynamicRoutes 一行；
// 即自动接通全站所有 data-route 入口，无需逐页改跳转逻辑。
//
// 四条解析规则（顺序即优先级）：
//   1) 单段命中 tabRouteToPage → switchTab（route 段名可能 ≠ 目录名，如 route 'me' → 目录 'my'）
//   2) dynamicRoutes 正则捕获动态 id → navigateTo?query（目标 page 须已注册）
//   3) routeAlias 命中别名 → navigateTo（目标 page 须已注册）
//   4) 兜底 '-'.join(route) 作页 key → navigateTo（须已注册）
// 全部未命中 → null。
//
// 下面的表默认全空（模板无业务）。测试通过传入 config 参数覆盖，clone 项目改 DEFAULT_CONFIG 或按需注入。

// 默认配置：clone 项目在此填自己的页面表；模板保持空。
// 注：DEFAULT_CONFIG 是可变单例——就地改它即全局生效（作 clone 项目 SSoT）；
//     若同项目需多套路由表并存，请给 resolveAppRoute/navByRoute 传 config 参数，勿 mutate 本默认对象。
const DEFAULT_CONFIG = {
  // tabBar 页：route 段 → 工程页目录 key。示例：{ home: 'home', me: 'my' }
  tabRouteToPage: {},
  // 已建可 navigateTo 的页 key 集合（数组或 Set）。示例：['profile', 'profile-edit', 'settings']
  registeredPages: [],
  // 动态 id 路由：{ re, page(m), query(m) }。命中且目标 page 已注册才 navigateTo。
  // 示例：{ re: /^item\/(\w+)$/, page: () => 'item-detail', query: (m) => 'id=' + m[1] }
  dynamicRoutes: [],
  // 别名：route 串 → 页 key（少数 '-'.join 不等于页 key 的情形）。示例：{ 'me/subscriptions': 'subscriptions' }
  routeAlias: {},
}

function pageUrl(key, query) {
  return '/pages/' + key + '/index' + (query ? '?' + query : '')
}

// 原型 route 串 → { url, tab }；未建页返回 null（调用方 toast 占位）。config 缺省用 DEFAULT_CONFIG。
function resolveAppRoute(route, config) {
  if (!route || typeof route !== 'string') return null
  const cfg = config || DEFAULT_CONFIG
  const tabMap = cfg.tabRouteToPage || {}
  const registered = cfg.registeredPages instanceof Set ? cfg.registeredPages : new Set(cfg.registeredPages || [])
  const dynamics = cfg.dynamicRoutes || []
  const alias = cfg.routeAlias || {}

  const parts = route.split('/').filter(Boolean)
  if (!parts.length) return null
  const head = parts[0]

  // 1. tab 页（单段）→ switchTab
  if (parts.length === 1 && tabMap[head]) {
    return { url: '/pages/' + tabMap[head] + '/index', tab: true }
  }
  // 2. 动态 id 路由
  for (const r of dynamics) {
    const m = r.re.exec(route)
    if (m) {
      const key = r.page(m)
      return registered.has(key) ? { url: pageUrl(key, r.query(m)), tab: false } : null
    }
  }
  // 3. 别名
  if (Object.prototype.hasOwnProperty.call(alias, route)) {
    const key = alias[route]
    return registered.has(key) ? { url: pageUrl(key), tab: false } : null
  }
  // 4. 兜底：'-'.join → 页 key
  const key = parts.join('-')
  return registered.has(key) ? { url: pageUrl(key), tab: false } : null
}

// wx 依赖：按原型 route 串跳转（tab→switchTab / 页→navigateTo / 未建→toast）。
// 仅运行时调用（wx 在函数体内引用，模块加载与单测不触达）。config 缺省用 DEFAULT_CONFIG。
function navByRoute(route, config) {
  const t = resolveAppRoute(route, config)
  if (!t) {
    wx.showToast({ title: '「' + route + '」开发中', icon: 'none' })
    return
  }
  const fail = () => wx.showToast({ title: '页面开发中', icon: 'none' })
  if (t.tab) wx.switchTab({ url: t.url, fail })
  else wx.navigateTo({ url: t.url, fail })
}

module.exports = { DEFAULT_CONFIG, resolveAppRoute, navByRoute }
