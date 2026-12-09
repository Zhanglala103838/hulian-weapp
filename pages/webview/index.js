// pages/webview/index.js — 通用 web-view 容器。用法：/pages/webview/index?src=encodeURIComponent(url)
import { config } from '../../config/index'
import { trimInvisible } from '../../utils/util'
const { decodeDeep, isAllowedWebviewUrl } = require('../../utils/url')

Page({
  data: { src: '' },
  onLoad(options) {
    const candidate = decodeDeep(trimInvisible((options && options.src) || ''))
    if (!candidate) return
    if (!isAllowedWebviewUrl(candidate, config.webviewAllowHosts)) {
      wx.showToast({ title: '链接不受信任，无法打开', icon: 'none' })
      return
    }
    this.setData({ src: candidate })
  },
})
