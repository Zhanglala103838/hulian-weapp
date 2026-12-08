// pages/demo/overlay/index.js — 类目：反馈浮层
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    showPopup: false,
    showLogin: false,
    policyShow: false,
    policyList: [
      { title: '用户服务协议', content: '<p>这里是《用户服务协议》正文，由页面通过 protocols 注入 HTML。</p>' },
      { title: '隐私政策', content: '<p>这里是《隐私政策》正文，说明信息收集与使用范围。</p>' },
    ],
    showSuccess: false,
    ruleShow: false,
    ruleContent:
      '<p style="margin-bottom:16rpx;">一、本活动最终解释权归主办方所有。</p><p style="margin-bottom:16rpx;">二、参与活动即视为同意本规则全部条款，请仔细阅读后再参与。</p><p style="margin-bottom:16rpx;">三、如遇不可抗力，主办方有权对活动时间与内容进行调整。</p>',
    regShow: false,
    mvShow: false,
    mvCurrent: 0,
    mvList: [
      { img: 'https://img.yzcdn.cn/vant/apple-1.jpg' },
      { img: 'https://img.yzcdn.cn/vant/apple-2.jpg' },
      { img: 'https://img.yzcdn.cn/vant/apple-3.jpg' },
    ],
    popupAdShow: false,
    dragSheetShow: false,
    actionSheetShow: false,
    actionSheetItems: [
      { name: '转发给好友', subname: '分享当前页面卡片' },
      { name: '复制链接' },
      { name: '不可用选项', disabled: true },
      { name: '删除记录', danger: true },
    ],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onFloatTap() {
    wx.showToast({ title: '悬浮按钮点击', icon: 'none' })
  },
  openPopup() {
    this.setData({ showPopup: true })
  },
  closePopup() {
    this.setData({ showPopup: false })
  },
  openLogin() {
    this.setData({ showLogin: true })
  },
  closeLogin() {
    this.setData({ showLogin: false })
  },
  openPolicy() {
    this.setData({ policyShow: true })
  },
  onPolicyAgree() {
    this.setData({ policyShow: false })
    wx.showToast({ title: '已同意全部协议', icon: 'none' })
  },
  onPolicyClose() {
    this.setData({ policyShow: false })
  },
  openSuccess() {
    this.setData({ showSuccess: true })
  },
  closeSuccess() {
    this.setData({ showSuccess: false })
  },
  openRule() {
    this.setData({ ruleShow: true })
  },
  onRuleClose() {
    this.setData({ ruleShow: false })
  },
  openReg() {
    this.setData({ regShow: true })
  },
  onRegSubmit(e) {
    this.setData({ regShow: false })
    wx.showToast({ title: `提交：${(e.detail && e.detail.name) || ''}`, icon: 'none' })
  },
  onRegClose() {
    this.setData({ regShow: false })
  },
  openMv() {
    this.setData({ mvShow: true, mvCurrent: 0 })
  },
  onMvClose() {
    this.setData({ mvShow: false })
  },
  onMvChange(e) {
    this.setData({ mvCurrent: e.detail.current !== undefined ? e.detail.current : this.data.mvCurrent })
  },
  openPopupAd() {
    this.setData({ popupAdShow: true })
  },
  onPopupAdClick() {
    this.setData({ popupAdShow: false })
    wx.showToast({ title: '广告点击（页面自行 navigate）', icon: 'none' })
  },
  onPopupAdClose() {
    this.setData({ popupAdShow: false })
  },
  openDragSheet() {
    this.setData({ dragSheetShow: true })
  },
  closeDragSheet() {
    this.setData({ dragSheetShow: false })
  },
  openActionSheet() {
    this.setData({ actionSheetShow: true })
  },
  closeActionSheet() {
    this.setData({ actionSheetShow: false })
  },
  onActionSheetSelect(e) {
    this.setData({ actionSheetShow: false })
    wx.showToast({ title: `选择了：${e.detail.item.name}`, icon: 'none' })
  },
})
