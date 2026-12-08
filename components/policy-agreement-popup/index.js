// components/policy-agreement-popup/index.js — 协议阅读并同意弹窗
// 协议内容改由 props 注入 protocols:[{title, content(html)}]；show 受控；同意/关闭一律事件化
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    // 受控显隐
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
        // 每次打开回到第一个协议
        this.setData({ currentIndex: 0, scrollTop: 0 })
      },
    },
    // 协议列表：[{ title: '标题', content: '<p>html...</p>' }]
    protocols: {
      type: Array,
      value: [],
    },
    // 弹窗标题
    title: {
      type: String,
      value: '协议与政策',
    },
    // 底部同意按钮文案
    agreeText: {
      type: String,
      value: '我已阅读并全部同意',
    },
    // 是否允许不同意直接关闭（默认强制阅读，不允许关闭）
    closeable: {
      type: Boolean,
      value: false,
    },
    // 弹窗高度（百分比数字或带单位字符串）
    height: {
      type: String,
      value: '70%',
    },
  },

  data: {
    currentIndex: 0,
    scrollTop: 0,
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

    onSwitchTab(e) {
      const index = e.currentTarget.dataset.index
      if (index === this.data.currentIndex) return
      // 切 tab 时把滚动条拉回顶部（0/0.01 交替强制刷新 scrollTop）
      this.setData({
        currentIndex: index,
        scrollTop: this.data.scrollTop === 0 ? 0.01 : 0,
      })
    },

    onAgree() {
      this.triggerEvent('agree', { protocols: this.properties.protocols })
    },

    onClose() {
      // 仅在 closeable 时对外抛 close，交由 clone 项目决定是否收起
      if (!this.properties.closeable) return
      this.triggerEvent('close')
    },
  },
})
