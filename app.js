// app.js — 启动序列（环境→场景→邀请参数→登录→设备→版本更新）
// 只放启动序列与 ensureLogin；提示、跳转、埋点、业务流程放 utils / behaviors / api/modules，不把 getApp() 当工具箱
import { store } from './store/index'
import { config } from './config/index'
import { trimInvisible } from './utils/util'
import { registerGlobalErrorHooks } from './utils/errorHooks'
import authApi from './api/modules/auth'
const { singleFlight } = require('./utils/singleFlight')
const tracking = require('./utils/tracking')

const isPlaceholderBackend = () => !config.serverUrl || /example\.com/i.test(config.serverUrl)

function wxLoginCode(retried = false) {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => (res.code ? resolve(res.code) : reject(new Error(res.errMsg || 'wx.login 未返回 code'))),
      fail: (err) => {
        const msg = (err && err.errMsg) || ''
        if (!retried && /server system error|timeout/i.test(msg)) {
          setTimeout(() => wxLoginCode(true).then(resolve, reject), 600)
          return
        }
        reject(err)
      },
    })
  })
}

const runLogin = singleFlight(() => {
  // 模板默认使用 example.com 占位域名时跳过真实网络请求，保持游客预览态零报错；clone 后替换为真实后端域名自动激活
  if (isPlaceholderBackend()) return Promise.resolve()
  return wxLoginCode()
    .then((code) => authApi.login(code))
    .then((data) => {
      // 没有 openid 不写 store。setAuth 缺字段不覆盖，是给局部更新用的；
      // 整包登录响应缺凭证时调用它，会改掉旧资料，却留着旧登录态。
      // 已有登录态就保留，这次只是没换发成功；没有登录态才算这次失败。
      if (!data || !data.openid) {
        if (!store.isLogin) throw new Error('登录接口未返回 openid')
        return
      }
      store.setAuth(data)
    })
})

App({
  onLaunch(options) {
    // 全局错误兜底：未处理 rejection 静默捕获，明确网络错误跳兜底页
    registerGlobalErrorHooks()

    if (typeof __wxConfig === 'object') {
      store.setEnv({ xcxVersion: __wxConfig.envVersion })
    }

    // 场景、邀请参数、登录先于设备。getWindowInfo 抛错不能截断登录。
    this.captureLaunchContext(options)
    this.ensureLogin().catch(() => {})
    this.readDevice()

    // 版本更新检查（scene 1154 = 朋友圈单页模式，跳过）
    // 下载失败不在这里处理：没有旧版本可回退，微信下次冷启动会重新检查。只在 onLaunch 注册一次。
    if (options.scene !== 1154) this.checkUpdate()
  },

  /**
   * 热启动从分享进入走 onShow，不走 onLaunch。
   * 设备/字号读取加在 captureLaunchContext 和 ensureLogin 之后。
   */
  onShow(options) {
    this.captureLaunchContext(options)
    this.ensureLogin().catch(() => {})
  },

  onHide() {
    tracking.flush()
  },

  captureLaunchContext(options) {
    const query = options && options.query
    const shareOpenid = query && query.inviteOpenid ? trimInvisible(query.inviteOpenid) : undefined
    store.setEnv({
      scene: (options && options.scene) || 0,
      shareOpenid,
    })
  },

  /** wx.getSystemInfo 已废弃。读不到就保持 store 默认值，不挡住登录。 */
  readDevice() {
    try {
      const win = wx.getWindowInfo()
      const dev = wx.getDeviceInfo()
      const bottom = win.safeArea && win.safeArea.bottom
      const inset = bottom ? win.screenHeight - bottom : 0
      const brand = (dev.brand || '').trim()
      const model = (dev.model || '').trim()
      const deviceModel = brand && model.toLowerCase().indexOf(brand.toLowerCase()) === 0
        ? model
        : `${brand} ${model}`.trim()
      store.setDevice({
        screenWidth: win.screenWidth,
        screenHeight: win.screenHeight,
        statusBarHeight: win.statusBarHeight || 0,
        safeAreaBottom: Number.isFinite(inset) && inset > 0 ? inset : 0,
        systemInfo: Object.assign({}, win, dev),
        deviceModel,
        isIos: /ios/i.test(dev.platform),
        isWxWork: dev.environment === 'wxwork' || typeof wx.qy !== 'undefined',
      })
    } catch (e) {}
  },

  /** 已删除页面或旧版本路径：拉回首页。这是导航恢复，不是错误上报。 */
  onPageNotFound() {
    wx.switchTab({
      url: '/pages/home/index',
      fail: () => wx.reLaunch({ url: '/pages/home/index' }),
    })
  },

  // 页面等登录就绪：getApp().ensureLogin().then(...)
  // 已登录直接 resolve；在途时共用同一次登录（单飞）；失败立即 reject，下一次调用重新发起。
  // 不要用 waitFor 轮询 store.isLogin 来等登录：每个调用者一个定时器，且登录失败也要等满超时
  ensureLogin() {
    if (store.isLogin) return Promise.resolve()
    return runLogin()
  },

  checkUpdate() {
    try {
      const acct = typeof wx.getAccountInfoSync === 'function' ? wx.getAccountInfoSync() : null
      const appId = acct && acct.miniProgram && acct.miniProgram.appId
      if (!appId || appId === 'touristappid') return
      if (typeof wx.getUpdateManager !== 'function') return
      const um = wx.getUpdateManager()
      um.onUpdateReady(() => {
        wx.showModal({
          title: '版本更新',
          content: '新版本已经准备好，是否重启小程序？',
          success: (res) => {
            if (res.confirm) um.applyUpdate()
          },
        })
      })
    } catch (e) {}
  },
})
