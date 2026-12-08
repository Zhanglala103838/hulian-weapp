// pages/demo/layout/index.js — 类目：布局与移动交互
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    fabActions: [
      { key: 'new', label: '新建文档', icon: '✎' },
      { key: 'scan', label: '扫一扫', icon: '⊞' },
      { key: 'share', label: '分享', icon: '↗' },
    ],
    swipeLeft: [{ key: 'read', label: '已读', tone: 'primary' }],
    swipeRight: [
      { key: 'pin', label: '置顶', tone: 'warning' },
      { key: 'del', label: '删除', tone: 'danger' },
    ],
    ptrRefreshing: false,
    ptrItems: ['消息 1、下拉试试刷新', '消息 2、原生 scroll-view refresher', '消息 3、顺滑回弹'],
    pickerColumns: [
      ['08 时', '09 时', '10 时', '11 时', '12 时'],
      ['00 分', '15 分', '30 分', '45 分'],
    ],
    pickerValue: [1, 2],
    pickerResult: '09 时 30 分',
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onFabSelect(e) {
    wx.showToast({ title: `触发：${e.detail.item.label}`, icon: 'none' })
  },

  onSwipeAction(e) {
    wx.showToast({ title: `滑动操作：${e.detail.item.label}`, icon: 'none' })
  },

  onPullRefresh() {
    this.setData({ ptrRefreshing: true })
    setTimeout(() => {
      const next = [`新消息 #${this.data.ptrItems.length + 1}`, ...this.data.ptrItems]
      this.setData({ ptrRefreshing: false, ptrItems: next })
    }, 700)
  },

  onPickerChange(e) {
    const labels = (e.detail && e.detail.labels) || []
    this.setData({ pickerResult: labels.join(' ') })
  },
})
