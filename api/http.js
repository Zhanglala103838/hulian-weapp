// api/http.js — 请求工厂。零模块依赖：baseUrl/getToken/onUnauthorized 全部注入（refs spec §5.1）

// 401 防重复触发：模块级共享，mainHttp/subHttp 并发 401 也只跳一次登录
let unauthorizedFired = false
const DEFAULT_TIMEOUT_MS = 15000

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

export function createHttp(baseUrl, options = {}) {
  const {
    tokenHeader = 'TOKEN',
    getToken = () => '',
    onUnauthorized = () => {},
    onError = (msg) => wx.showToast({ title: msg || '网络异常，请稍后重试', icon: 'none' }),
    onMetrics = null,
    timeout: defaultTimeout = DEFAULT_TIMEOUT_MS,
    noCache = false,
    silentStatuses = [401, 404],
  } = options

  // skipAuth：本请求的 401 只 reject、不触发 onUnauthorized。登录/绑定等认证请求必须带上——
  // 若 clone 项目把 onUnauthorized 改成"静默重登 + 重放"，认证请求再触发重登会等待自己（自锁）
  function request({
    url,
    data = {},
    method = 'GET',
    header = {},
    skipAuth = false,
    timeout = defaultTimeout,
    silent = false,
  }) {
    const startedAt = Date.now()
    const fullUrl = /^https?:\/\//.test(url) ? url : baseUrl + url
    const emitMetrics = (payload) => {
      if (typeof onMetrics !== 'function') return
      try {
        onMetrics(Object.assign({ url: fullUrl, method, durMs: Date.now() - startedAt }, payload))
      } catch (e) {}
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
          noCache ? { 'Cache-Control': 'no-cache', Pragma: 'no-cache' } : {},
          token ? { [tokenHeader]: token } : {},
          header
        ),
        success: (res) => {
          const code = res.statusCode
          if ((code >= 200 && code < 300) || code === 304) {
            emitMetrics({ ok: true, statusCode: code })
            return resolve(res.data)
          }
          const meta = { url: fullUrl, method, statusCode: code, durMs: Date.now() - startedAt, networkFail: false }
          emitMetrics({ ok: false, statusCode: code, skipAuth })
          if (code === 401) {
            if (!skipAuth && !unauthorizedFired) {
              unauthorizedFired = true
              onUnauthorized()
              setTimeout(() => {
                unauthorizedFired = false
              }, 3000)
            }
            return reject(attachReqMeta(res.data, meta))
          }
          if (!silent && silentStatuses.indexOf(code) === -1) {
            onError(res.data && res.data.msg)
          }
          reject(attachReqMeta(res.data, meta))
        },
        fail: (err) => {
          const meta = { url: fullUrl, method, statusCode: 0, durMs: Date.now() - startedAt, networkFail: true }
          emitMetrics({ ok: false, statusCode: 0, networkFail: true, errMsg: err && err.errMsg })
          if (!silent) onError()
          reject(attachReqMeta(err, meta))
        },
      })
    })
  }

  const shortcut = (m) => (url, data, opt = {}) => request(Object.assign({ url, data, method: m }, opt))
  return { request, get: shortcut('GET'), post: shortcut('POST'), put: shortcut('PUT'), del: shortcut('DELETE') }
}
