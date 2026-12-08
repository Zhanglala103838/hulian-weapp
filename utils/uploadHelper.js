// utils/uploadHelper.js — 单文件上传工具（CJS，与库内其它 util 一致）
//
// 去业务化：endpoint / token / 埋点全部注入化，无写死域名、无 getApp、无 storage 读取。
// 调用方（clone 项目）负责把自己的上传接口、鉴权取值、埋点钩子传进来。
//
// 用法：
//   const { uploadSingle } = require('../../utils/uploadHelper')
//   const { url } = await uploadSingle(filePath, {
//     endpoint: 'https://your.api/mini/upload/single', // 必填：上传接口完整地址
//     getToken: () => wx.getStorageSync('token'),       // 可选：返回鉴权 token，用于 Bearer 头
//     name: 'file',                                     // 可选：表单字段名，默认 'file'
//     formData: { bizType: 'avatar' },                  // 可选：附加表单字段
//     onTrack: (event, payload) => {/* 埋点 */},        // 可选：埋点钩子，未注入则静默
//   })
//
// 返回：Promise<{ url }>。上传失败（网络失败 / 业务码非 200|0 / 返回体解析失败）时 reject(Error)。
// 兼容后端多字段返回：data.data.ossurl / ossUrl / url，或 data.data 直接是字符串 URL。

function uploadSingle(filePath, options = {}, _retried = false) {
  const {
    endpoint,
    getToken,
    name = 'file',
    formData,
    onTrack,
    onAuthExpired,
  } = options

  // 埋点：注入了 onTrack 才触发，否则静默
  const track = (event, payload) => {
    if (typeof onTrack !== 'function') return
    try {
      onTrack(event, payload)
    } catch (e) {
      // 埋点失败不影响主流程
    }
  }

  return new Promise((resolve, reject) => {
    if (!endpoint) {
      reject(new Error('uploadSingle: 缺少 endpoint（上传接口地址）'))
      return
    }

    const startAt = Date.now()

    const header = {}
    if (typeof getToken === 'function') {
      const token = getToken()
      if (token) header['Authorization'] = 'Bearer ' + token
    }

    wx.uploadFile({
      url: endpoint,
      filePath: filePath,
      name: name,
      header: header,
      formData: formData,
      success: (res) => {
        // 401 鉴权过期：若调用方注入了 onAuthExpired，刷新凭证后自动重试上传 1 次
        if (res.statusCode === 401 && !_retried && typeof onAuthExpired === 'function') {
          Promise.resolve(onAuthExpired())
            .then(() => uploadSingle(filePath, options, true))
            .then(resolve, reject)
          return
        }

        let data
        try {
          data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
        } catch (e) {
          track('file_upload', { result: 'parse_error', responseTime: Date.now() - startAt })
          reject(new Error('上传返回解析失败'))
          return
        }

        if (data && (data.code === 200 || data.code === 0)) {
          const resData = data.data || {}
          const url =
            resData.ossurl ||
            resData.ossUrl ||
            resData.url ||
            (typeof resData === 'string' ? resData : '')

          track('file_upload', { result: 'success', responseTime: Date.now() - startAt })
          resolve({ url })
        } else {
          const msg = (data && data.msg) || '上传失败'
          track('file_upload', { result: 'biz_error', responseTime: Date.now() - startAt })
          reject(new Error(msg))
        }
      },
      fail: (err) => {
        track('file_upload', { result: 'fail', responseTime: Date.now() - startAt })
        reject(new Error((err && err.errMsg) || '上传失败'))
      },
    })
  })
}

module.exports = { uploadSingle }
