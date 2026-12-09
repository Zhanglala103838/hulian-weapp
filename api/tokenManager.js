// api/tokenManager.js — 认证凭证内存缓存 + 就绪队列 + 单飞前置登录
//
// 解决三个双后端/冷启动高频问题：
//   1. 内存缓存 token，避免每次发请求都调用 wx.getStorageSync 阻塞主线程；
//   2. whenReady(cb) 就绪队列：冷启动非关键上报/预取若此时副后端尚未拿到 token，先排队待 setToken 后统一放行，不打无谓 401；
//   3. ensureToken() 单飞前置登录：无 token 时合并并发登录请求，拿到 token 再发业务请求。

const { singleFlight } = require('../utils/singleFlight')

function createTokenManager(options = {}) {
  const {
    storageKey = 'auth_token',
    loginFn = null,
    storage = typeof wx !== 'undefined' ? wx : null,
  } = options

  let _loaded = false
  let _token = ''
  let _readyQueue = []

  function loadOnce() {
    if (_loaded) return _token
    _loaded = true
    if (storage && typeof storage.getStorageSync === 'function') {
      try {
        _token = storage.getStorageSync(storageKey) || ''
      } catch (e) {
        _token = ''
      }
    }
    return _token
  }

  function getToken() {
    return loadOnce()
  }

  function flushReadyQueue(token) {
    if (!_readyQueue.length) return
    const list = _readyQueue.splice(0)
    for (let i = 0; i < list.length; i++) {
      try {
        list[i](token)
      } catch (e) {}
    }
  }

  function setToken(token) {
    _loaded = true
    _token = token || ''
    if (storage) {
      try {
        if (_token && typeof storage.setStorageSync === 'function') {
          storage.setStorageSync(storageKey, _token)
        } else if (!_token && typeof storage.removeStorageSync === 'function') {
          storage.removeStorageSync(storageKey)
        }
      } catch (e) {}
    }
    if (_token) flushReadyQueue(_token)
  }

  function clearToken() {
    setToken('')
  }

  function whenReady(cb) {
    if (typeof cb !== 'function') return
    const current = getToken()
    if (current) {
      cb(current)
    } else {
      _readyQueue.push(cb)
    }
  }

  const runLogin = typeof loginFn === 'function'
    ? singleFlight(() =>
        Promise.resolve(loginFn()).then((tok) => {
          if (tok) setToken(tok)
          return getToken()
        })
      )
    : null

  function ensureToken() {
    const current = getToken()
    if (current) return Promise.resolve(current)
    if (!runLogin) return Promise.resolve('')
    return runLogin()
  }

  return {
    getToken,
    setToken,
    clearToken,
    whenReady,
    ensureToken,
  }
}

const tokenManager = createTokenManager()

module.exports = { createTokenManager, tokenManager }
