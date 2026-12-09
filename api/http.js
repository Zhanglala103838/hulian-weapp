// api/http.js — 请求工厂。零模块依赖：baseUrl / getToken / onUnauthorized 全部注入

// 401/未登录防重复触发：模块级共享，mainHttp/subHttp 并发未登录也只触发一次重登
let unauthorizedFired = false
const DEFAULT_TIMEOUT_MS = 15000
const TOKEN_INVALID_CODES = [303, 409]

function attachReqMeta(target, meta) {
  if (!target || typeof target !== 'object') return target
  try {
    Object.defineProperty(target, '__reqMeta', {
      value: meta,
      enumerable: false,
      configurable: true,
    })
  } catch (e) {}
  return target
}

function createHttp(baseUrl, options = {}) {
  const {
    tokenHeader = 'TOKEN',
    getToken = () => '',
    // 每个请求都携带的静态头（如多租户或应用端标识头；兼容 headers 别名）
    baseHeader = options.headers || {},
    onUnauthorized = () => {},
    // 可选：token 失效时单飞静默刷新凭证钩子（返回 Promise<boolean>，true 则自动重放一次原请求；失败或重放仍未授权则降级走 onUnauthorized）
    onTokenInvalid = null,
    // HTTP 200 但业务信封表示未登录/凭证过期（如业务码 303 / 409）时同样走未登录恢复链路
    isUnauthorizedBody = null,
    onError = (msg) => wx.showToast({ title: msg || '网络异常，请稍后重试', icon: 'none' }),
    onMetrics = null,
    timeout: defaultTimeout = DEFAULT_TIMEOUT_MS,
    noCache = false,
    silentStatuses = [401, 404],
  } = options
  const checkUnauthorizedBody =
    typeof isUnauthorizedBody === 'function'
      ? isUnauthorizedBody
      : typeof onTokenInvalid === 'function'
        ? (body) => Boolean(body && typeof body === 'object' && TOKEN_INVALID_CODES.includes(body.code))
        : null

  function fireUnauthorized(skipAuth) {
    if (skipAuth || unauthorizedFired) return
    unauthorizedFired = true
    onUnauthorized()
    const t = setTimeout(() => {
      unauthorizedFired = false
    }, 3000)
    if (t && typeof t.unref === 'function') t.unref()
  }

  // skipAuth（兼容 skipAuthRefresh）：本请求的 401/未登录体只 reject、不触发 onTokenInvalid / onUnauthorized。
  // 登录/绑定等认证请求必须带上，避免静默重登 + 重放等待自己（自锁）。
  function request(reqOpts, _retried = false) {
    const {
      url,
      data = {},
      method = 'GET',
      header = {},
      skipAuth = false,
      skipAuthRefresh = false,
      timeout = defaultTimeout,
      silent = false,
      silentError = false,
    } = reqOpts || {}
    const effectiveSkipAuth = Boolean(skipAuth || skipAuthRefresh)
    const effectiveSilent = Boolean(silent || silentError)
    const startedAt = Date.now()
    const fullUrl = /^https?:\/\//.test(url) ? url : baseUrl + url
    const emitMetrics = (payload) => {
      if (typeof onMetrics !== 'function') return
      try {
        onMetrics(Object.assign({ url: fullUrl, method, durMs: Date.now() - startedAt }, payload))
      } catch (e) {}
    }

    const handleAuthInvalid = (rawPayload, meta, resolve, reject) => {
      if (!effectiveSkipAuth && !_retried && typeof onTokenInvalid === 'function') {
        Promise.resolve()
          .then(() => onTokenInvalid())
          .then((relogined) => {
            if (relogined) {
              request(reqOpts, true).then(resolve, reject)
              return
            }
            fireUnauthorized(effectiveSkipAuth)
            reject(attachReqMeta(rawPayload, meta))
          })
          .catch(() => {
            fireUnauthorized(effectiveSkipAuth)
            reject(attachReqMeta(rawPayload, meta))
          })
        return
      }
      fireUnauthorized(effectiveSkipAuth)
      reject(attachReqMeta(rawPayload, meta))
    }

    return new Promise((resolve, reject) => {
      const token = getToken()
      wx.request({
        url: fullUrl,
        method,
        data,
        timeout,
        enableHttp2: true,
        header: Object.assign(
          { 'content-type': 'application/json;charset=utf-8' },
          baseHeader,
          noCache ? { 'Cache-Control': 'no-cache', Pragma: 'no-cache' } : {},
          token ? { [tokenHeader]: token } : {},
          header
        ),
        success: (res) => {
          const code = res.statusCode
          if ((code >= 200 && code < 300) || code === 304) {
            if (typeof checkUnauthorizedBody === 'function' && checkUnauthorizedBody(res.data)) {
              const meta = {
                url: fullUrl,
                method,
                statusCode: code,
                unauthorizedBody: true,
                durMs: Date.now() - startedAt,
                networkFail: false,
              }
              emitMetrics({ ok: false, statusCode: code, unauthorizedBody: true, skipAuth: effectiveSkipAuth })
              handleAuthInvalid(res.data, meta, resolve, reject)
              return
            }
            emitMetrics({ ok: true, statusCode: code })
            return resolve(res.data)
          }
          const meta = { url: fullUrl, method, statusCode: code, durMs: Date.now() - startedAt, networkFail: false }
          emitMetrics({ ok: false, statusCode: code, skipAuth: effectiveSkipAuth })
          if (code === 401) {
            handleAuthInvalid(res.data, meta, resolve, reject)
            return
          }
          if (!effectiveSilent && silentStatuses.indexOf(code) === -1) {
            onError(res.data && res.data.msg)
          }
          reject(attachReqMeta(res.data, meta))
        },
        fail: (err) => {
          const meta = { url: fullUrl, method, statusCode: 0, durMs: Date.now() - startedAt, networkFail: true }
          emitMetrics({ ok: false, statusCode: 0, networkFail: true, errMsg: err && err.errMsg })
          if (!effectiveSilent) onError()
          reject(attachReqMeta(err, meta))
        },
      })
    })
  }

  const shortcut = (m) => (url, data, opt = {}) => request(Object.assign({ url, data, method: m }, opt))
  return { request, get: shortcut('GET'), post: shortcut('POST'), put: shortcut('PUT'), del: shortcut('DELETE') }
}

module.exports = { createHttp, TOKEN_INVALID_CODES }
