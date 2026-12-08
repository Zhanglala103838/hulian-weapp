// utils/subscribe.js — 微信订阅消息安全封装
//
// 解决三个高频踩坑：
//   1. 开发态模板 ID 常填 '' 或 'TODO_xxx' 占位符，直接传给 wx.requestSubscribeMessage 会触发 errno 20001；
//   2. 用户拒绝/关闭弹窗、基础库不支持或非点击事件触发时，绝不 reject 阻塞主业务流程（如提交订单/领取奖励）；
//   3. 支持注入 onAccept(acceptedIds) 静默 fire-and-forget 上报后端。
//
// 注意：wx.requestSubscribeMessage 必须在用户点击（tap）手势同步调用链内触发，之前不要 await 接口。

const PLACEHOLDER_RE = /^(TODO|PLACEHOLDER|REPLACE|YOUR_)/i

function filterValidTemplates(tmplIds) {
  if (!Array.isArray(tmplIds)) return []
  const seen = Object.create(null)
  const valid = []
  for (let i = 0; i < tmplIds.length; i++) {
    const id = typeof tmplIds[i] === 'string' ? tmplIds[i].trim() : ''
    if (!id || PLACEHOLDER_RE.test(id) || seen[id]) continue
    seen[id] = true
    valid.push(id)
    // 微信单次订阅消息上限 3 条
    if (valid.length >= 3) break
  }
  return valid
}

function requestSubscribe(tmplIds, options = {}) {
  const {
    onAccept,
    requestApi = typeof wx !== 'undefined' && wx.requestSubscribeMessage
      ? wx.requestSubscribeMessage.bind(wx)
      : null,
  } = options

  const validIds = filterValidTemplates(tmplIds)
  if (!validIds.length || typeof requestApi !== 'function') {
    return Promise.resolve({ accepted: [], rejected: [], skipped: true })
  }

  return new Promise((resolve) => {
    try {
      requestApi({
        tmplIds: validIds,
        success: (res) => {
          const accepted = []
          const rejected = []
          for (let i = 0; i < validIds.length; i++) {
            const id = validIds[i]
            if (res && res[id] === 'accept') accepted.push(id)
            else rejected.push(id)
          }
          if (accepted.length && typeof onAccept === 'function') {
            try {
              Promise.resolve(onAccept(accepted, res)).catch(() => {})
            } catch (e) {}
          }
          resolve({ accepted, rejected, skipped: false, raw: res })
        },
        fail: (err) => {
          // 订阅失败/用户关闭永不阻塞主流程
          resolve({ accepted: [], rejected: validIds, skipped: false, error: err })
        },
      })
    } catch (e) {
      resolve({ accepted: [], rejected: validIds, skipped: false, error: e })
    }
  })
}

module.exports = { filterValidTemplates, requestSubscribe }
