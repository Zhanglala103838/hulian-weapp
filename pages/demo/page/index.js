// pages/demo/page/index.js — 类目：页面级
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    showBottomBar: false,
    showPortalBar: false,
    agreed: false,
    roleNavName: '张三',
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  toggleBottomBar() {
    this.setData({ showBottomBar: !this.data.showBottomBar })
  },
  togglePortalBar() {
    this.setData({ showPortalBar: !this.data.showPortalBar })
  },
  onBottomBtnTap() {
    if (!this.data.agreed) {
      wx.showToast({ title: '请先勾选协议', icon: 'none' })
      return
    }
    wx.showToast({ title: '主按钮点击', icon: 'none' })
  },
  onAgreeChange(e) {
    this.setData({ agreed: e.detail.isAgreed })
  },
  openScaffold() {
    wx.navigateTo({ url: '/pages/demo/scaffold/index' })
  },
})
