// utils/remoteSiteConfig.js — 远程静态站点配置拉取
// 原实现：wx.request 拉 CDN configData.json，随机数破缓存，success 直接落 store，
// 无重试、无兜底、无缓存——CDN 抖动或断网时 siteResources 为空导致页面塌陷。
// 本版补强：① success 落 storage 缓存；② 失败读 storage 兜底；③ endpoint/onError 注入化。
// endpoint 与业务字段全部由调用方注入，util 不含任何业务域名/字段。CJS：与 node 单测共用。
//
// 用法：
//   const { fetchRemoteSiteConfig } = require('../utils/remoteSiteConfig')
//   fetchRemoteSiteConfig({ endpoint: 'https://cdn.example.com/app/' })
//     .then((data) => { /* 落 store 用合并：Object.assign({}, store.siteResources, data)，
//                         整体替换会冲掉其他异步先写进去的子字段（如单独接口拉的分享图） */ })
//     .catch(() => { /* 首拉失败且无缓存，交调用方决定 */ })

var DEFAULT_FILE = 'configData.json'
var DEFAULT_CACHE_KEY = 'remote_site_config'

// 拼 URL：endpoint 尾随斜杠归一 + 文件名 + 随机数破 CDN 缓存
function buildUrl(endpoint, file) {
  var base = String(endpoint || '')
  if (base && base.charAt(base.length - 1) !== '/') base += '/'
  var sep = file.indexOf('?') === -1 ? '?' : '&'
  return base + file + sep + 'v=' + Date.now() + '_' + Math.floor(Math.random() * 100000)
}

// 读 storage 缓存兜底；带 ttl 校验（ttl<=0 表示永不过期，仅作断网兜底）
function readCache(cacheKey, ttl) {
  try {
    var raw = wx.getStorageSync(cacheKey)
    if (!raw || typeof raw !== 'object') return null
    if (ttl > 0 && raw.savedAt && Date.now() - raw.savedAt > ttl) return null
    return Object.prototype.hasOwnProperty.call(raw, 'data') ? raw.data : null
  } catch (e) {
    return null
  }
}

function writeCache(cacheKey, data) {
  try {
    wx.setStorageSync(cacheKey, { savedAt: Date.now(), data: data })
  } catch (e) {
    // storage 满/禁用时静默：缓存只是增益，不阻塞主流程
  }
}

/**
 * 拉取远程静态配置。
 * @param {Object} options
 * @param {string} options.endpoint   必填。配置文件所在 CDN 目录（如 https://cdn.x.com/app/）。
 * @param {string} [options.file]      配置文件名，默认 configData.json。
 * @param {string} [options.cacheKey]  storage 缓存键，默认 remote_site_config。
 * @param {number} [options.cacheTtl]  缓存有效期(ms)，默认 0=不过期(纯断网兜底)。
 * @param {boolean} [options.cacheFirst] 为 true 时命中未过期缓存先返回、后台仍刷新。默认 false。
 * @param {number} [options.timeout]   请求超时(ms)，默认 8000。
 * @param {Function} [options.onError] 失败回调，入参 { error, fallback }。
 * @param {Function} [options.request] 注入请求实现（默认 wx.request），便于单测。
 * @returns {Promise<Object>} 解析为配置对象；网络失败时回退缓存，无缓存则 reject。
 */
function fetchRemoteSiteConfig(options) {
  var opts = options || {}
  var endpoint = opts.endpoint
  var file = opts.file || DEFAULT_FILE
  var cacheKey = opts.cacheKey || DEFAULT_CACHE_KEY
  var cacheTtl = typeof opts.cacheTtl === 'number' ? opts.cacheTtl : 0
  var timeout = typeof opts.timeout === 'number' ? opts.timeout : 8000
  var onError = typeof opts.onError === 'function' ? opts.onError : function () {}
  var request = typeof opts.request === 'function' ? opts.request : (typeof wx !== 'undefined' ? wx.request : null)

  if (!endpoint) {
    return Promise.reject(new Error('remoteSiteConfig: endpoint 必填'))
  }
  if (!request) {
    return Promise.reject(new Error('remoteSiteConfig: 无可用 request 实现'))
  }

  // cacheFirst：命中未过期缓存立即返回，同时后台静默刷新缓存
  if (opts.cacheFirst) {
    var cached = readCache(cacheKey, cacheTtl)
    if (cached != null) {
      refresh(request, endpoint, file, cacheKey, timeout).catch(function () {})
      return Promise.resolve(cached)
    }
  }

  return refresh(request, endpoint, file, cacheKey, timeout).catch(function (error) {
    var fallback = readCache(cacheKey, 0) // 兜底不看 ttl：断网时旧配置也比空强
    onError({ error: error, fallback: fallback })
    if (fallback != null) return fallback
    throw error
  })
}

// 真正发起请求并在成功时写缓存
function refresh(request, endpoint, file, cacheKey, timeout) {
  return new Promise(function (resolve, reject) {
    request({
      url: buildUrl(endpoint, file),
      method: 'GET',
      dataType: 'json',
      timeout: timeout,
      header: { 'content-type': 'application/x-www-form-urlencoded' },
      success: function (res) {
        var data = res && res.data
        if (data == null) {
          reject(new Error('remoteSiteConfig: 空响应'))
          return
        }
        writeCache(cacheKey, data)
        resolve(data)
      },
      fail: function (err) {
        reject(err instanceof Error ? err : new Error((err && err.errMsg) || 'remoteSiteConfig: 请求失败'))
      }
    })
  })
}

module.exports = { fetchRemoteSiteConfig: fetchRemoteSiteConfig }
