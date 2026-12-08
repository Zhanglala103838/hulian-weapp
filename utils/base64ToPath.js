// utils/base64ToPath.js — base64 图片转本地临时文件路径
// 源 大型项目 视图工具，原实现依赖 js-base64（Base64.toUint8Array）。
// 此处改零依赖：内置纯 JS base64 → Uint8Array 解码，避免为一个工具引入 npm 包 + 构建 npm。
// CJS：与 node 单测共用。用法：base64ToPath(dataUrl).then(path => ...)

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

// 纯 JS base64 解码为 Uint8Array（不依赖 atob / Buffer / js-base64）
function base64ToUint8Array(base64) {
  // 去除空白与非法字符（换行等），并计算 padding
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '')
  let bufferLength = Math.floor((clean.length * 3) / 4)
  if (clean.endsWith('==')) bufferLength -= 2
  else if (clean.endsWith('=')) bufferLength -= 1

  const bytes = new Uint8Array(bufferLength)
  let p = 0
  for (let i = 0; i < clean.length; i += 4) {
    const e1 = B64_CHARS.indexOf(clean[i])
    const e2 = B64_CHARS.indexOf(clean[i + 1])
    const e3 = B64_CHARS.indexOf(clean[i + 2])
    const e4 = B64_CHARS.indexOf(clean[i + 3])

    const c1 = (e1 << 2) | (e2 >> 4)
    const c2 = ((e2 & 15) << 4) | (e3 >> 2)
    const c3 = ((e3 & 3) << 6) | e4

    if (p < bufferLength) bytes[p++] = c1
    if (e3 !== -1 && p < bufferLength) bytes[p++] = c2
    if (e4 !== -1 && p < bufferLength) bytes[p++] = c3
  }
  return bytes
}

/**
 * 将 base64 图片转为本地临时文件路径
 * @param {string} base64Data - base64 数据（可带 data:image/...;base64, 头部）
 * @returns {Promise<string>} 本地临时文件路径
 */
function base64ToPath(base64Data) {
  return new Promise((resolve, reject) => {
    if (typeof base64Data !== 'string' || !base64Data) {
      reject(new Error('base64ToPath: 无效的 base64 数据'))
      return
    }

    // 去除 data URL 头部（如：data:image/png;base64,），并推断扩展名
    const match = base64Data.match(/^data:image\/(\w+);base64,/)
    const ext = match ? match[1] : 'png'
    const base64 = base64Data.replace(/^data:image\/\w+;base64,/, '')

    const fs = wx.getFileSystemManager()
    const fileName = `${wx.env.USER_DATA_PATH}/image_${Date.now()}.${ext}`

    try {
      const buffer = base64ToUint8Array(base64).buffer
      fs.writeFile({
        filePath: fileName,
        data: buffer,
        encoding: 'binary',
        success: () => resolve(fileName),
        fail: (err) => reject(err),
      })
    } catch (error) {
      reject(error)
    }
  })
}

module.exports = { base64ToPath, base64ToUint8Array }
