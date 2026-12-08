import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    // 媒体列表，标准化为 [{ img, video }]，有 video 优先按视频渲染
    list: {
      type: Array,
      value: []
    },
    // 受控显隐
    show: {
      type: Boolean,
      value: false
    },
    // 受控当前页索引
    current: {
      type: Number,
      value: 0,
      observer(val) {
        this.setData({ innerIndex: val || 0 })
        this._resetScale()
      }
    }
  },

  data: {
    innerIndex: 0,      // 内部页码（计数器与 swiper 同步）
    previewScale: 1,    // 双指缩放比例（翻页/开合时复位）
    videoHeight: ''     // 视频高度（rpx，按元数据自适应）
  },

  observers: {
    // 每次打开时复位缩放，避免残留上次的放大状态
    show(val) {
      if (val && !this._scrollLocked) {
        this._scrollLocked = true
        scrollLock.lock()
      } else if (!val && this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
      if (val) this._resetScale()
    }
  },

  lifetimes: {
    detached() {
      if (this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    }
  },

  methods: {
    noop() {},

    // swiper 翻页
    onSwiperChange(e) {
      const cur = e.detail.current
      this.setData({ innerIndex: cur })
      this._resetScale()
      this.triggerEvent('change', { current: cur })
    },

    // 关闭浮层
    onClose() {
      this.triggerEvent('close')
    },

    // 视频加载完成，按宽高比换算高度（基准 750rpx 宽）
    onVideoLoaded(e) {
      const { width, height } = e.detail
      if (!width || !height) return
      this.setData({
        videoHeight: Math.floor(750 / (width / height))
      })
    },

    // 长按保存图片到相册（授权兜底）
    onLongPressSave(e) {
      const src = e.currentTarget.dataset.src
      if (!src) return
      wx.showActionSheet({
        itemList: ['保存图片'],
        success: () => {
          wx.getSetting({
            success: (res) => {
              if (!res.authSetting['scope.writePhotosAlbum']) {
                wx.authorize({
                  scope: 'scope.writePhotosAlbum',
                  success: () => this._saveToAlbum(src),
                  fail: () => {
                    wx.showModal({
                      title: '保存失败',
                      content: '请在设置中开启相册权限',
                      success: (m) => {
                        if (m.confirm) wx.openSetting()
                      }
                    })
                  }
                })
              } else {
                this._saveToAlbum(src)
              }
            }
          })
        }
      })
    },

    // 下载并写入相册
    _saveToAlbum(src) {
      wx.showLoading({ title: '保存中', mask: true })
      wx.getImageInfo({
        src,
        success: (res) => {
          wx.saveImageToPhotosAlbum({
            filePath: res.path,
            success: () => {
              wx.hideLoading()
              wx.showToast({ title: '已保存到相册', icon: 'success' })
            },
            fail: () => {
              wx.hideLoading()
              wx.showToast({ title: '保存失败', icon: 'none' })
            }
          })
        },
        fail: () => {
          wx.hideLoading()
          wx.showToast({ title: '保存失败', icon: 'none' })
        }
      })
    },

    // 强制复位 movable-view 缩放
    _resetScale() {
      this.setData({ previewScale: 1.0001 })
      this.setData({ previewScale: 1 })
    }
  }
})
