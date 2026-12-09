// utils/url.js — 图片 / 资源 URL 归一
// 小程序 <image> 不支持协议相对地址（如 `//cdn.example.com/a.png`）或根相对路径，此处按 serverUrl 协议与域名统一补齐。CJS：可单测。
function absUrl(url, serverUrl) {
  if (!url || typeof url !== 'string') return ''
  if (/^https?:\/\//i.test(url) || /^data:/i.test(url)) return url
  const m = /^(https?:)\/\//i.exec(String(serverUrl || ''))
  const proto = m ? m[1] : 'https:'
  if (url.startsWith('//')) return proto + url
  if (url.startsWith('/')) return String(serverUrl || '').replace(/\/$/, '') + url
  return url
}

// 多重解码防御：分享链路可能层层 encode，逐层解到不再含 %XX，上限 3 次防 %20 类误解
function decodeDeep(str, max = 3) {
  let s = String(str == null ? '' : str)
  for (let i = 0; i < max; i++) {
    if (!/%[0-9a-fA-F]{2}/.test(s)) break
    try {
      const d = decodeURIComponent(s)
      if (d === s) break
      s = d
    } catch (e) {
      break
    }
  }
  return s
}

// web-view 外部链接安全校验：强制 https:// 协议，且可选限制域名白名单（精确匹配或子域名）
function isAllowedWebviewUrl(rawUrl, allowHosts) {
  if (!rawUrl || typeof rawUrl !== 'string') return false
  const m = /^https:\/\/([a-zA-Z0-9.-]+)(?::\d+)?(?:[/?#]|$)/.exec(rawUrl.trim())
  if (!m) return false
  const host = m[1].toLowerCase()
  if (!host || host.startsWith('.') || host.endsWith('.')) return false
  const list = Array.isArray(allowHosts)
    ? allowHosts.map((h) => String(h || '').trim().toLowerCase().replace(/^\.+/, '')).filter(Boolean)
    : []
  if (!list.length) return true
  return list.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
}

module.exports = { absUrl, decodeDeep, isAllowedWebviewUrl }
