// utils/fileViewer.js — 文件查看工具（CJS，与库内其它 util 一致）
//
// 纯文件查看逻辑：只负责「按 URL 辨型 → 用合适方式打开」，不含任何业务状态 / 上传 / API。
//
// 能力：给一个文件 URL，自动辨型后用合适的方式打开——
//   · 图片（jpg/jpeg/png/gif/bmp/webp）→ wx.previewImage
//   · 文档（doc/docx/xls/xlsx/ppt/pptx/pdf）→ wx.downloadFile + wx.openDocument
//
// 关键坑：OSS/CDN 的 URL 常带查询参数（?token=xxx&Expires=xxx），wx.downloadFile
// 生成的临时文件没有扩展名，wx.openDocument 无法据此辨型而静默失败。所以：
//   1. 辨型统一先 split('?')[0] 剥掉查询参数再取扩展名；
//   2. 打开文档时把 fileType 显式传给 openDocument，不让它自己猜。
//
// 用法：
//   const { viewFile } = require('../../utils/fileViewer')
//   viewFile(fileUrl)
//     .then(() => {/* 已打开 */})
//     .catch((err) => {/* err.message 可提示，UI 由调用方决定 */})
//
//   // URL 无扩展名（纯 OSS key）时可显式指定文档类型：
//   viewFile(fileUrl, { fileType: 'pdf' })
//
// 返回：Promise<void>。图片预览成功、或文档下载并打开成功时 resolve；否则 reject(Error)。
// 内部只做加载态提示（wx.showLoading/hideLoading），错误文案保持中性，不含业务措辞。

// wx.openDocument 支持的文档类型
const DOC_TYPES = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf']

// 从 URL 提取文档扩展名（先剥查询参数），非受支持类型返回 ''
function getFileType(url) {
  if (!url) return ''
  const path = url.split('?')[0]
  const ext = path.split('.').pop().toLowerCase()
  return DOC_TYPES.includes(ext) ? ext : ''
}

// 判断是否图片（兼容带查询参数的 OSS/CDN URL）
function isImageUrl(url) {
  return /\.(jpg|jpeg|png|gif|bmp|webp)(\?|$)/i.test(url || '')
}

// 预览图片
function previewImage(url) {
  return new Promise((resolve, reject) => {
    wx.previewImage({
      urls: [url],
      current: url,
      success: () => resolve(),
      fail: (err) => reject(new Error((err && err.errMsg) || '预览图片失败')),
    })
  })
}

// 下载并打开文档（显式传 fileType 规避无扩展名临时文件辨型失败）
function openDocument(url, fileType) {
  return new Promise((resolve, reject) => {
    wx.showLoading({ title: '加载中...' })
    wx.downloadFile({
      url,
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200) {
          const opts = {
            filePath: res.tempFilePath,
            showMenu: true,
            success: () => resolve(),
            fail: (err) => reject(new Error((err && err.errMsg) || '打开文件失败')),
          }
          if (fileType) opts.fileType = fileType
          wx.openDocument(opts)
        } else {
          reject(new Error('下载失败(' + res.statusCode + ')'))
        }
      },
      fail: (err) => {
        wx.hideLoading()
        reject(new Error((err && err.errMsg) || '下载失败，请重试'))
      },
    })
  })
}

/**
 * 查看文件：按 URL 自动辨型，图片走预览，文档走下载 + 打开。
 * @param {string} url 文件地址（可带 OSS/CDN 查询参数）
 * @param {object} [options]
 * @param {string} [options.fileType] 显式文档类型（doc/docx/xls/xlsx/ppt/pptx/pdf），
 *                                    URL 无扩展名时用于兜底
 * @returns {Promise<void>}
 */
function viewFile(url, options = {}) {
  if (!url) return Promise.reject(new Error('文件地址为空'))

  if (isImageUrl(url)) {
    return previewImage(url)
  }

  const fileType = options.fileType || getFileType(url)
  return openDocument(url, fileType)
}

module.exports = {
  viewFile,
  getFileType,
  isImageUrl,
}
