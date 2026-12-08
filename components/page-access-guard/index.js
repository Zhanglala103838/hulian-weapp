// components/page-access-guard/index.js — 页面访问守卫
// 原版依赖 storage 权限白名单 + app.js 预取（大型项目 角色体系业务设施）；
// 模板裁剪为 login/none 两档 + isBan 封禁，响应式读 store，无需轮询重试。
// clone 项目如需角色级门禁，在此基础上扩展 require 取值即可。
import { storeBindingsBehavior } from 'mobx-miniprogram-bindings'
import { store } from '../../store/index'
import scrollLock from '../../utils/scrollLock'

Component({
  behaviors: [storeBindingsBehavior],
  storeBindings: {
    store,
    fields: ['isLogin', 'isBan'],
    actions: [],
  },

  properties: {
    // 'login' = 需登录才可见 slot；'none' = 直接放行
    require: {
      type: String,
      value: 'none',
    },
  },

  observers: {
    'isBan, require, isLogin'(isBan, require, isLogin) {
      const blocked = Boolean(isBan || (require === 'login' && !isLogin))
      if (blocked && !this._scrollLocked) {
        this._scrollLocked = true
        scrollLock.lock()
      } else if (!blocked && this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    },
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

    onGoLogin() {
      wx.navigateTo({ url: '/pages/login/index' })
    },
    onGoBack() {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        wx.navigateBack()
      } else {
        wx.reLaunch({ url: '/pages/home/index' })
      }
    },
  },
})
