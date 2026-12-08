const test = require('node:test')
const assert = require('node:assert/strict')
const { createTokenManager } = require('../api/tokenManager')

function createMockStorage(initial = {}) {
  const map = Object.assign({}, initial)
  let reads = 0
  return {
    getReads: () => reads,
    getStorageSync: (k) => {
      reads += 1
      return map[k]
    },
    setStorageSync: (k, v) => { map[k] = v },
    removeStorageSync: (k) => { delete map[k] },
  }
}

test('Token 内存缓存只读一次 storage', () => {
  const storage = createMockStorage({ tok: 'abc' })
  const tm = createTokenManager({ storageKey: 'tok', storage })
  assert.equal(tm.getToken(), 'abc')
  assert.equal(tm.getToken(), 'abc')
  assert.equal(storage.getReads(), 1)
})

test('whenReady 在无 token 时排队，setToken 后按序统一放行', () => {
  const storage = createMockStorage()
  const tm = createTokenManager({ storageKey: 'tok', storage })
  const received = []
  tm.whenReady((t) => received.push('a:' + t))
  tm.whenReady((t) => received.push('b:' + t))
  assert.deepEqual(received, [])

  tm.setToken('xyz')
  assert.deepEqual(received, ['a:xyz', 'b:xyz'])

  // 已有 token 后立即执行
  tm.whenReady((t) => received.push('c:' + t))
  assert.deepEqual(received, ['a:xyz', 'b:xyz', 'c:xyz'])
})

test('ensureToken 并发单飞登录并写入 token', async () => {
  const storage = createMockStorage()
  let loginCalls = 0
  const tm = createTokenManager({
    storageKey: 'tok',
    storage,
    loginFn: () =>
      new Promise((resolve) => {
        loginCalls += 1
        setTimeout(() => resolve('fresh_tok'), 10)
      }),
  })
  const [t1, t2] = await Promise.all([tm.ensureToken(), tm.ensureToken()])
  assert.equal(loginCalls, 1)
  assert.equal(t1, 'fresh_tok')
  assert.equal(t2, 'fresh_tok')

  tm.clearToken()
  assert.equal(tm.getToken(), '')
})
