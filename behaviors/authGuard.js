// behaviors/authGuard.js — 页面登录守卫。onShow 检查登录态，未登录跳登录页
// onShow 异步时序防护：用标志位避免重复跳转（refs skill wechat-behavior-async-onshow-guard）
import { store } from '../store/index'

export const authGuardBehavior = Behavior({
  data: { _authRedirecting: false },
  pageLifetimes: {
    show() {
      if (store.isLogin || this.data._authRedirecting) return
      this.setData({ _authRedirecting: true })
      wx.navigateTo({
        url: '/pages/login/index',
        complete: () => this.setData({ _authRedirecting: false }),
      })
    },
  },
})
