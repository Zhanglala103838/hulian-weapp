// utils/fontLoader.js — 运行时自托管字体加载器（零业务耦合 · CJS 可单测）
// 小程序 WXSS 不支持 @font-face 引用本地字体文件，需通过 wx.loadFontFace 动态加载远端 woff2/ttf。
// 支持 global:true 全局生效；任一字体加载失败静默返回 false（不抛异常阻断启动，交由 CSS 字体栈回退）。

function normalizeFontBase(baseUrl, subPath = '') {
  const cleanBase = String(baseUrl || '').replace(/\/+$/, '')
  const cleanSub = String(subPath || '').replace(/^\/+|\/+$/g, '')
  if (!cleanBase && !cleanSub) return ''
  if (!cleanSub) return cleanBase + '/'
  if (!cleanBase) return cleanSub + '/'
  return `${cleanBase}/${cleanSub}/`
}

/**
 * 将字体清单与基准 URL 拼装为 wx.loadFontFace 所需的描述项
 * @param {Array<{family: string, file?: string, url?: string, weight?: string, style?: string}>} fonts
 * @param {string} baseUrl 字体目录或站点根地址
 * @param {string} [subPath] 可选子路径（如 'storage/fonts'）
 */
function buildFontSources(fonts, baseUrl, subPath = '') {
  if (!Array.isArray(fonts) || !fonts.length) return []
  const prefix = normalizeFontBase(baseUrl, subPath)
  return fonts.map((f) => {
    const rawUrl = f.url || `${prefix}${String(f.file || '').replace(/^\/+/, '')}`
    return {
      family: f.family,
      weight: f.weight || '400',
      style: f.style || 'normal',
      source: `url("${rawUrl}")`,
    }
  })
}

/**
 * 批量加载运行时字体，全部成功 resolve(true)，任一失败或环境不支持 resolve(false)
 */
function loadFontFaces(fonts, options = {}) {
  const {
    baseUrl = '',
    subPath = '',
    global = true,
    wxApi = typeof wx !== 'undefined' ? wx : null,
  } = options
  if (!wxApi || typeof wxApi.loadFontFace !== 'function') return Promise.resolve(false)
  const sources = buildFontSources(fonts, baseUrl, subPath)
  if (!sources.length) return Promise.resolve(true)
  const jobs = sources.map(
    (f) =>
      new Promise((resolve) => {
        wxApi.loadFontFace({
          global,
          family: f.family,
          source: f.source,
          desc: { weight: f.weight, style: f.style },
          success: () => resolve(true),
          fail: () => resolve(false),
        })
      })
  )
  return Promise.all(jobs).then((res) => res.every(Boolean))
}

module.exports = { normalizeFontBase, buildFontSources, loadFontFaces }
