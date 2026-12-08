import scrollLock from '../../utils/scrollLock'

Component({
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
      if (val) {
        this.triggerEvent('before-enter')
        this.triggerEvent('enter')
        this.triggerEvent('after-enter')
      } else {
        this.triggerEvent('before-leave')
        this.triggerEvent('leave')
        this.triggerEvent('after-leave')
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
  data: {},
  methods: {
    noop() {},

    onClose() {
      this.setData({ show: false })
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
