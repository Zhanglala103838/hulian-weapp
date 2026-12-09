// components/base-popup/index.js — 通用弹出层（支持 root-portal 开关、单向数据流关闭、themeStyle 主题透传与底部手势下拉关闭）
import scrollLock from '../../utils/scrollLock'
const { createSheetDrag } = require('../../utils/sheetDrag')

const HEADER_DRAG_ZONE = 72
const sheetDrag = createSheetDrag({
  canDrag(touch) {
    if (this.properties.position !== 'bottom' || !this.properties.dragToClose || !this.properties.closeOnClickOverlay) {
      return false
    }
    if (typeof this._panelTop === 'number') {
      return touch.clientY - this._panelTop <= HEADER_DRAG_ZONE
    }
    return true
  },
  onDismiss() {
    this.onClose()
  },
})

Component({
  externalClasses: ['custom-class'],
  options: {
    addGlobalClass: true,
  },
  properties: {
    show: {
      type: Boolean,
      value: false,
    },
    zIndex: {
      type: Number,
      value: 100,
    },
    overlay: {
      type: Boolean,
      value: true,
    },
    position: {
      type: String,
      value: 'center',
    },
    duration: {
      type: null,
      value: 300,
    },
    round: {
      type: Boolean,
      value: false,
    },
    customStyle: {
      type: String,
      value: '',
    },
    overlayStyle: {
      type: String,
      value: '',
    },
    // 可选动态主题变量串（<root-portal> 脱离 page 时可将运行时主题令牌注入弹窗根容器）
    themeStyle: {
      type: String,
      value: '',
    },
    closeOnClickOverlay: {
      type: Boolean,
      value: true,
    },
    closeable: {
      type: Boolean,
      value: false,
    },
    closeIcon: {
      type: String,
      value: 'x',
    },
    closeIconPosition: {
      type: String,
      value: 'top-right',
    },
    safeAreaInsetBottom: {
      type: Boolean,
      value: true,
    },
    safeAreaInsetTop: {
      type: Boolean,
      value: false,
    },
    safeAreaTabBar: {
      type: Boolean,
      value: false,
    },
    lockScroll: {
      type: Boolean,
      value: true,
    },
    title: {
      type: String,
      value: '',
    },
    height: {
      type: Number,
      value: 0,
    },
    // 纯容器模式：不渲染默认的 handle / header / content padding，由调用方完全控制内部布局
    bare: {
      type: Boolean,
      value: false,
    },
    // 底部弹窗是否开启顶部把手区手势下拉关闭
    dragToClose: {
      type: Boolean,
      value: false,
    },
    // 是否使用 root-portal（默认开启以逃逸父级 transform；若插槽内重度消费 page 作用域 CSS 变量且不在 transform 容器内，可设为 false）
    usePortal: {
      type: Boolean,
      value: true,
    },
  },
  observers: {
    'show, lockScroll': function (show, lockScroll) {
      const shouldLock = Boolean(show && lockScroll)
      if (shouldLock && !this._scrollLocked) {
        this._scrollLocked = true
        scrollLock.lock()
      } else if (!shouldLock && this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    },
    show(val) {
      this.resetSheetDrag()
      if (val) {
        this._wasShown = true
        this.setData({ dragging: false, dragStyle: '' }, () => this._measurePanelTop())
        this.triggerEvent('before-enter')
        this.triggerEvent('enter')
        this.triggerEvent('after-enter')
      } else if (this._wasShown) {
        this._wasShown = false
        this._panelTop = null
        this.setData({ dragging: false, dragStyle: '' })
        this.triggerEvent('before-leave')
        this.triggerEvent('leave')
        this.triggerEvent('after-leave')
      }
    },
  },
  lifetimes: {
    detached() {
      this._unloaded = true
      if (this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    },
  },
  data: {
    ...sheetDrag.data,
  },
  methods: {
    ...sheetDrag.methods,
    noop() {},

    _measurePanelTop() {
      if (
        this._unloaded ||
        this.properties.position !== 'bottom' ||
        !this.properties.dragToClose ||
        typeof this.createSelectorQuery !== 'function'
      ) {
        return
      }
      this.createSelectorQuery()
        .select('.x-popup-panel')
        .boundingClientRect()
        .exec((res) => {
          if (!this._unloaded && res && res[0] && typeof res[0].top === 'number') {
            this._panelTop = res[0].top
          }
        })
    },

    // 遵循单向数据流（docs/wechat-pitfalls.md 二.5）：仅抛 close 事件由父级更新 show，避免父级在提交中拦截关闭时父子状态失步
    onClose() {
      this.triggerEvent('close')
    },

    onClickOverlay() {
      this.triggerEvent('click-overlay')
      if (this.properties.closeOnClickOverlay) {
        this.onClose()
      }
    },
  },
})
