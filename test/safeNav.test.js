const test = require('node:test')
const assert = require('node:assert/strict')
const { createSafeNavigator, safeNav, createGuard } = require('../utils/safeNav')

function createMockWx(overrides = {}) {
  const calls = []
  const make = (name) => (opt) => {
    calls.push({ method: name, url: opt.url, delta: opt.delta })
    if (overrides[name] === 'fail') return opt.fail && opt.fail(new Error('mock fail'))
    opt.success && opt.success()
  }
  return {
    calls,
    wxApi: {
      navigateTo: make('navigateTo'),
      redirectTo: make('redirectTo'),
      switchTab: make('switchTab'),
      reLaunch: make('reLaunch'),
      navigateBack: make('navigateBack'),
    },
  }
}

test('tabBar 页自动走 switchTab 并剥离 query', async () => {
  const { calls, wxApi } = createMockWx()
  const nav = createSafeNavigator({
    tabPages: ['pages/home/index', 'pages/my/index'],
    wxApi,
  })
  await nav.navigate('/pages/home/index?from=banner')
  assert.deepEqual(calls, [{ method: 'switchTab', url: '/pages/home/index', delta: undefined }])
})

test('600ms 内同 URL 重复触发自动去重', async () => {
  let clock = 1000
  const { calls, wxApi } = createMockWx()
  const nav = createSafeNavigator({ wxApi, now: () => clock })
  await nav.navigate('/pages/detail/index?id=1')
  const second = await nav.navigate('/pages/detail/index?id=1')
  assert.equal(second.skipped, true)
  assert.equal(calls.length, 1)

  clock += 700
  await nav.navigate('/pages/detail/index?id=1')
  assert.equal(calls.length, 2)
})

test('页面栈满 10 层时自动降级 redirectTo', async () => {
  const { calls, wxApi } = createMockWx()
  const nav = createSafeNavigator({
    wxApi,
    getPages: () => new Array(10).fill({ route: 'pages/x/index' }),
  })
  await nav.navigate('/pages/detail/index')
  assert.equal(calls[0].method, 'redirectTo')
})

test('goBackOrHome 无栈可退时兜底回首页 tab', async () => {
  const { calls, wxApi } = createMockWx()
  const nav = createSafeNavigator({
    tabPages: ['/pages/home/index'],
    homeTab: '/pages/home/index',
    wxApi,
    getPages: () => [{ route: 'pages/detail/index' }],
  })
  await nav.goBackOrHome()
  assert.equal(calls[0].method, 'switchTab')
  assert.equal(calls[0].url, '/pages/home/index')
})

test('createGuard 目标拦截页自豁免防死循环', () => {
  const { calls, wxApi } = createMockWx()
  let currentRoute = 'pages/blocked/index'
  const nav = createSafeNavigator({
    wxApi,
    getPages: () => [{ route: currentRoute }],
  })
  const guard = nav.createGuard({
    shouldBlock: () => true,
    blockUrl: '/pages/blocked/index',
  })
  assert.equal(guard(), false)
  assert.equal(calls.length, 0)

  currentRoute = 'pages/other/index'
  assert.equal(guard(), true)
  assert.equal(calls.length, 1)
})

test('默认单例 safeNav.to 与 createGuard 字符串简写开箱可用（兼容 ESM 命名导入与 CJS 导入）', async () => {
  const { calls, wxApi } = createMockWx()
  const prevWx = global.wx
  const prevGetPages = global.getCurrentPages
  try {
    global.wx = wxApi
    global.getCurrentPages = () => [{ route: 'pages/home/index' }]
    await safeNav.to('/pages/login/index')
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, '/pages/login/index')

    const goLogin = createGuard('/pages/login/index')
    global.getCurrentPages = () => [{ route: 'pages/login/index' }]
    assert.equal(goLogin(), false, '已在登录页时自豁免不重复压栈')
  } finally {
    global.wx = prevWx
    global.getCurrentPages = prevGetPages
  }
})
