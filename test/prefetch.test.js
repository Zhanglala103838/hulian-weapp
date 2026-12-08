// test/prefetch.test.js — SWR 预取缓存单测（node:test，零依赖）
// 用内存 wx.*Storage 替身 + 可控 Date.now，验证：信封形状统一、不污染入参、TTL 新鲜度、未命中。
const { test } = require('node:test')
const assert = require('node:assert')

// 每个用例前重置内存 storage 替身
function installWx() {
  const store = {}
  global.wx = {
    getStorageSync: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : ''),
    setStorageSync: (k, v) => { store[k] = v },
    removeStorageSync: (k) => { delete store[k] },
  }
  return store
}

const { readCache, writeCache, clearCache, CACHE_TIME_FIELD } = require('../utils/prefetch.js')

test('writeCache 不污染调用方入参，readCache 交还纯数据', () => {
  installWx()
  const input = { a: 1, b: 2 }
  writeCache('k', input)
  assert.ok(!(CACHE_TIME_FIELD in input), '不得给调用方对象挂 _cacheTime')
  const r = readCache('k', 0)
  assert.deepStrictEqual(r.data, { a: 1, b: 2 }, '读回不含元数据杂质')
  assert.strictEqual(r.hit, true)
})

test('对象/数组/原始值形状一致，无需按类型解包', () => {
  installWx()
  writeCache('obj', { x: 1 })
  writeCache('arr', [1, 2, 3])
  writeCache('str', 'hello')
  writeCache('zero', 0)
  writeCache('bool', false)
  assert.deepStrictEqual(readCache('obj', 0).data, { x: 1 })
  assert.deepStrictEqual(readCache('arr', 0).data, [1, 2, 3])
  assert.strictEqual(readCache('str', 0).data, 'hello')
  // 落盘的 falsy 原始值也能命中（信封是对象，不会被误判为未命中）
  const z = readCache('zero', 0)
  assert.strictEqual(z.hit, true)
  assert.strictEqual(z.data, 0)
  assert.strictEqual(readCache('bool', 0).data, false)
})

test('TTL 新鲜度判断（用可控时钟，无 sleep）', () => {
  installWx()
  const realNow = Date.now
  try {
    let now = 1000
    Date.now = () => now
    writeCache('f', { v: 1 }) // 时间戳 = 1000
    now = 1000 + 200
    assert.strictEqual(readCache('f', 500).fresh, true, '200ms < 500ms → 新鲜')
    now = 1000 + 600
    assert.strictEqual(readCache('f', 500).fresh, false, '600ms > 500ms → 陈旧')
    assert.strictEqual(readCache('f', 0).fresh, true, 'ttl<=0 → 永不过期')
  } finally {
    Date.now = realNow
  }
})

test('未命中返回 hit=false / data=null', () => {
  installWx()
  const r = readCache('nope', 500)
  assert.strictEqual(r.hit, false)
  assert.strictEqual(r.data, null)
  assert.strictEqual(r.fresh, false)
})

test('clearCache 删除后不再命中', () => {
  installWx()
  writeCache('a', { v: 1 })
  writeCache('b', { v: 2 })
  clearCache(['a', 'b'])
  assert.strictEqual(readCache('a', 0).hit, false)
  assert.strictEqual(readCache('b', 0).hit, false)
})
