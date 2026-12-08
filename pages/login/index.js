// pages/login/index.js — 登录页骨架（不挂 authGuard：自己就是登录页）
import { store } from '../../store/index'
import authApi from '../../api/modules/auth'

Page({
  data: {},

  // 微信静默登录（openid 层）
  onLogin() {
    getApp()
      .ensureLogin()
      .then(() => wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/home/index' }) }))
      .catch(() => wx.showToast({ title: '登录失败，请重试', icon: 'none' }))
  },

  // 手机号快捷绑定（isBindMobile 层）
  onGetPhone(e) {
    if (!e.detail || !e.detail.encryptedData) {
      wx.showToast({ title: '未获取手机号，请重新授权', icon: 'none' })
      return
    }
    wx.login({
      success: (res) => {
        authApi
          .bindMobile({ encryptedData: e.detail.encryptedData, iv: e.detail.iv, code: res.code })
          .then((data) => {
            store.setAuth(Object.assign({ isBindMobile: true }, data || {}))
            wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/home/index' }) })
          })
          .catch(() => wx.showToast({ title: '绑定失败，请重试', icon: 'none' }))
      },
    })
  },
})
