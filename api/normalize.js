// api/normalize.js — 多后端响应归一
// http.js 处理 HTTP 状态码与未登录钩子；业务响应码（{err:0} / {code:200} / {code:1} / 未登录码 303）的归一在这里。
// 成功码判定表可配置，toast 函数可注入（默认 wx.showToast）。CJS：与 node 单测共用。

// 默认成功码约定：主后端 err===0；副后端 code===200 或 code===1；未登录码 code===303
const DEFAULT_CONFIG = {
  errField: 'err',
  errOkValues: [0, '0'],
  codeField: 'code',
  codeOkValues: [200, 1, '200', '1'],
  needLoginCodes: [303, '303'],
  msgFields: ['msg', 'message', 'errMsg'],
  dataField: 'data',
}

function pickMsg(res, fields) {
  if (!res || typeof res !== 'object') return ''
  for (const f of fields) {
    if (res[f]) return res[f]
  }
  return ''
}

// 未登录判定：命中 needLoginCodes（默认 303），或 data.type==='need login'
function isNeedLogin(res, config) {
  const cfg = Object.assign({}, DEFAULT_CONFIG, config)
  if (!res || typeof res !== 'object') return false
  if (Array.isArray(cfg.needLoginCodes) && cfg.needLoginCodes.includes(res[cfg.codeField])) return true
  const data = res[cfg.dataField]
  return !!(data && typeof data === 'object' && data.type === 'need login')
}

// 归一化响应 → { ok, data, msg, raw, needLogin }
function handleRes(res, config) {
  const cfg = Object.assign({}, DEFAULT_CONFIG, config)
  if (!res || typeof res !== 'object') {
    return { ok: false, data: null, msg: '空响应', raw: res, needLogin: false }
  }
  const needLogin = isNeedLogin(res, cfg)

  if (res[cfg.errField] !== undefined) {
    return {
      ok: !needLogin && cfg.errOkValues.includes(res[cfg.errField]),
      data: res[cfg.dataField],
      msg: pickMsg(res, cfg.msgFields),
      raw: res,
      needLogin,
    }
  }
  if (res[cfg.codeField] !== undefined) {
    return {
      ok: !needLogin && cfg.codeOkValues.includes(res[cfg.codeField]),
      data: res[cfg.dataField],
      msg: pickMsg(res, cfg.msgFields),
      raw: res,
      needLogin,
    }
  }
  // 未知格式：视为成功（兼容直接返回数据体的接口）
  return { ok: true, data: res, msg: '', raw: res, needLogin: false }
}

// 安全调用：自动 toast 业务错误与网络错误（未登录态由 onUnauthorized 处理，不重复弹业务/网络错误 toast），恒 resolve 归一结果
function safeCall(promise, options) {
  const opts = options || {}
  const cfg = Object.assign({}, DEFAULT_CONFIG, opts.config)
  const toast = opts.onToast || ((title) => wx.showToast({ title, icon: 'none', duration: 2000 }))
  return promise
    .then((res) => {
      const r = handleRes(res, opts.config)
      if (!r.ok && !opts.silent && !r.needLogin) toast(r.msg || '操作失败')
      return r
    })
    .catch((err) => {
      const meta = err && typeof err === 'object' ? err.__reqMeta : null
      const unauthorizedReject =
        isNeedLogin(err, cfg) || Boolean(meta && (meta.statusCode === 401 || meta.unauthorizedBody))
      if (unauthorizedReject) {
        return {
          ok: false,
          data: null,
          msg: pickMsg(err, cfg.msgFields) || '请先登录',
          err,
          raw: err,
          needLogin: true,
        }
      }
      if (!opts.silent) toast(opts.errorMsg || '网络异常，请重试')
      return { ok: false, data: null, msg: '网络异常', err, raw: null, needLogin: false }
    })
}

module.exports = { handleRes, safeCall, isNeedLogin, DEFAULT_CONFIG }
