// templates/feedback-form-page/index.js — 意见反馈页模板
// 原生 Page()：去 mobx storeBindings / getApp / authGuardBehavior / apiHl 业务耦合。
// 反馈类型宫格单选（枚举抽 data 配置）+ textarea 字数校验 + 图片九宫格（x-image-upload-grid）
// + 联系方式校验 + 反馈记录弹窗（含官方回复，x-base-popup）。上传走 uploadHelper。
// 所有后端交互点均以 `// TODO 接后端处（clone 项目实现）` 标注。

const { uploadSingle } = require('../../utils/uploadHelper')

// 反馈类型枚举（宫格单选数据配置，clone 项目按需增删）
const FEEDBACK_TYPES = [
  { id: 1, name: '功能建议', icon: 'bulb-o' },
  { id: 2, name: '服务投诉', icon: 'warning-o' },
  { id: 3, name: 'Bug反馈', icon: 'info-o' },
  { id: 4, name: '其他', icon: 'ellipsis' },
]

// 记录展示映射（后端返回 type/status 数字，前端翻译文案；clone 项目按接口对齐）
const TYPE_MAP = { 1: '功能建议', 2: '服务投诉', 3: 'Bug反馈', 4: '其他' }
const STATUS_MAP = { 0: '待处理', 1: '已查看', 2: '已回复', 3: '已关闭' }

const MAX_IMAGE = 3
const MIN_CONTENT = 10
const MAX_CONTENT = 500

Page({
  data: {
    isScrolled: false,
    // 表单
    feedbackTypes: FEEDBACK_TYPES,
    selectedType: 0,
    content: '',
    images: [], // 已上传成功的 url 数组，回填给 x-image-upload-grid
    contact: '',
    submitting: false,
    maxImage: MAX_IMAGE,
    minContent: MIN_CONTENT,
    maxContent: MAX_CONTENT,
    // 反馈记录弹窗
    showRecordPopup: false,
    recordList: [],
    currpage: 1,
    pagesize: 10,
    hasMore: true,
    isLoading: false,
    recordStatus: 'loading', // loading | empty | nomore | more（喂给 x-list-state-view）
  },

  handleScrollStateChange(e) {
    if (this.data.isScrolled !== e.detail.isScrolled) {
      this.setData({ isScrolled: e.detail.isScrolled })
    }
  },

  // ==================== 提交表单 ====================

  onSelectType(e) {
    const type = parseInt(e.currentTarget.dataset.type)
    this.setData({ selectedType: type })
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  onContactInput(e) {
    this.setData({ contact: e.detail.value })
  },

  // 用户在 x-image-upload-grid 选图后回调：拿到本地临时文件，逐个走上传工具
  onChooseImage(e) {
    const { tempFiles = [] } = e.detail
    if (!tempFiles.length) return

    tempFiles.forEach((file) => {
      const filePath = file.tempFilePath
      // TODO 接后端处（clone 项目实现）：填入真实上传接口 endpoint 与鉴权取值
      uploadSingle(filePath, {
        endpoint: '', // 例：'https://your.api/mini/upload/single'
        // getToken: () => wx.getStorageSync('token'),
        // onTrack: (event, payload) => {/* 埋点注入 */},
      })
        .then(({ url }) => {
          // 上传成功把新 url 拼进 list 回填给组件（组件自身不持有上传态）
          this.setData({ images: this.data.images.concat(url) })
        })
        .catch((err) => {
          wx.showToast({ title: (err && err.message) || '图片上传失败', icon: 'none' })
        })
    })
  },

  // 组件内删除某张后抛出最新 list，页面直接覆盖
  onImageChange(e) {
    this.setData({ images: e.detail.list })
  },

  onSubmit() {
    const { selectedType, content, contact, submitting } = this.data

    if (submitting) return
    if (selectedType === 0) {
      wx.showToast({ title: '请选择反馈类型', icon: 'none' })
      return
    }
    if (content.length < MIN_CONTENT) {
      wx.showToast({ title: `反馈内容至少${MIN_CONTENT}个字`, icon: 'none' })
      return
    }
    if (contact && !/^1\d{10}$/.test(contact)) {
      wx.showToast({ title: '手机号格式不正确', icon: 'none' })
      return
    }

    this.setData({ submitting: true })

    // TODO 接后端处（clone 项目实现）：提交反馈表单
    // 入参示例：{ type: selectedType, content, images: this.data.images, contact }
    // 成功后 wx.showToast + wx.navigateBack；失败 setData({ submitting:false }) + toast。
    // 下方为占位模拟，clone 时替换为真实请求：
    setTimeout(() => {
      this.setData({ submitting: false })
      wx.showToast({ title: '提交成功', icon: 'success' })
    }, 600)
  },

  // ==================== 反馈记录弹窗 ====================

  openRecordPopup() {
    this.setData(
      {
        showRecordPopup: true,
        recordList: [],
        currpage: 1,
        hasMore: true,
        recordStatus: 'loading',
      },
      () => this.loadRecords()
    )
  },

  closeRecordPopup() {
    this.setData({ showRecordPopup: false })
  },

  loadRecords() {
    const { isLoading, hasMore } = this.data
    if (isLoading || !hasMore) return

    this.setData({ isLoading: true, recordStatus: this.data.recordList.length ? 'more' : 'loading' })

    // TODO 接后端处（clone 项目实现）：按 this.data.currpage / pagesize 分页拉取反馈记录
    // 期望返回 { list:[{ id, type, content, images, status, admin_reply, reply_at, created_at }], ... }
    // 拿到 rawList 后走下方 _applyRecords 归一化 + 追加。占位：直接置空态。
    this._applyRecords([])
  },

  // 归一化后端记录 + 追加分页（业务映射集中在此，clone 时按接口字段微调）
  _applyRecords(rawList) {
    const { pagesize } = this.data
    const newList = (rawList || []).map((item) => {
      let images = item.images || []
      if (typeof images === 'string') {
        try {
          images = JSON.parse(images)
        } catch (err) {
          images = []
        }
      }
      return {
        id: item.id,
        type: item.type,
        typeName: TYPE_MAP[item.type] || '其他',
        content: item.content,
        images,
        status: item.status,
        statusName: STATUS_MAP[item.status] || '待处理',
        adminReply: item.admin_reply || '',
        replyAt: item.reply_at || '',
        createdAt: item.created_at || '',
      }
    })

    const combined = [...this.data.recordList, ...newList]
    const hasMore = newList.length >= pagesize
    let recordStatus = 'nomore'
    if (!combined.length) recordStatus = 'empty'
    else if (hasMore) recordStatus = 'more'

    this.setData({
      recordList: combined,
      hasMore,
      currpage: this.data.currpage + 1,
      isLoading: false,
      recordStatus,
    })
  },

  loadMore() {
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadRecords()
    }
  },

  onPreviewRecordImage(e) {
    const { urls, current } = e.currentTarget.dataset
    wx.previewImage({ current, urls })
  },
})
