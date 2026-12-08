// pages/demo/navigation/index.js — 类目：导航与路径（13 个组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    sidebarKey: 'hot',
    sidebarItems: [
      { key: 'hot', label: '热门推荐', badge: 'NEW' },
      { key: 'serum', label: '修护精华', dot: true },
      { key: 'gift', label: '限定礼盒' },
      { key: 'disabled', label: '暂未开放', disabled: true },
    ],
    treeMainKey: 'zj',
    treeActiveId: 'hz',
    treeMultiMainKey: 'zj',
    treeMultiIds: ['hz', 'nb'],
    treeSelectItems: [
      {
        key: 'zj',
        label: '浙江',
        badge: '3',
        children: [
          { id: 'hz', text: '杭州' },
          { id: 'nb', text: '宁波' },
          { id: 'wz', text: '温州' },
        ],
      },
      {
        key: 'js',
        label: '江苏',
        children: [
          { id: 'nj', text: '南京' },
          { id: 'sz', text: '苏州' },
          { id: 'wx', text: '无锡', disabled: true },
        ],
      },
    ],
    showBackTop: false,

    // 1. accordion
    accordionItems: [
      {
        key: 'design',
        title: '设计令牌与暗色适配',
        badge: '推荐',
        content: '全部导航组件统一消费 styles/tokens.wxss 中的语义变量，切换暗色或品牌主题无需修改组件源码。',
      },
      {
        key: 'skyline',
        title: 'Skyline 渲染引擎兼容',
        content: '零第三方组件库依赖，严格避免通配符与属性选择器，确保在 WebView 与 Skyline 下均能稳定运行。',
      },
      {
        key: 'locked',
        title: '禁用项示例（不可展开）',
        content: '该项已禁用。',
        disabled: true,
      },
    ],
    accordionValue: 'design',
    accordionMultiValue: ['design', 'skyline'],

    // 2. collapsible
    collapsibleStatus: '已展开',

    // 3. tabs
    tabItems: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待处理', badge: '3' },
      { key: 'done', label: '已完成' },
      { key: 'archived', label: '已归档', disabled: true },
    ],
    scrollTabItems: [
      { key: 'overview', label: '概览' },
      { key: 'orders', label: '订单管理', badge: '9' },
      { key: 'members', label: '会员体系' },
      { key: 'coupons', label: '优惠券' },
      { key: 'analytics', label: '数据看板' },
      { key: 'settings', label: '系统设置' },
    ],
    tabLineKey: 'all',
    tabPillKey: 'pending',
    tabCardKey: 'all',
    tabScrollKey: 'overview',

    // 4. breadcrumb
    breadcrumbItems: [
      { key: 'home', label: '工作台' },
      { key: 'orders', label: '订单中心' },
      { key: 'detail', label: '订单详情' },
    ],
    breadcrumbLastTap: '',

    // 5. pagination
    pageCurrent: 3,
    simplePageCurrent: 2,

    // 6. steps
    stepCurrent: 1,
    stepItems: [
      { title: '提交申请', desc: '已完成' },
      { title: '审核中', desc: '预计 1 小时' },
      { title: '审批通过', desc: '待处理' },
    ],
    verticalSteps: [
      { title: '订单已创建', desc: '2026-12-08 09:30 订单号 #2026120801' },
      { title: '仓库拣货中', desc: '2026-12-08 10:15 华东一号仓已接单' },
      { title: '异常拦截', desc: '收件地址需二次确认', status: 'error' },
      { title: '等待派送', desc: '确认后即刻发出' },
    ],

    // 9. anchor-nav
    anchorItems: [
      { id: 'intro', label: '基础信息' },
      { id: 'spec', label: '规格参数' },
      { id: 'reviews', label: '用户评价' },
      { id: 'service', label: '售后保障' },
      { id: 'faq', label: '常见问题' },
    ],
    activeAnchor: 'intro',

    // 10. dropdown-menu
    dropdownItems: [
      {
        key: 'category',
        title: '全部分类',
        value: 'all',
        options: [
          { label: '全部分类', value: 'all' },
          { label: '导航组件', value: 'nav' },
          { label: '反馈组件', value: 'feedback' },
          { label: '数据展示', value: 'data' },
        ],
      },
      {
        key: 'sort',
        title: '综合排序',
        value: 'default',
        options: [
          { label: '综合排序', value: 'default' },
          { label: '最近更新', value: 'latest' },
          { label: '使用最多', value: 'popular' },
        ],
      },
      {
        key: 'status',
        title: '状态',
        value: 'active',
        options: [
          { label: '已上线', value: 'active' },
          { label: '灰度中', value: 'beta' },
          { label: '已归档', value: 'archived' },
        ],
      },
    ],
    dropdownSummary: '全部分类、综合排序、已上线',

    // 11. action-toolbar
    toolbarActiveKey: 'edit',
    toolbarBarItems: [
      { key: 'edit', label: '编辑', icon: '✎', active: true },
      { key: 'comment', label: '评论', icon: '💬', badge: '5' },
      { key: 'star', label: '收藏', icon: '★' },
      { key: 'share', label: '分享', icon: '↗' },
      { key: 'delete', label: '删除', icon: '×', disabled: true },
    ],
    toolbarFloatItems: [
      { key: 'copy', label: '复制', icon: '⧉' },
      { key: 'pin', label: '置顶', icon: '📌', active: true },
      { key: 'more', label: '更多', icon: '⋯' },
    ],

    // 12. index-bar
    indexLetters: ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'S', 'W', 'X', 'Z'],
    activeLetter: 'H',
    cityMap: {
      A: ['安庆', '鞍山'],
      B: ['北京', '保定', '包头'],
      C: ['成都', '重庆', '长沙'],
      D: ['大连', '东莞'],
      F: ['福州', '佛山'],
      G: ['广州', '贵阳'],
      H: ['杭州', '合肥', '哈尔滨'],
      S: ['上海', '深圳', '苏州'],
      W: ['武汉', '无锡', '温州'],
      X: ['西安', '厦门'],
      Z: ['郑州', '珠海', '中山'],
    },
    activeCities: ['杭州', '合肥', '哈尔滨'],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
    const top = (e && e.detail && typeof e.detail.scrollTop === 'number') ? e.detail.scrollTop : ((e && e.scrollTop) || 0)
    const shouldShow = top > 320
    if (shouldShow !== this.data.showBackTop) {
      this.setData({ showBackTop: shouldShow })
    }
  },

  onAccordionChange(e) {
    this.setData({ accordionValue: e.detail.value })
  },

  onAccordionMultiChange(e) {
    this.setData({ accordionMultiValue: e.detail.value })
  },

  onCollapsibleChange(e) {
    this.setData({ collapsibleStatus: e.detail.open ? '已展开' : '已收起' })
  },

  onTabLineChange(e) {
    this.setData({ tabLineKey: e.detail.key })
  },

  onTabPillChange(e) {
    this.setData({ tabPillKey: e.detail.key })
  },

  onTabCardChange(e) {
    this.setData({ tabCardKey: e.detail.key })
  },

  onTabScrollChange(e) {
    this.setData({ tabScrollKey: e.detail.key })
  },

  onBreadcrumbSelect(e) {
    this.setData({ breadcrumbLastTap: `点击了「${e.detail.item.label}」` })
    wx.showToast({ title: `返回：${e.detail.item.label}`, icon: 'none' })
  },

  onPageChange(e) {
    this.setData({ pageCurrent: e.detail.current })
  },

  onSimplePageChange(e) {
    this.setData({ simplePageCurrent: e.detail.current })
  },

  onStepChange(e) {
    this.setData({ stepCurrent: e.detail.current })
  },

  onNextStep() {
    const next = (this.data.stepCurrent + 1) % this.data.stepItems.length
    this.setData({ stepCurrent: next })
  },

  onBackTop() {
    wx.showToast({ title: '已回到顶部', icon: 'none' })
  },

  onAnchorSelect(e) {
    this.setData({ activeAnchor: e.detail.id })
  },

  onDropdownChange(e) {
    const { key, value } = e.detail
    const nextItems = this.data.dropdownItems.map((col) => {
      if (col.key !== key) return col
      return Object.assign({}, col, { value })
    })
    const summary = nextItems
      .map((col) => {
        const matched = col.options.find((o) => o.value === col.value)
        return matched ? matched.label : col.title
      })
      .join('，')
    this.setData({
      dropdownItems: nextItems,
      dropdownSummary: summary,
    })
  },

  onToolbarBarSelect(e) {
    const { key, item } = e.detail
    const nextItems = this.data.toolbarBarItems.map((it) => Object.assign({}, it, {
      active: it.key === key,
    }))
    this.setData({
      toolbarActiveKey: key,
      toolbarBarItems: nextItems,
    })
    wx.showToast({ title: `操作：${item.label}`, icon: 'none' })
  },

  onToolbarFloatSelect(e) {
    const { key, item } = e.detail
    const nextItems = this.data.toolbarFloatItems.map((it) => Object.assign({}, it, {
      active: it.key === key,
    }))
    this.setData({ toolbarFloatItems: nextItems })
    wx.showToast({ title: `悬浮工具：${item.label}`, icon: 'none' })
  },

  onIndexSelect(e) {
    const letter = e.detail.index
    this.setData({
      activeLetter: letter,
      activeCities: this.data.cityMap[letter] || [],
    })
  },

  onLinkTap(e) {
    const { text, openType, url } = e.detail
    if (!url) {
      wx.showToast({ title: `点击链接：${text}`, icon: 'none' })
    } else if (openType === 'copy') {
      wx.showToast({ title: '链接已复制', icon: 'none' })
    }
  },

  onSidebarChange(e) {
    this.setData({ sidebarKey: e.detail.key })
  },

  onTreeNavChange(e) {
    this.setData({ treeMainKey: e.detail.key })
  },

  onTreeItemClick(e) {
    this.setData({ treeActiveId: e.detail.activeId })
    wx.showToast({ title: `已选：${e.detail.item.text}`, icon: 'none' })
  },

  onTreeMultiNavChange(e) {
    this.setData({ treeMultiMainKey: e.detail.key })
  },

  onTreeMultiItemClick(e) {
    this.setData({ treeMultiIds: e.detail.activeId })
  },
})
