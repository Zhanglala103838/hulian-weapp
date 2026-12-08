// pages/webview/index.js — 通用 web-view 容器。用法：/pages/webview/index?src=encodeURIComponent(url)
import { trimInvisible } from '../../utils/util'

// 多重解码防御：分享链路可能层层 encode，逐层解到不再含 %XX，上限 3 次防 %20 类误解
function decodeDeep(s, max = 3) {
  for (let i = 0; i < max; i++) {
    if (!/%[0-9a-fA-F]{2}/.test(s)) break
    try {
      const d = decodeURIComponent(s)
      if (d === s) break
      s = d
    } catch (e) {
      break // 非法编码保持原值
    }
  }
  return s
}

Page({
  data: { src: '' },
  onLoad(options) {
    this.setData({ src: decodeDeep(trimInvisible(options.src || '')) })
  },
})
