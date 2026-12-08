import scrollLock from '../../utils/scrollLock';

Component({
  options: {
    addGlobalClass: true
  },

  properties: {
    // 是否显示
    show: {
      type: Boolean,
      value: false
    },
    // 主标题
    title: {
      type: String,
      value: '操作成功'
    },
    // 副标题（说明文案，默认留空）
    subtitle: {
      type: String,
      value: ''
    },
    // 按钮文案
    buttonText: {
      type: String,
      value: '确认'
    },
    // 顶部图（可空，为空回退成功图标）
    image: {
      type: String,
      value: ''
    }
  },

  observers: {
    show(show) {
      if (show) {
        this._lockScroll();
      } else {
        this._unlockScroll();
      }
    }
  },

  lifetimes: {
    attached() {
      if (this.properties.show) {
        this._lockScroll();
      }
    },
    detached() {
      this._unlockScroll();
    }
  },

  data: {},

  methods: {
    _lockScroll() {
      if (this._scrollLocked) return;
      this._scrollLocked = true;
      scrollLock.lock();
    },

    _unlockScroll() {
      if (!this._scrollLocked) return;
      this._scrollLocked = false;
      scrollLock.unlock();
    },

    // 关闭弹窗
    onClose() {
      this.triggerEvent('close');
    },

    noop() {}
  }
});
