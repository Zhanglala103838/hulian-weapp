// components/image/index.js — 增强图片组件（骨架占位 / 错误兜底 / 圆角 / 懒加载 / 点击大图预览）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    src: {
      type: String,
      value: '',
      observer(val) {
        this.setData({ status: val ? 'loading' : 'error' })
      },
    },
    mode: { type: String, value: 'aspectFill' },
    width: { type: String, value: '100%' },
    height: { type: String, value: '240rpx' },
    // none | sm | md | lg | xl | full
    radius: { type: String, value: 'md' },
    round: { type: Boolean, value: false },
    lazyLoad: { type: Boolean, value: true },
    preview: { type: Boolean, value: false },
    showLoading: { type: Boolean, value: true },
    showError: { type: Boolean, value: true },
    errorText: { type: String, value: '加载失败' },
  },
  data: {
    status: 'loading',
  },
  lifetimes: {
    attached() {
      if (!this.properties.src) {
        this.setData({ status: 'error' })
      }
    },
  },
  methods: {
    onLoad(e) {
      this.setData({ status: 'loaded' })
      this.triggerEvent('load', e.detail)
    },
    onError(e) {
      this.setData({ status: 'error' })
      this.triggerEvent('error', e.detail)
    },
    onTap() {
      if (this.properties.preview && this.properties.src && this.data.status === 'loaded') {
        wx.previewImage({
          current: this.properties.src,
          urls: [this.properties.src],
        })
      }
      this.triggerEvent('tap')
    },
  },
})
