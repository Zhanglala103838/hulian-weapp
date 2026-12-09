// test/matchRoute.test.js — data-route 串解析四规则（纯函数，注入样例 config）
// navByRoute 依赖 wx（薄壳 IO）不在此测；此处锁 resolveAppRoute 的 tab/动态id/别名/兜底/未注册决策。
const { test } = require('node:test')
const assert = require('node:assert')
const { resolveAppRoute, DEFAULT_CONFIG } = require('../utils/matchRoute.js')

// 样例配置（通用占位，非业务）：覆盖四条规则
const CFG = {
  tabRouteToPage: { home: 'home', me: 'my' }, // route 'me' → 目录 'my'（段名≠目录名）
  registeredPages: ['profile', 'profile-edit', 'item-detail', 'settings', 'subscriptions'],
  dynamicRoutes: [
    { re: /^item\/(\w+)$/, page: () => 'item-detail', query: (m) => 'id=' + m[1] },
  ],
  routeAlias: { 'me/subscriptions': 'subscriptions' },
}

test('规则1：单段命中 tabRouteToPage → switchTab', () => {
  assert.deepStrictEqual(resolveAppRoute('home', CFG), { url: '/pages/home/index', tab: true })
  // 段名≠目录名：route 'me' 映射到目录 'my'
  assert.deepStrictEqual(resolveAppRoute('me', CFG), { url: '/pages/my/index', tab: true })
})

test('规则2：动态 id 正则 → navigateTo?query（目标已注册）', () => {
  assert.deepStrictEqual(resolveAppRoute('item/abc123', CFG), { url: '/pages/item-detail/index?id=abc123', tab: false })
})

test('规则2：动态 id 命中但目标页未注册 → null', () => {
  const cfg = { ...CFG, registeredPages: ['profile'] } // item-detail 不在册
  assert.strictEqual(resolveAppRoute('item/abc123', cfg), null)
})

test('规则3：别名命中 → navigateTo（目标已注册）', () => {
  assert.deepStrictEqual(resolveAppRoute('me/subscriptions', CFG), { url: '/pages/subscriptions/index', tab: false })
})

test('规则4：兜底 "-".join → 页 key（已注册）', () => {
  assert.deepStrictEqual(resolveAppRoute('profile/edit', CFG), { url: '/pages/profile-edit/index', tab: false })
  assert.deepStrictEqual(resolveAppRoute('settings', CFG), { url: '/pages/settings/index', tab: false })
})

test('未注册页 → null（调用方 toast 占位）', () => {
  assert.strictEqual(resolveAppRoute('nope/whatever', CFG), null)
})

test('优先级：动态 id 先于兜底 join（同一 route 只走一条）', () => {
  // 'item/x1' 命中 dynamicRoutes 得 item-detail?id=x1，而非兜底 'item-x1'
  const r = resolveAppRoute('item/x1', CFG)
  assert.strictEqual(r.url, '/pages/item-detail/index?id=x1')
})

test('非法/空输入 → null', () => {
  assert.strictEqual(resolveAppRoute('', CFG), null)
  assert.strictEqual(resolveAppRoute(null, CFG), null)
  assert.strictEqual(resolveAppRoute(undefined, CFG), null)
  assert.strictEqual(resolveAppRoute(123, CFG), null)
  assert.strictEqual(resolveAppRoute('///', CFG), null)
})

test('registeredPages 传 Set 或数组均可', () => {
  const cfgSet = { ...CFG, registeredPages: new Set(['settings']) }
  assert.deepStrictEqual(resolveAppRoute('settings', cfgSet), { url: '/pages/settings/index', tab: false })
})

test('缺省 config（DEFAULT_CONFIG 全空）任何 route 都 null', () => {
  assert.strictEqual(resolveAppRoute('home'), null)
  assert.strictEqual(resolveAppRoute('anything/here'), null)
  // DEFAULT_CONFIG 导出且四表皆空
  assert.deepStrictEqual(DEFAULT_CONFIG.tabRouteToPage, {})
  assert.deepStrictEqual(DEFAULT_CONFIG.registeredPages, [])
})

test('增强规则：支持 rootTab 根路径 "/"、子文件页目标（如 "item/detail"）与输入 query 参数保留合并', () => {
  const h5Cfg = {
    rootTab: 'home',
    tabRouteToPage: { shop: 'shop' },
    registeredPages: ['shop/detail', 'points'],
    dynamicRoutes: [{ re: /^shop\/([^/]+)$/, page: () => 'shop/detail', query: (m) => 'id=' + m[1] }],
  }
  assert.deepStrictEqual(resolveAppRoute('/', h5Cfg), { url: '/pages/home/index', tab: true })
  assert.deepStrictEqual(resolveAppRoute('/shop/7?from=banner', h5Cfg), {
    url: '/pages/shop/detail?id=7&from=banner',
    tab: false,
  })
  assert.deepStrictEqual(resolveAppRoute('/points?kind=earn', h5Cfg), {
    url: '/pages/points/index?kind=earn',
    tab: false,
  })
})
