// components/popup-ad/index.js — 首页弹窗广告
//
// 副作用上移页面（模板只负责纯展示 + 事件）：
//   ① 拉取广告数据：页面自行请求，拿到 img/btnImg 后 setData 传入 show=true。
//   ② '仅弹一次'去重：原组件用 store.homePopup.fetched 记忆。模板不做记忆，
//      由页面用 wx.getStorageSync 之类标记本次会话/本日是否已弹过，弹过就不再置 show。
//   ③ 点击跳转：原 goCustomLink(link) 改为 triggerEvent('click')，页面在回调里自己 navigate。
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    // 是否显示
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
    // 主图地址（无默认，由页面传入，避免绑定业务 CDN）
    img: {
      type: String,
      value: '',
    },
    // 底部按钮图地址（可空，空时走 button 具名 slot）
    btnImg: {
      type: String,
      value: '',
    },
  },

  data: {},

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

    // 点击主图或按钮：抛给页面决定跳转
    onMainTap() {
      this.triggerEvent('click')
    },

    // 点击关闭钮：抛给页面收起（页面负责置 show=false）
    onClose() {
      this.triggerEvent('close')
    },
  },
})
