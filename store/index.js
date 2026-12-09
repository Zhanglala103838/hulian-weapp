// store/index.js — 全局状态（mobx）。业务字段禁止加在这里，clone 出去的项目自行扩展
import { observable, action } from 'mobx-miniprogram'
const { tokenManager } = require('../api/tokenManager')

const THEME_PRIMARY_MAP = {
  default: '#2f5ce0',
  champagne: '#9a7448',
  forest: '#15803d',
  terracotta: '#c2410c',
}

const THEME_PRIMARY_DARK_MAP = {
  default: '#6b93ff',
  champagne: '#d4b082',
  forest: '#4ade80',
  terracotta: '#fb923c',
}

function readSavedTheme() {
  try {
    const t = typeof wx !== 'undefined' && wx.getStorageSync ? wx.getStorageSync('app_theme') : ''
    return THEME_PRIMARY_MAP[t] ? t : 'default'
  } catch (e) {
    return 'default'
  }
}

function readSavedColorMode() {
  try {
    const m = typeof wx !== 'undefined' && wx.getStorageSync ? wx.getStorageSync('app_color_mode') : ''
    return m === 'dark' ? 'dark' : 'light'
  } catch (e) {
    return 'light'
  }
}

function syncSystemNavBar(mode) {
  try {
    if (typeof wx !== 'undefined' && wx.setNavigationBarColor) {
      const dark = mode === 'dark'
      wx.setNavigationBarColor({
        frontColor: dark ? '#ffffff' : '#000000',
        backgroundColor: dark ? '#0c0c0e' : '#fafaf9',
        animation: { duration: 200, timingFunc: 'easeInOut' },
        fail: () => {},
      })
      if (wx.setBackgroundColor) {
        wx.setBackgroundColor({
          backgroundColor: dark ? '#0c0c0e' : '#fafaf9',
          backgroundColorTop: dark ? '#0c0c0e' : '#fafaf9',
          backgroundColorBottom: dark ? '#0c0c0e' : '#fafaf9',
          fail: () => {},
        })
      }
    }
  } catch (e) {}
}

export const store = observable({
  // 设备
  screenWidth: 0,
  screenHeight: 0,
  statusBarHeight: 0,
  safeAreaBottom: 0, // px，安全区底部到屏幕底的距离
  systemInfo: {},
  deviceModel: '',
  isIos: false,
  isWxWork: false,

  // 环境
  xcxVersion: 'release', // develop / trial / release
  scene: 0,
  shareOpenid: '', // 分享人 openid（落库前已 trimInvisible）

  // 用户 + 三层登录态（v1 定案，refs spec §5.2）
  openid: '',
  unionid: '',
  token: '',
  userInfo: {},
  isLogin: false, // 有 openid（静默登录成功）
  isBindMobile: false, // 已绑手机号（真实注册）
  isPerfectInfo: false, // 资料完善（可选业务层）
  isBan: false,

  // 分享默认配置
  defaultShareImg: '',
  defaultShareText: '欢迎使用',

  // UI
  tabbarSelected: 0,
  theme: readSavedTheme(), // default | champagne | forest | terracotta
  colorMode: readSavedColorMode(), // light | dark

  get isDark() {
    return this.colorMode === 'dark'
  },

  get themeClass() {
    return `theme-${this.theme}${this.colorMode === 'dark' ? ' mode-dark' : ''}`
  },

  get themePrimary() {
    const map = this.colorMode === 'dark' ? THEME_PRIMARY_DARK_MAP : THEME_PRIMARY_MAP
    return map[this.theme] || map.default
  },

  get themeInk() {
    return this.colorMode === 'dark' ? '#f5f5f7' : '#1d1d1f'
  },

  // 计算属性：底部安全区抬升高度（rpx），iPhone 全面屏适配
  get bottomLiftHeight() {
    if (!this.safeAreaBottom || !this.screenWidth) return 0
    return Math.round((this.safeAreaBottom / this.screenWidth) * 750)
  },

  // 计算属性：状态栏高度（rpx）
  get statusBarHeightRpx() {
    if (!this.statusBarHeight || !this.screenWidth) return 0
    return Math.round((this.statusBarHeight / this.screenWidth) * 750)
  },

  setDevice: action(function ({
    screenWidth,
    screenHeight,
    statusBarHeight,
    safeAreaBottom,
    systemInfo,
    deviceModel,
    isIos,
    isWxWork,
  }) {
    this.screenWidth = screenWidth
    this.screenHeight = screenHeight
    if (statusBarHeight !== undefined) this.statusBarHeight = statusBarHeight
    this.safeAreaBottom = safeAreaBottom
    this.systemInfo = systemInfo
    this.deviceModel = deviceModel
    this.isIos = isIos
    if (isWxWork !== undefined) this.isWxWork = isWxWork
  }),

  setEnv: action(function ({ xcxVersion, scene, shareOpenid }) {
    if (xcxVersion !== undefined) this.xcxVersion = xcxVersion
    if (scene !== undefined) this.scene = scene
    if (shareOpenid !== undefined) this.shareOpenid = shareOpenid
  }),

  setAuth: action(function ({ openid, unionid, token, userInfo, isBindMobile, isPerfectInfo }) {
    if (openid !== undefined) {
      this.openid = openid
      this.isLogin = !!openid
    }
    if (unionid !== undefined) this.unionid = unionid
    if (token !== undefined) {
      this.token = token
      tokenManager.setToken(token)
    }
    if (userInfo !== undefined) this.userInfo = userInfo
    if (isBindMobile !== undefined) this.isBindMobile = isBindMobile
    if (isPerfectInfo !== undefined) this.isPerfectInfo = isPerfectInfo
  }),

  clearAuth: action(function () {
    this.openid = ''
    this.unionid = ''
    this.token = ''
    tokenManager.clearToken()
    this.userInfo = {}
    this.isLogin = false
    this.isBindMobile = false
    this.isPerfectInfo = false
  }),

  setTabbarSelected: action(function (i) {
    this.tabbarSelected = i
  }),

  setTheme: action(function (theme) {
    const next = THEME_PRIMARY_MAP[theme] ? theme : 'default'
    this.theme = next
    try {
      if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync('app_theme', next)
      }
    } catch (e) {}
  }),

  setColorMode: action(function (mode) {
    const next = mode === 'dark' ? 'dark' : 'light'
    this.colorMode = next
    syncSystemNavBar(next)
    try {
      if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync('app_color_mode', next)
      }
    } catch (e) {}
  }),

  toggleColorMode: action(function () {
    this.setColorMode(this.colorMode === 'dark' ? 'light' : 'dark')
  }),
})
