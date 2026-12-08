// image-upload-grid 图片上传九宫格
// 纯 UI 组件：只负责选图/展示/删除/预览，不调上传接口。
// 选图后通过 triggerEvent('choose', { tempFiles }) 把临时文件交给页面上传；
// 页面上传完成后回填 list（已上传 url 数组）。删除时抛 remove + change。
Component({
  options: {
    multipleSlots: true,
    styleIsolation: 'apply-shared'
  },

  properties: {
    // 已上传图片的 url 数组
    list: {
      type: Array,
      value: []
    },
    // 最大数量，达到后隐藏添加位
    maxCount: {
      type: Number,
      value: 9
    },
    // 禁用：隐藏删除与添加，仅可预览
    disabled: {
      type: Boolean,
      value: false
    },
    // 单元格边长（rpx）
    itemSize: {
      type: Number,
      value: 180
    },
    // 添加位提示文案（为空则只显示加号）
    addText: {
      type: String,
      value: ''
    },
    // wx.chooseMedia 透传参数
    mediaType: {
      type: Array,
      value: ['image']
    },
    sourceType: {
      type: Array,
      value: ['album', 'camera']
    },
    sizeType: {
      type: Array,
      value: ['compressed']
    }
  },

  data: {
    itemStyle: 'width:180rpx;height:180rpx;'
  },

  observers: {
    itemSize(size) {
      this.setData({ itemStyle: `width:${size}rpx;height:${size}rpx;` })
    }
  },

  lifetimes: {
    attached() {
      const size = this.data.itemSize
      this.setData({ itemStyle: `width:${size}rpx;height:${size}rpx;` })
    }
  },

  methods: {
    // 点击添加位：拉起选图，把临时文件抛给页面去上传
    onChoose() {
      if (this.data.disabled) return
      const remaining = this.data.maxCount - this.data.list.length
      if (remaining <= 0) return
      wx.chooseMedia({
        count: remaining,
        mediaType: this.data.mediaType,
        sourceType: this.data.sourceType,
        sizeType: this.data.sizeType,
        success: (res) => {
          const tempFiles = res.tempFiles || []
          // 交由页面上传（页面上传成功后回填 list）
          this.triggerEvent('choose', { tempFiles })
        }
      })
    },

    // 预览：以当前 list 为图源
    onPreview(e) {
      const index = e.currentTarget.dataset.index
      const urls = this.data.list
      this.triggerEvent('preview', { index, url: urls[index] })
      wx.previewImage({
        current: urls[index],
        urls
      })
    },

    // 删除某张：抛 remove + 最新 list 的 change
    onRemove(e) {
      if (this.data.disabled) return
      const index = e.currentTarget.dataset.index
      const url = this.data.list[index]
      const list = this.data.list.filter((_, i) => i !== index)
      this.triggerEvent('remove', { index, url })
      this.triggerEvent('change', { list })
    }
  }
})
