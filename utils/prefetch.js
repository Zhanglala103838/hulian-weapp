/**
 * prefetch.js — 启动预取 · stale-while-revalidate 通用工具
 *
 * 合并自三处同构的启动预取逻辑：先用本地缓存秒开，后台静默拉取最新数据回写，
 * 失败时保留旧缓存兜底并做有限重试。适用于「隐私条款 / 页面权限 / 页面映射」这类
 * 变更不频繁、可容忍短暂陈旧的启动期数据。
 *
 * 设计约定：
 *  - fetcher 由调用方注入，负责发请求 + 解析出「要缓存的纯数据」。
 *    身份参数（identityType / token 等）在调用方闭包里注入，本工具不感知业务。
 *    约定：拿到有效数据 -> resolve(data)；无数据或失败 -> reject（触发兜底/重试）。
 *  - 缓存统一以信封 { value, _cacheTime } 落盘：value 是纯业务数据、_cacheTime 是时间戳。
 *    读回时只交还 value，元数据不泄进业务数据；且对「对象/数组/原始值」形状一致，
 *    调用方无需按类型分支解包。writeCache 不改写调用方传入的对象（无副作用）。
 *  - 纯原生 wx.getStorageSync / wx.setStorageSync，无任何全局状态耦合。
 */

var DEFAULT_TTL = 5 * 60 * 1000 // 5 分钟
var CACHE_TIME_FIELD = '_cacheTime'

/**
 * 读缓存并判断新鲜度。返回的 data 已从信封解包为纯业务数据（不含 _cacheTime）。
 * @param {string} key
 * @param {number} [ttl] 毫秒；<=0 表示永不过期（只要有缓存就算新鲜）
 * @returns {{ data: any, hit: boolean, fresh: boolean, cacheTime: number }}
 */
function readCache(key, ttl) {
  var raw = ''
  try {
    raw = wx.getStorageSync(key)
  } catch (e) {
    raw = ''
  }
  var hit = raw !== '' && raw !== null && raw !== undefined
  var value = null
  var cacheTime = 0
  if (hit) {
    if (raw && typeof raw === 'object' && CACHE_TIME_FIELD in raw) {
      // 本工具写入的信封：解包出纯业务数据
      value = raw.value
      cacheTime = raw[CACHE_TIME_FIELD] || 0
    } else {
      // 容错：非本工具写入的裸缓存，原样交还、无时间戳
      value = raw
      cacheTime = 0
    }
  }
  var fresh = false
  if (hit) {
    if (!ttl || ttl <= 0) {
      fresh = true
    } else {
      fresh = cacheTime > 0 && (Date.now() - cacheTime) < ttl
    }
  }
  return { data: value, hit: hit, fresh: fresh, cacheTime: cacheTime }
}

/**
 * 把业务数据装进信封 { value, _cacheTime } 写入 storage。
 * 对「对象/数组/原始值」一视同仁，且不改写传入的 data（无副作用）。
 * @returns {{ value: any, _cacheTime: number }} 实际写入 storage 的信封
 */
function writeCache(key, data) {
  var payload = { value: data }
  payload[CACHE_TIME_FIELD] = Date.now()
  try {
    wx.setStorageSync(key, payload)
  } catch (e) {}
  return payload
}

/**
 * 后台拉取 + 有限重试，成功回写缓存，失败静默（保留旧缓存兜底）。
 * @param {string} key
 * @param {() => Promise<any>} fetcher
 * @param {{ retry?: number, retryDelay?: number, onRefresh?: Function, onError?: Function }} opts
 * @returns {Promise<any>} resolve 最新数据；全部重试失败则 reject
 */
function revalidate(key, fetcher, opts) {
  opts = opts || {}
  var retry = typeof opts.retry === 'number' ? opts.retry : 1
  var retryDelay = typeof opts.retryDelay === 'number' ? opts.retryDelay : 1000

  function attempt(left) {
    return Promise.resolve()
      .then(function () { return fetcher() })
      .then(function (data) {
        if (data === undefined || data === null) {
          // fetcher 未产出有效数据，视为失败以触发兜底/重试
          return Promise.reject(new Error('prefetch: empty data'))
        }
        writeCache(key, data)
        if (typeof opts.onRefresh === 'function') {
          try { opts.onRefresh(data) } catch (e) {}
        }
        return data
      })
      .catch(function (err) {
        if (left > 0) {
          return new Promise(function (resolve) {
            setTimeout(resolve, retryDelay)
          }).then(function () { return attempt(left - 1) })
        }
        if (typeof opts.onError === 'function') {
          try { opts.onError(err) } catch (e) {}
        }
        return Promise.reject(err)
      })
  }

  return attempt(retry)
}

/**
 * 主入口：stale-while-revalidate 预取。
 *
 * 行为：
 *  1. 立刻读本地缓存（stale）——同步可用，供调用方秒开渲染。
 *  2. 若缓存缺失或已过 ttl，后台调用 fetcher 拉最新数据回写（含重试兜底）。
 *  3. 缓存仍新鲜时默认跳过网络（force=true 可强制刷新）。
 *
 * @param {string} key storage 键名
 * @param {() => Promise<any>} fetcher 注入的取数函数，resolve 出「要缓存的纯数据」
 * @param {object} [options]
 * @param {number} [options.ttl=300000] 新鲜期（毫秒）
 * @param {number} [options.retry=1] 后台刷新失败重试次数
 * @param {number} [options.retryDelay=1000] 重试间隔（毫秒）
 * @param {boolean} [options.force=false] 忽略新鲜度强制刷新
 * @param {Function} [options.onRefresh] 后台刷新成功回调(data)
 * @param {Function} [options.onError] 全部重试失败回调(err)
 * @returns {{ cached: any, fresh: boolean, refresh: Promise<any>|null }}
 *          cached: 当前缓存（可能为 null）；fresh: 缓存是否新鲜；
 *          refresh: 后台刷新 Promise（未触发刷新时为 null）
 */
function prefetchToStorage(key, fetcher, options) {
  options = options || {}
  var ttl = typeof options.ttl === 'number' ? options.ttl : DEFAULT_TTL

  var snapshot = readCache(key, ttl)
  var refresh = null

  if (options.force || !snapshot.fresh) {
    refresh = revalidate(key, fetcher, {
      retry: options.retry,
      retryDelay: options.retryDelay,
      onRefresh: options.onRefresh,
      onError: options.onError
    })
    // 静默兜底：调用方不接 refresh 时也不抛未捕获 rejection
    refresh.catch(function () {})
  }

  return { cached: snapshot.data, fresh: snapshot.fresh, refresh: refresh }
}

/**
 * 手动清除某个预取缓存（如身份切换后需按新身份重取）。
 * @param {string|string[]} keys
 */
function clearCache(keys) {
  var list = Array.isArray(keys) ? keys : [keys]
  list.forEach(function (k) {
    try { wx.removeStorageSync(k) } catch (e) {}
  })
}

module.exports = {
  prefetchToStorage: prefetchToStorage,
  readCache: readCache,
  writeCache: writeCache,
  clearCache: clearCache,
  CACHE_TIME_FIELD: CACHE_TIME_FIELD
}
