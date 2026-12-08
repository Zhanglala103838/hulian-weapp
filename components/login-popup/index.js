// components/login-popup/index.js — 登录半屏弹窗
// 埋点由 clone 项目在 bind:success 回调里自行加
import { store } from '../../store/index'
import authApi from '../../api/modules/auth'
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        if (val && !this._scrollLocked) {
          this._scrollLocked = true
          scrollLock.lock()
        } else if (!val && this._scrollLocked) {
          this._scrollLocked = false
          scrollLock.unlock()
        }
      },
    },
    title: {
      type: String,
      value: '登录',
    },
    subtitle: {
      type: String,
      value: '',
    },
  },

  data: {
    isLoading: false,
  },

  lifetimes: {
    detached() {
      if (this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    },
  },

  methods: {
    noop() {},

    onClose() {
      this.triggerEvent('close')
    },

    onGetPhone(e) {
      if (!e.detail || !e.detail.encryptedData) {
        wx.showToast({ title: '未获取手机号，请重新授权', icon: 'none' })
        return
      }
      this.setData({ isLoading: true })
      wx.login({
        success: (res) => {
          authApi
            .bindMobile({ encryptedData: e.detail.encryptedData, iv: e.detail.iv, code: res.code })
            .then((data) => {
              store.setAuth(Object.assign({ isBindMobile: true }, data || {}))
              this.triggerEvent('success', data || {})
            })
            .catch(() => wx.showToast({ title: '绑定失败，请重试', icon: 'none' }))
            .finally(() => this.setData({ isLoading: false }))
        },
        fail: () => this.setData({ isLoading: false }),
      })
    },
  },
})
