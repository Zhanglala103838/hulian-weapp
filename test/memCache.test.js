const test = require('node:test')
const assert = require('node:assert/strict')
const { createMemCache } = require('../utils/memCache')

test('命中 TTL 缓存与过期后重新拉取', async () => {
  let clock = 1000
  let calls = 0
  const cache = createMemCache({ now: () => clock })
  const fetcher = () => {
    calls += 1
    return Promise.resolve({ n: calls })
  }

  const r1 = await cache.getOrFetch('user:1', 5000, fetcher)
  const r2 = await cache.getOrFetch('user:1', 5000, fetcher)
  assert.equal(calls, 1)
  assert.deepEqual(r1, { n: 1 })
  assert.deepEqual(r2, { n: 1 })

  clock += 5001
  const r3 = await cache.getOrFetch('user:1', 5000, fetcher)
  assert.equal(calls, 2)
  assert.deepEqual(r3, { n: 2 })
})

test('同 key 并发请求自动合并单飞', async () => {
  let calls = 0
  const cache = createMemCache()
  const fetcher = () =>
    new Promise((resolve) => {
      calls += 1
      setTimeout(() => resolve('ok'), 10)
    })

  const [a, b, c] = await Promise.all([
    cache.getOrFetch('k', 1000, fetcher),
    cache.getOrFetch('k', 1000, fetcher),
    cache.getOrFetch('k', 1000, fetcher),
  ])
  assert.equal(calls, 1)
  assert.equal(a, 'ok')
  assert.equal(b, 'ok')
  assert.equal(c, 'ok')
})

test('invalidate 按前缀失效与 maxEntries 上限淘汰', () => {
  let clock = 100
  const cache = createMemCache({ maxEntries: 2, now: () => clock })
  cache.set('order:1', 1, 5000)
  clock += 10
  cache.set('order:2', 2, 5000)
  clock += 10
  cache.set('user:1', 3, 5000) // 超上限淘汰最早写入的 order:1
  assert.equal(cache.get('order:1'), undefined)
  assert.equal(cache.get('order:2'), 2)
  assert.equal(cache.get('user:1'), 3)

  cache.invalidate('order:')
  assert.equal(cache.get('order:2'), undefined)
  assert.equal(cache.get('user:1'), 3)
})

test('shouldCache 返回 false 时不写入缓存', async () => {
  let calls = 0
  const cache = createMemCache({ shouldCache: (r) => r && r.ok === true })
  const fetcher = () => {
    calls += 1
    return Promise.resolve({ ok: false })
  }
  await cache.getOrFetch('bad', 5000, fetcher)
  await cache.getOrFetch('bad', 5000, fetcher)
  assert.equal(calls, 2)
})
