// components/image-upload-grid/index.js — 九宫格选图/视频上传与预览删除
// 纯 UI 组件：只负责选图/选视频/展示/删除/预览，不调上传接口。
// 兼容 list 为纯字符串 url 数组 ['https://...'] 或对象数组 [{ url, type: 'image'|'video', thumb }]。
Component({
  options: {
    multipleSlots: true,
    styleIsolation: 'apply-shared',
  },

  properties: {
    // 已上传媒体的 url 数组或 { url, type, thumb } 数组
    list: {
      type: Array,
      value: [],
    },
    // 最大图片数量，达到后隐藏添加位
    maxCount: {
      type: Number,
      value: 9,
    },
    // 禁用：隐藏删除与添加，仅可预览
    disabled: {
      type: Boolean,
      value: false,
    },
    // 单元格边长（rpx）
    itemSize: {
      type: Number,
      value: 180,
    },
    // 添加位提示文案（为空则只显示加号）
    addText: {
      type: String,
      value: '',
    },
    // 是否开启独立视频添加格（如图文/单视频二选一场景）
    allowVideo: {
      type: Boolean,
      value: false,
    },
    videoAddText: {
      type: String,
      value: '视频',
    },
    maxDuration: {
      type: Number,
      value: 60,
    },
    // wx.chooseMedia 透传参数
    mediaType: {
      type: Array,
      value: ['image'],
    },
    sourceType: {
      type: Array,
      value: ['album', 'camera'],
    },
    sizeType: {
      type: Array,
      value: ['compressed'],
    },
  },

  data: {
    itemStyle: 'width:180rpx;height:180rpx;',
    normalizedList: [],
    hasVideo: false,
  },

  observers: {
    itemSize(size) {
      this.setData({ itemStyle: `width:${size}rpx;height:${size}rpx;` })
    },
    list(rawList) {
      this._syncList(rawList)
    },
  },

  lifetimes: {
    attached() {
      const size = this.data.itemSize
      this.setData({ itemStyle: `width:${size}rpx;height:${size}rpx;` })
      this._syncList(this.properties.list)
    },
  },

  methods: {
    _syncList(rawList) {
      const arr = Array.isArray(rawList) ? rawList : []
      let hasVideo = false
      const normalizedList = arr.map((item) => {
        if (item && typeof item === 'object') {
          const type = item.type === 'video' ? 'video' : 'image'
          if (type === 'video') hasVideo = true
          return {
            url: item.url || '',
            thumb: item.thumb || item.url || '',
            type,
          }
        }
        return { url: String(item || ''), thumb: String(item || ''), type: 'image' }
      })
      this.setData({ normalizedList, hasVideo })
    },

    // 点击图片添加位：拉起选图
    onChoose() {
      if (this.data.disabled || this.data.hasVideo) return
      const curList = Array.isArray(this.data.list) ? this.data.list : []
      const remaining = this.data.maxCount - curList.length
      if (remaining <= 0) return
      wx.chooseMedia({
        count: remaining,
        mediaType: this.data.mediaType,
        sourceType: this.data.sourceType,
        sizeType: this.data.sizeType,
        maxDuration: this.data.maxDuration,
        success: (res) => {
          const tempFiles = res.tempFiles || []
          this.triggerEvent('choose', { tempFiles, mediaType: 'image' })
        },
      })
    },

    // 点击视频添加位：拉起选视频（单条）
    onChooseVideo() {
      const curList = Array.isArray(this.data.list) ? this.data.list : []
      if (this.data.disabled || curList.length > 0) return
      wx.chooseMedia({
        count: 1,
        mediaType: ['video'],
        sourceType: this.data.sourceType,
        maxDuration: this.data.maxDuration,
        success: (res) => {
          const tempFiles = res.tempFiles || []
          this.triggerEvent('choose', { tempFiles, mediaType: 'video' })
        },
      })
    },

    // 预览：兼容纯图片 wx.previewImage 与音视频 wx.previewMedia
    onPreview(e) {
      const index = Number(e.currentTarget.dataset.index)
      const norm = this.data.normalizedList || []
      const curList = Array.isArray(this.data.list) ? this.data.list : []
      const target = norm[index]
      if (!target) return
      this.triggerEvent('preview', { index, url: target.url, item: curList[index] })
      if (target.type === 'video' || norm.some((it) => it.type === 'video')) {
        if (wx.previewMedia) {
          wx.previewMedia({
            current: index,
            sources: norm.map((it) => ({
              url: it.url,
              type: it.type,
              poster: it.thumb,
            })),
          })
        }
        return
      }
      const urls = norm.map((it) => it.url)
      wx.previewImage({
        current: target.url,
        urls,
      })
    },

    // 删除某项：抛 remove + 最新 list 的 change（保持原 list 元素类型不变）
    onRemove(e) {
      if (this.data.disabled) return
      const index = Number(e.currentTarget.dataset.index)
      const curList = Array.isArray(this.data.list) ? this.data.list : []
      if (index < 0 || index >= curList.length) return
      const removed = curList[index]
      const url = removed && typeof removed === 'object' ? removed.url : removed
      const list = curList.filter((_, i) => i !== index)
      this.triggerEvent('remove', { index, url, item: removed })
      this.triggerEvent('change', { list })
    },
  },
})
