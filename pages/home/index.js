// pages/home/index.js — Tab 1：极简编辑风首页（排版优先 + 克制高级感 + 实景直达）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'
import { shareBehavior } from '../../behaviors/share'
const { syncNavCompact } = require('../../utils/pageScaffold')

Page({
  behaviors: [shareBehavior],
  data: {
    navCompact: false,
    theme: store.theme,
    colorMode: store.colorMode,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,

    sparkPreview: [28, 42, 36, 58, 52, 74, 68, 88, 82, 94],
    modeTabs: [
      { key: 'light', label: '浅色' },
      { key: 'dark', label: '深色' },
    ],
    themeSwatches: [
      { key: 'default', label: '暖蓝', color: '#2f5ce0' },
      { key: 'champagne', label: '香槟', color: '#a67c52' },
      { key: 'forest', label: '森绿', color: '#1b6b50' },
      { key: 'terracotta', label: '陶土', color: '#c4552d' },
    ],
    cmdKeys: ['npm', 'run', 'check', '&&', 'test'],
    toastVisible: false,
    toastMsg: '',
  },

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['isLogin', 'userInfo', 'xcxVersion', 'theme', 'colorMode', 'themePrimary', 'themeInk', 'themeClass'],
      actions: ['setTabbarSelected', 'setTheme', 'setColorMode'],
    })
    this.storeBindings.updateStoreBindings()
  },

  onShow() {
    this.setTabbarSelected(0)
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onToggleMode() {
    this.setColorMode(this.data.colorMode === 'dark' ? 'light' : 'dark')
  },

  onModeChange(e) {
    this.setColorMode(e.detail.key)
  },

  onPickTheme(e) {
    const key = e.currentTarget.dataset.key
    if (key) this.setTheme(key)
  },

  goThemes() {
    wx.navigateTo({ url: '/pages/demo/themes/index' })
  },

  goComponents() {
    wx.switchTab({ url: '/pages/demo/index' })
  },

  goBlocks() {
    wx.switchTab({ url: '/pages/demo/blocks/index' })
  },

  goPages() {
    wx.switchTab({ url: '/pages/demo/pages/index' })
  },

  openScene(e) {
    const id = e.currentTarget.dataset.id
    if (id) wx.navigateTo({ url: `/pages/demo/scene-preview/index?id=${id}` })
  },

  copyCheckCmd() {
    const cmd = 'npm run check && npm run check:pitfalls && npm run check:ui && npm run lint && npm test'
    wx.setClipboardData({
      data: cmd,
      success: () => {
        wx.hideToast()
        this.setData({ toastVisible: true, toastMsg: '已复制五重门禁命令' })
      },
    })
  },

  closeToast() {
    this.setData({ toastVisible: false })
  },
})
