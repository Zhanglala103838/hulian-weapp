// pages/demo/form/index.js — 类目：表单
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    // image-upload-grid：已上传 url 列表（demo 用临时路径模拟）
    uploadList: [],
    // area-picker-popup
    areaShow: false,
    areaPicked: '',
    // time-slot-picker
    tsShow: false,
    tsPicked: '',
    tsSlots: ['09:00', '09:30', '10:00', '10:30', '11:00', '13:30', '14:00', '14:30', '15:00'],
    // protocol-agree-row
    agreeChecked: false,
    agreeProtocols: [{ name: '用户服务协议' }, { name: '隐私政策' }],
    // search-bar
    searchVal: '',
    // list-search
    listSearchVal: '',
    // select-popup
    selectShow: false,
    selectVal: 'pm',
    selectPickedLabel: '产品经理',
    selectOptions: [
      { label: '产品经理', value: 'pm', desc: '负责产品规划与需求演进' },
      { label: '前端工程师', value: 'fe', desc: '负责多端交互与体验研发' },
      { label: '后端工程师', value: 'be', desc: '负责服务架构与数据治理' },
      { label: '体验设计师', value: 'ux', desc: '负责设计系统与交互规范' },
    ],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  // ── brand-button ──
  onBrandTap() {
    wx.showToast({ title: '按钮点击', icon: 'none' })
  },
  onBrandGetPhone(e) {
    // 真机授权后 e.detail 携带 encryptedData/iv，模板不解密，交由页面调后端换手机号
    const ok = e.detail && (e.detail.encryptedData || e.detail.code)
    wx.showToast({ title: ok ? '已授权，待换手机号' : '已取消授权', icon: 'none' })
  },

  // ── image-upload-grid ──
  onUploadChoose(e) {
    const paths = (e.detail.tempFiles || []).map((f) => f.tempFilePath).filter(Boolean)
    this.setData({ uploadList: this.data.uploadList.concat(paths) })
  },
  onUploadChange(e) {
    this.setData({ uploadList: e.detail.list })
  },
  onUploadPreview() {
    /* 组件内部已调 wx.previewImage */
  },

  // ── area-picker-popup ──
  openAreaPicker() {
    this.setData({ areaShow: true })
  },
  onAreaConfirm(e) {
    const { province, city, area } = e.detail
    this.setData({ areaShow: false, areaPicked: `${province || ''}${city || ''}${area || ''}` })
  },
  onAreaCancel() {
    this.setData({ areaShow: false })
  },

  // ── time-slot-picker ──
  openTs() {
    this.setData({ tsShow: true })
  },
  onTsConfirm(e) {
    this.setData({ tsShow: false, tsPicked: e.detail.label || e.detail.value || '' })
  },
  onTsClose() {
    this.setData({ tsShow: false })
  },

  // ── protocol-agree-row ──
  onAgreeRowChange(e) {
    this.setData({ agreeChecked: e.detail.checked })
  },
  onAgreeLinkTap(e) {
    wx.showToast({ title: `点击 ${e.detail.name}`, icon: 'none' })
  },
  onSearchInput(e) {
    this.setData({ searchVal: e.detail.value })
  },
  onSearchConfirm(e) {
    wx.showToast({ title: `搜索：${(e.detail && e.detail.value) || '空'}`, icon: 'none' })
  },
  onListSearchInput(e) {
    this.setData({ listSearchVal: e.detail.value })
  },
  onListSearchClear() {
    this.setData({ listSearchVal: '' })
  },
  onListSearchSubmit() {
    wx.showToast({ title: `搜索：${this.data.listSearchVal || '空'}`, icon: 'none' })
  },
  openSelectPopup() {
    this.setData({ selectShow: true })
  },
  closeSelectPopup() {
    this.setData({ selectShow: false })
  },
  onSelectConfirm(e) {
    const { value, option } = e.detail || {}
    this.setData({
      selectShow: false,
      selectVal: value,
      selectPickedLabel: (option && option.label) || String(value || ''),
    })
  },
})
