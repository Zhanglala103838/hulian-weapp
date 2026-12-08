// utils/memCache.js — 轻量内存 TTL 缓存 + 同 key 并发去重
//
// 与 utils/prefetch.js（Storage 持久化 SWR，面向冷启动秒开）和 utils/singleFlight.js（无 key 无缓存，面向登录）互补：
// 专治 onShow 高频只读接口重复轰炸与微信 10 并发连接池排队阻塞。
//
// 用法：
//   const memCache = require('../../utils/memCache')
//   const data = await memCache.getOrFetch('user:profile', 30000, () => api.getProfile())
//   memCache.invalidate('user:') // 写操作或下拉刷新时按前缀精准失效

function createMemCache(options = {}) {
  const {
    maxEntries = 100,
    shouldCache = (res) => res !== undefined && res !== null,
    now = () => Date.now(),
  } = options

  const _cache = Object.create(null)
  const _inflight = Object.create(null)

  function evictIfNeeded() {
    if (!maxEntries || maxEntries <= 0) return
    const keys = Object.keys(_cache)
    if (keys.length < maxEntries) return
    // 先清理已过期条目，仍超上限则淘汰最早写入的条目
    const ts = now()
    for (let i = 0; i < keys.length; i++) {
      if (_cache[keys[i]].expiresAt <= ts) delete _cache[keys[i]]
    }
    const remain = Object.keys(_cache)
    if (remain.length >= maxEntries) {
      let oldestKey = remain[0]
      let oldestAt = _cache[oldestKey].createdAt
      for (let i = 1; i < remain.length; i++) {
        if (_cache[remain[i]].createdAt < oldestAt) {
          oldestKey = remain[i]
          oldestAt = _cache[oldestKey].createdAt
        }
      }
      delete _cache[oldestKey]
    }
  }

  function get(key) {
    const entry = _cache[key]
    if (!entry) return undefined
    if (entry.expiresAt <= now()) {
      delete _cache[key]
      return undefined
    }
    return entry.value
  }

  function set(key, value, ttlMs) {
    if (!(ttlMs > 0)) return
    evictIfNeeded()
    const ts = now()
    _cache[key] = { value, createdAt: ts, expiresAt: ts + ttlMs }
  }

  function getOrFetch(key, ttlMs, fetcher, customShouldCache) {
    const hit = get(key)
    if (hit !== undefined) return Promise.resolve(hit)
    if (_inflight[key]) return _inflight[key]

    const checkCache = typeof customShouldCache === 'function' ? customShouldCache : shouldCache
    const p = Promise.resolve()
      .then(() => fetcher())
      .then((res) => {
        if (ttlMs > 0 && checkCache(res)) {
          set(key, res, ttlMs)
        }
        return res
      })
      .finally(() => {
        if (_inflight[key] === p) delete _inflight[key]
      })

    _inflight[key] = p
    return p
  }

  function invalidate(prefix) {
    if (!prefix) return clear()
    const keys = Object.keys(_cache)
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].indexOf(prefix) === 0) delete _cache[keys[i]]
    }
  }

  function clear() {
    const keys = Object.keys(_cache)
    for (let i = 0; i < keys.length; i++) delete _cache[keys[i]]
  }

  function size() {
    return Object.keys(_cache).length
  }

  return { get, set, getOrFetch, invalidate, clear, size }
}

const defaultCache = createMemCache()

module.exports = {
  createMemCache,
  get: defaultCache.get,
  set: defaultCache.set,
  getOrFetch: defaultCache.getOrFetch,
  invalidate: defaultCache.invalidate,
  clear: defaultCache.clear,
  size: defaultCache.size,
}
