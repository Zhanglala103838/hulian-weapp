// pages/demo/nav/index.js — 类目：导航
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    demoGridItems: [
      { icon: 'gift-o', label: '积分商城' },
      { icon: 'coupon-o', label: '优惠券', badge: 3 },
      { icon: 'balance-o', label: '我的钱包' },
      { icon: 'orders-o', label: '全部订单' },
      { icon: 'service-o', label: '在线客服' },
      { icon: 'star-o', label: '收藏' },
      { icon: 'location-o', label: '收货地址' },
      { icon: 'setting-o', label: '设置' },
    ],
    subTabsData: [{ name: '全部' }, { name: '待付款', badge: 128 }, { name: '待发货' }, { name: '已完成' }],
    subTabsActive: 1,
    subTabsSub: ['综合', '价格', '销量', '最新'],
    subTabsSubActive: 0,
    sortTabsKey: 'default',
    sortTabsOrder: 'asc',
    showVtb: false,
    vtbList: [
      { text: '首页', icon: 'wap-home-o', activeIcon: 'wap-home' },
      { text: '分类', icon: 'apps-o', activeIcon: 'apps-o' },
      { text: '购物车', icon: 'shopping-cart-o', activeIcon: 'shopping-cart' },
      { text: '我的', icon: 'user-o', activeIcon: 'manager' },
    ],
    vtbCurrent: 0,
    // Skyline 自绘 tabbar：base64 off/on 双份图标（非选中灰 / 选中绿）。
    // 图标形状依次 home/grid/cart/user；path 仅作展示（demo 不真 switchTab），须互异（组件 wx:key="path"）——
    // 真实项目须填 tabBar.list 里的真 tab 页路径。
    showStb: false,
    stbList: [
      { text: '首页', path: '/pages/home/index', iconOff: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDMgMyAxMWgydjloNXYtNmg0djZoNXYtOWgyeiIgZmlsbD0iIzdBN0U4MyIvPjwvc3ZnPg==', iconOn: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDMgMyAxMWgydjloNXYtNmg0djZoNXYtOWgyeiIgZmlsbD0iIzA3QzE2MCIvPjwvc3ZnPg==' },
      { text: '分类', path: '/pages/demo/index', iconOff: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTQgNGg3djdINHpNMTMgNGg3djdoLTd6TTQgMTNoN3Y3SDR6TTEzIDEzaDd2N2gtN3oiIGZpbGw9IiM3QTdFODMiLz48L3N2Zz4=', iconOn: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTQgNGg3djdINHpNMTMgNGg3djdoLTd6TTQgMTNoN3Y3SDR6TTEzIDEzaDd2N2gtN3oiIGZpbGw9IiMwN0MxNjAiLz48L3N2Zz4=' },
      { text: '购物车', path: '/pages/webview/index', iconOff: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTQgNWgybDIgMTBoOWwyLTdINyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjN0E3RTgzIiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSI5IiBjeT0iMTkiIHI9IjEuNiIgZmlsbD0iIzdBN0U4MyIvPjxjaXJjbGUgY3g9IjE3IiBjeT0iMTkiIHI9IjEuNiIgZmlsbD0iIzdBN0U4MyIvPjwvc3ZnPg==', iconOn: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTQgNWgybDIgMTBoOWwyLTdINyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDdDMTYwIiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSI5IiBjeT0iMTkiIHI9IjEuNiIgZmlsbD0iIzA3QzE2MCIvPjxjaXJjbGUgY3g9IjE3IiBjeT0iMTkiIHI9IjEuNiIgZmlsbD0iIzA3QzE2MCIvPjwvc3ZnPg==' },
      { text: '我的', path: '/pages/my/index', iconOff: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSI4IiByPSI0IiBmaWxsPSIjN0E3RTgzIi8+PHBhdGggZD0iTTQgMjFjMC00IDQtNiA4LTZzOCAyIDggNnoiIGZpbGw9IiM3QTdFODMiLz48L3N2Zz4=', iconOn: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSI4IiByPSI0IiBmaWxsPSIjMDdDMTYwIi8+PHBhdGggZD0iTTQgMjFjMC00IDQtNiA4LTZzOCAyIDggNnoiIGZpbGw9IiMwN0MxNjAiLz48L3N2Zz4=' },
    ],
    stbCurrent: 0,
    sstTabs: [{ name: '推荐' }, { name: '附近' }, { name: '最新' }, { name: '好评' }],
    sstActive: 0,
    sstDemoRows: [1, 2, 3, 4, 5, 6, 7, 8],
    segTabs: [
      { key: 'all', label: '全部' },
      { key: 'active', label: '进行中', badge: 3 },
      { key: 'done', label: '已结束' },
    ],
    segActive: 'all',
    segDirection: '-',
    chipItems: [
      { key: 'all', label: '全部' },
      { key: 'design', label: '视觉体系' },
      { key: 'motion', label: '连续动效' },
      { key: 'nav', label: '导航交互' },
      { key: 'data', label: '数据展示' },
      { key: 'overlay', label: '浮层弹窗' },
    ],
    chipActive: 'all',
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onGridItemTap(e) {
    wx.showToast({ title: `点击 ${e.detail.item.label}`, icon: 'none' })
  },
  onSubTabsChange(e) {
    this.setData({ subTabsActive: e.detail.index })
  },
  onSubTabsSubChange(e) {
    this.setData({ subTabsSubActive: e.detail.index })
  },
  onSortTabsChange(e) {
    const { key, order } = e.detail
    this.setData({ sortTabsKey: key, sortTabsOrder: order || 'asc' })
  },
  toggleVtb() {
    this.setData({ showVtb: !this.data.showVtb })
  },
  onVtbChange(e) {
    this.setData({ vtbCurrent: e.detail.index })
  },
  toggleStb() {
    this.setData({ showStb: !this.data.showStb })
  },
  // Skyline tabbar 导航解耦：组件抛 change，页面自行 switchTab（demo 只更新选中态、不真跳）
  onStbChange(e) {
    const { index } = e.detail
    if (index === this.data.stbCurrent) return
    this.setData({ stbCurrent: index })
    // 真实 Skyline 项目此处：wx.switchTab({ url: e.detail.path })
  },
  onSstTabChange(e) {
    this.setData({ sstActive: e.detail.index })
  },
  onSstSearchTap() {
    wx.showToast({ title: '点击搜索框', icon: 'none' })
  },
  onSegChange(e) {
    this.setData({ segActive: e.detail.key, segDirection: e.detail.direction })
  },
  onChipChange(e) {
    this.setData({ chipActive: e.detail.key })
  },
})
