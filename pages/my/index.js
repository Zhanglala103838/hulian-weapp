// pages/my/index.js — Tab 5：开发者个人中心 + 工程健康度 + 真机运行态诊断
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'
import { shareBehavior } from '../../behaviors/share'
const { syncNavCompact } = require('../../utils/pageScaffold')

Page({
  behaviors: [shareBehavior],
  data: {
    navCompact: false,
    isLogin: Boolean(store.isLogin),
    userInfo: store.userInfo || null,
    theme: store.theme,
    colorMode: store.colorMode,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,

    modeTabs: [
      { key: 'light', label: '浅色' },
      { key: 'dark', label: '深色' },
    ],
    hapticOn: true,
    diagShow: false,
    diagDesc: [],
    heatmapCells: [
      1, 2, 0, 3, 4, 2, 1, 2, 3, 4, 3, 2, 1, 3,
      2, 1, 3, 4, 2, 1, 0, 2, 4, 3, 2, 4, 3, 2,
      0, 2, 3, 2, 4, 3, 2, 1, 3, 4, 4, 3, 2, 4,
      1, 3, 2, 4, 3, 2, 1, 3, 2, 4, 3, 4, 4, 3,
    ],
    teamAvatars: [
      { text: '林' }, { text: '陈' }, { text: '周' }, { text: '吴' }, { text: '赵' }, { text: '孙' },
    ],
    faqVal: 'm1',
    myFaq: [
      { key: 'm1', title: '如何接入真实后端静默登录？', badge: '必看', content: '在 config/index.js 替换三环境接口域名，app.js 启动时会自动执行单飞 ensureLogin 并写入 store 登录态。' },
      { key: 'm2', title: '状态栏与底部安全区如何自动适配？', content: 'app.js 通过 wx.getWindowInfo() 实时换算 rpx 并注入 store，自定义顶栏与吸底操作栏自动让位胶囊与 Home Indicator。' },
    ],
    toastVisible: false,
    toastMsg: '',
  },

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['isLogin', 'userInfo', 'xcxVersion', 'deviceModel', 'screenWidth', 'screenHeight', 'statusBarHeightRpx', 'bottomLiftHeight', 'isIos', 'isWxWork', 'theme', 'colorMode', 'themePrimary', 'themeInk', 'themeClass'],
      actions: ['setTabbarSelected', 'setAuth', 'clearAuth', 'setColorMode', 'setTheme'],
    })
    this.storeBindings.updateStoreBindings()
    this._syncDiagDesc()
  },

  onShow() {
    this.setTabbarSelected(4)
    this._syncDiagDesc()
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  _syncDiagDesc() {
    this.setData({
      diagDesc: [
        { label: '环境版本', value: store.xcxVersion || 'develop' },
        { label: '设备型号', value: store.deviceModel || '-' },
        { label: '屏幕尺寸', value: `${store.screenWidth || 375} × ${store.screenHeight || 667} px` },
        { label: '状态栏高度', value: `${store.statusBarHeightRpx || 0} rpx` },
        { label: '底部安全区', value: `${store.bottomLiftHeight || 0} rpx` },
        { label: '运行宿主', value: `${store.isIos ? 'iOS' : 'Android/其他'} ${store.isWxWork ? '企业微信' : '微信'}` },
      ],
    })
  },

  _toast(msg) {
    this.setData({ toastVisible: true, toastMsg: msg })
  },

  closeToast() {
    this.setData({ toastVisible: false })
  },

  onModeChange(e) {
    this.setColorMode(e.detail.key)
  },

  onToggleLoginSwitch(e) {
    if (e.detail.checked) {
      this.setAuth({ openid: 'demo_openid', userInfo: { nickname: '演示开发者' } })
      this._toast('已切换为模拟登录态')
    } else {
      this.clearAuth()
      this._toast('已切回未登录游客态')
    }
  },

  onToggleHaptic(e) {
    this.setData({ hapticOn: e.detail.checked })
    if (e.detail.checked && wx.vibrateShort) {
      wx.vibrateShort({ type: 'light', fail: () => {} })
    }
  },

  onResetPrefs() {
    this.setTheme('default')
    this.setColorMode('light')
    this.clearAuth()
    this._toast('已重置主题偏好与登录态')
  },

  onFaqChange(e) {
    this.setData({ faqVal: e.detail.value })
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/index' })
  },

  goPage(e) {
    const url = e.currentTarget.dataset.url
    if (url) wx.navigateTo({ url })
  },

  goTab(e) {
    const url = e.currentTarget.dataset.url
    if (url) wx.switchTab({ url })
  },

  openDiagSheet() {
    this._syncDiagDesc()
    this.setData({ diagShow: true })
  },

  closeDiagSheet() {
    this.setData({ diagShow: false })
  },

  onMockLogout() {
    this.clearAuth()
    this._toast('已退出登录态')
  },
})
