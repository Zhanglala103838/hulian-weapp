// pages/demo/gen/index.js — 类目：生成
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    showPoster: false,
    posterPalette: {},
    posterImg: '',
    sharePosterShow: false,
    sharePosterLayout: { title: true, author: true, qrcode: true, decor: false, shareMethods: true },
    sharePosterData: {
      mainImage: 'https://img.yzcdn.cn/vant/cat.jpeg',
      title: '这是一段示例海报标题文案，超出两行会自动截断',
      avatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      name: '示例用户',
      qrCode: 'https://img.yzcdn.cn/vant/logo.png',
    },
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  genPoster() {
    this.setData({
      showPoster: true,
      posterPalette: {
        width: '600rpx',
        height: '400rpx',
        background: '#3b82f6',
        views: [
          {
            type: 'text',
            text: 'Hulian Weapp',
            css: { top: '180rpx', left: '110rpx', color: '#ffffff', fontSize: '36rpx' },
          },
        ],
      },
    })
  },
  onPosterOK(e) {
    this.setData({ posterImg: e.detail.path, showPoster: false })
  },
  onPosterErr() {
    this.setData({ showPoster: false })
    wx.showToast({ title: '海报生成失败', icon: 'none' })
  },
  openSharePoster() {
    this.setData({ sharePosterShow: true })
  },
  onSharePosterSaved(e) {
    wx.showToast({ title: '已保存到相册', icon: 'none' })
    console.log('poster saved:', e.detail && e.detail.path)
  },
  onSharePosterClose() {
    this.setData({ sharePosterShow: false })
  },
})
