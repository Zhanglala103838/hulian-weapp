// pages/demo/data/index.js — 类目：数据展示
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    goodsIcons: [
      { key: 'service', label: '客服', icon: 'service', openType: 'contact' },
      { key: 'cart', label: '购物车', icon: 'cart', badge: '3' },
      { key: 'fav', label: '收藏', icon: 'star-o' },
    ],
    goodsButtons: [
      { key: 'add', text: '加入购物车', tone: 'soft' },
      { key: 'buy', text: '立即购买', tone: 'primary' },
    ],
    navCompact: false,
    cdEnd: 0,
    calMarked: [],
    mediaCardCover: 'https://img.yzcdn.cn/vant/apple-1.jpg',
    mediaBannerList: [
      { type: 'image', url: 'https://img.yzcdn.cn/vant/apple-1.jpg' },
      { type: 'image', url: 'https://img.yzcdn.cn/vant/apple-2.jpg' },
      { type: 'image', url: 'https://img.yzcdn.cn/vant/apple-3.jpg' },
    ],
    statsItems: [
      { value: '128', label: '关注' },
      { value: '2.4k', label: '粉丝' },
      { value: '86', label: '获赞' },
    ],
    priceBreakdownItems: [
      { label: '商品金额', value: '¥128.00' },
      { label: '运费', value: '¥6.00' },
      { label: '优惠券', value: '-¥20.00', highlight: true },
      { label: '会员折扣', value: '-¥8.00', hidden: true },
    ],
    priceBreakdownTotal: { label: '合计', value: '¥114.00' },
    ptlSteps: [
      { label: '提交申请', desc: '' },
      { label: '审核处理中', desc: '预计 1-3 个工作日' },
      { label: '处理完成，请耐心等待', desc: '' },
    ],
    ptlCurrent: 1,
    tableColumns: [
      { key: 'name', title: '名称', align: 'left' },
      { key: 'count', title: '数量', width: 120, align: 'center' },
      { key: 'status', title: '状态', width: 140, align: 'center' },
      { key: 'handle', title: '操作', width: 100, align: 'center' },
    ],
    tableChildColumns: [
      { key: 'label', title: '子项', align: 'left' },
      { key: 'value', title: '值', width: 200, align: 'center' },
    ],
    tableData: [
      { name: '分组 A', count: 12, status: '正常', children: [{ label: '明细一', value: 8 }, { label: '明细二', value: 4 }] },
      { name: '分组 B', count: 5, status: '正常', handle: '查看' },
      { name: '分组 C', count: 0, status: '停用' },
    ],
    guaranteeItems: [{ text: '7 天无理由' }, { text: '正品保障' }, { text: '极速退款' }],
  },

  onLoad() {
    this.setData({ cdEnd: Date.now() + 3600 * 1000 }) // count-down / media-card 倒计时：1 小时
    const now = new Date()
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    this.setData({ calMarked: [`${ym}-01`, `${ym}-02`, `${ym}-03`] }) // 标记本月 1/2/3 号
  },

  onWfItemTap(e) {
    wx.showToast({ title: `点击卡片 ${e.detail.id}`, icon: 'none' })
  },
  onWfPraise(e) {
    wx.showToast({ title: `点赞 ${e.detail.id}（页面调接口后回写 datas）`, icon: 'none' })
  },
  onCalSelect(e) {
    wx.showToast({ title: `选中 ${e.detail.getMonth() + 1}/${e.detail.getDate()}`, icon: 'none' })
  },
  onMediaBannerTap(e) {
    wx.showToast({ title: `点击第 ${e.detail.index + 1} 张`, icon: 'none' })
  },
  onMediaCardTap() {
    wx.showToast({ title: 'media-card tap', icon: 'none' })
  },
  onStatsTap(e) {
    wx.showToast({ title: `点击第 ${e.detail.index + 1} 项`, icon: 'none' })
  },
  onPtlTap(e) {
    wx.showToast({ title: `第 ${e.detail.index + 1} 步`, icon: 'none' })
  },
  onTableGetMore() {
    wx.showToast({ title: '触底加载更多', icon: 'none' })
  },
  onTableExpand() {
    /* 展开子表，组件内部处理 */
  },
  onTableHandleTap(e) {
    wx.showToast({ title: `操作：${(e.detail.row && e.detail.row.name) || ''}`, icon: 'none' })
  },
  onCouponAction() {
    wx.showToast({ title: '触发领取/使用', icon: 'none' })
  },
  onProductTap() {
    wx.showToast({ title: 'product-card tap', icon: 'none' })
  },
  onEditorialTap(e) {
    wx.showToast({ title: `点击：${(e.detail && e.detail.title) || 'editorial-card'}`, icon: 'none' })
  },
  onEditorialAction(e) {
    wx.showToast({ title: `加入清单：${(e.detail && e.detail.title) || ''}`, icon: 'none' })
  },
  onSubmitBarTap() {
    wx.showToast({ title: '提交订单 ¥269.00', icon: 'success' })
  },
  onGoodsIconTap(e) {
    wx.showToast({ title: `点击：${e.detail.item.label}`, icon: 'none' })
  },
  onGoodsBtnTap(e) {
    wx.showToast({ title: `触发：${e.detail.item.text}`, icon: 'none' })
  },
  onPageScroll(e) {
    syncNavCompact(this, e)
  },
})
