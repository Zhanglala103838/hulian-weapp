// api/normalize.js — 多后端响应归一
// v2 http.js 只处理 HTTP 状态码；业务响应码（{err:0} / {code:200} / {code:1}）的归一在这里。
// 成功码判定表可配置，toast 函数可注入（默认 wx.showToast）。CJS：与 node 单测共用。

// 默认成功码约定：主后端 err===0；副后端 code===200 或 code===1（TP5/FastAdmin 惯例）
const DEFAULT_CONFIG = {
  errField: 'err',
  errOkValues: [0, '0'],
  codeField: 'code',
  codeOkValues: [200, 1, '200', '1'],
  msgFields: ['msg', 'message', 'errMsg'],
  dataField: 'data',
}

function pickMsg(res, fields) {
  for (const f of fields) {
    if (res[f]) return res[f]
  }
  return ''
}

// 归一化响应 → { ok, data, msg, raw }
function handleRes(res, config) {
  const cfg = Object.assign({}, DEFAULT_CONFIG, config)
  if (!res || typeof res !== 'object') return { ok: false, data: null, msg: '空响应', raw: res }

  if (res[cfg.errField] !== undefined) {
    return { ok: cfg.errOkValues.includes(res[cfg.errField]), data: res[cfg.dataField], msg: pickMsg(res, cfg.msgFields), raw: res }
  }
  if (res[cfg.codeField] !== undefined) {
    return { ok: cfg.codeOkValues.includes(res[cfg.codeField]), data: res[cfg.dataField], msg: pickMsg(res, cfg.msgFields), raw: res }
  }
  // 未知格式：视为成功（兼容直接返回数据体的接口）
  return { ok: true, data: res, msg: '', raw: res }
}

// 安全调用：自动 toast 业务错误与网络错误，恒 resolve 归一结果
function safeCall(promise, options) {
  const opts = options || {}
  const toast = opts.onToast || ((title) => wx.showToast({ title, icon: 'none', duration: 2000 }))
  return promise
    .then((res) => {
      const r = handleRes(res, opts.config)
      if (!r.ok && !opts.silent) toast(r.msg || '操作失败')
      return r
    })
    .catch((err) => {
      if (!opts.silent) toast(opts.errorMsg || '网络异常，请重试')
      return { ok: false, data: null, msg: '网络异常', err, raw: null }
    })
}

module.exports = { handleRes, safeCall, DEFAULT_CONFIG }
