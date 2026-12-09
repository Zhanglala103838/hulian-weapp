// pages/demo/data-kit/index.js — 类目：数据展示与可视化（20 个组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,

    // avatar-group
    avatarList: [
      { text: '林' },
      { text: '陈' },
      { text: '周' },
      { text: '吴' },
      { text: '赵' },
      { text: '孙' },
      { text: '钱' },
    ],

    // descriptions
    orderDescriptions: [
      { label: '订单编号', value: 'ORD-20261208-0092' },
      { label: '支付方式', value: '微信支付' },
      { label: '收货城市', value: '杭州市 西湖区' },
      { label: '预计送达', value: '明日 14:00 前' },
    ],

    // comment-item
    commentLikes: 28,
    commentLiked: false,
    commentReplies: [
      { author: '陈设计', content: '暗色模式下的令牌映射也很干净！', time: '5分钟前' },
      { author: '林研发', content: '零第三方依赖打包体积下降了 40%。', time: '刚刚' },
    ],

    // relative-time
    tsNow: Date.now() - 20 * 1000,
    tsMinutes: Date.now() - 18 * 60 * 1000,
    tsHours: Date.now() - 5 * 3600 * 1000,
    tsYesterday: Date.now() - 26 * 3600 * 1000,
    tsEarlier: '2026/10/01 09:30:00',

    // meter & score-ring
    meterValue: 72,
    scoreValue: 88,

    // sparkline
    sparkValuesA: [24, 38, 32, 54, 48, 72, 65, 91, 78, 84, 62, 96],
    sparkValuesB: [18, 22, 16, 28, 35, 30, 44, 52, 47, 60, 58, 66],

    // funnel-chart
    funnelItems: [
      { label: '曝光访问', value: 12800, rate: '100%' },
      { label: '商品浏览', value: 7420, rate: '58.0%' },
      { label: '加入购物车', value: 3180, rate: '24.8%' },
      { label: '提交订单', value: 1460, rate: '11.4%' },
      { label: '完成支付', value: 980, rate: '7.7%' },
    ],

    // heatmap-grid (4 rows x 14 cols = 56 cells)
    heatmapCells: [
      0, 1, 2, 0, 3, 4, 2, 1, 0, 2, 3, 4, 1, 2,
      1, 2, 3, 2, 1, 0, 1, 3, 4, 3, 2, 1, 0, 3,
      2, 0, 1, 4, 3, 2, 2, 1, 2, 4, 4, 3, 2, 1,
      0, 1, 2, 3, 4, 3, 1, 0, 2, 3, 2, 4, 3, 2,
    ],

    // marquee
    marqueeItems: [
      '零第三方依赖，纯原生 WXML/WXSS',
      'Skyline 兼容，无属性/通配选择器',
      '三层语义 Token，亮暗自动适配',
      '20 个数据展示与轻量可视化组件',
    ],

    // tree-view
    treeNodes: [
      {
        key: 'design',
        label: '设计系统 Design System',
        badge: '3',
        children: [
          {
            key: 'tokens',
            label: '语义令牌 tokens.wxss',
            badge: '48',
            children: [
              { key: 'color', label: '颜色色阶与状态色', badge: '24' },
              { key: 'motion', label: '缓动曲线与动效时长', badge: '8' },
            ],
          },
          { key: 'typography', label: '排版与等宽数字', badge: '12' },
        ],
      },
      {
        key: 'dataviz',
        label: '轻量可视化组件',
        badge: '5',
        children: [
          { key: 'score-ring', label: 'score-ring 环形评分环' },
          { key: 'sparkline', label: 'sparkline 迷你趋势图' },
          { key: 'funnel', label: 'funnel-chart 转化漏斗' },
        ],
      },
    ],
    selectedTreeKey: 'tokens',

    // credit-card
    cardTier: 'dark',

    // radar-chart
    radarIndicators: [
      { label: '速度', value: 75 },
      { label: '耐力', value: 68 },
      { label: '力量', value: 62 },
      { label: '灵敏', value: 82 },
      { label: '协调', value: 78 },
      { label: '弹跳', value: 85 },
    ],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onCardTap() {
    wx.showToast({ title: '点击了可按压卡片', icon: 'none' })
  },

  onUserTap() {
    wx.showToast({ title: '查看成员资料', icon: 'none' })
  },

  onCommentLike(e) {
    const { liked, likes } = e.detail
    this.setData({ commentLiked: liked, commentLikes: likes })
  },

  onCommentReply(e) {
    wx.showToast({ title: `回复 @${e.detail.author}`, icon: 'none' })
  },

  onStepMeter() {
    const next = this.data.meterValue >= 96 ? 28 : this.data.meterValue + 16
    this.setData({ meterValue: next })
  },

  onStepScore() {
    const next = this.data.scoreValue >= 95 ? 52 : this.data.scoreValue + 12
    this.setData({ scoreValue: next })
  },

  onTreeSelect(e) {
    this.setData({ selectedTreeKey: e.detail.key })
  },

  onSwitchCardTier(e) {
    const tier = e.currentTarget.dataset.tier
    if (tier) this.setData({ cardTier: tier })
  },
})
