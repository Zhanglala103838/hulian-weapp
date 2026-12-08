// pages/demo/pages/index.js — Tab 4：整页场景与模板库（8 套全现代组件场景 + 6 套经典脚手架）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../../store/index'
const { syncNavCompact } = require('../../../utils/pageScaffold')

const ALL_PAGES = [
  // 8 套全新现代组件整页场景
  {
    name: 'ai-copilot-page',
    kind: 'scene',
    cat: 'ai',
    title: 'AI 智能副驾驶工作台',
    tag: 'AI 场景',
    path: 'pages/demo/scene-preview/?id=ai-copilot-page',
    desc: '完整对话流 + 深度推理折叠链 + 工具调用卡 + 推荐提问 + 历史会话抽屉',
    comps: ['conversation', 'thinking-block', 'tool-call', 'prompt-input', 'thread-list'],
  },
  {
    name: 'agent-workspace-page',
    kind: 'scene',
    cat: 'ai',
    title: 'Agent 自主任务与审批中心',
    tag: 'AI 场景',
    path: 'pages/demo/scene-preview/?id=agent-workspace-page',
    desc: '多步执行计划 + 后台任务进度 + 人工确认卡 + 引用来源与结构化案卷',
    comps: ['agent-plan', 'confirm-card', 'task-runner', 'artifact-card', 'dossier-card'],
  },
  {
    name: 'analytics-dashboard-page',
    kind: 'scene',
    cat: 'data',
    title: '经营数据驾驶舱',
    tag: '数据看板',
    path: 'pages/demo/scene-preview/?id=analytics-dashboard-page',
    desc: '实时 GMV 数字滚动 + 迷你折线 + 4 宫格 KPI + 评分环 + 转化漏斗 + 活跃热力图',
    comps: ['number-ticker', 'sparkline', 'metric-card', 'score-ring', 'funnel-chart', 'heatmap-grid'],
  },
  {
    name: 'product-launch-page',
    kind: 'scene',
    cat: 'data',
    title: '旗舰新品发布营销页',
    tag: '营销视觉',
    path: 'pages/demo/scene-preview/?id=product-launch-page',
    desc: '极光流光 Hero + 渐变打字机 + 聚光 Bento 卖点矩阵 + 跑马灯 + FAQ + 悬浮 FAB',
    comps: ['aurora-bg', 'border-beam', 'gradient-text', 'bento-grid', 'spotlight-card', 'fab'],
  },
  {
    name: 'multi-step-wizard-page',
    kind: 'scene',
    cat: 'form',
    title: '多步骤申请向导页',
    tag: '现代表单',
    path: 'pages/demo/scene-preview/?id=multi-step-wizard-page',
    desc: '3 步状态机向导：资料填写 → 方案与预算滑块配置 → 提交结果页闭环',
    comps: ['steps', 'input-field', 'select-field', 'choicebox', 'slider-field', 'result'],
  },
  {
    name: 'checkout-wallet-page',
    kind: 'scene',
    cat: 'form',
    title: '金融卡包与极速收银台',
    tag: '交易支付',
    path: 'pages/demo/scene-preview/?id=checkout-wallet-page',
    desc: '黑金虚拟卡 + 优惠横幅 + 席位步进与实时算价 + 6 位安全码校验 + 礼花成功页',
    comps: ['credit-card', 'banner', 'stepper-input', 'choicebox', 'input-otp', 'confetti-burst'],
  },
  {
    name: 'community-article-page',
    kind: 'scene',
    cat: 'community',
    title: '专栏文章与社区讨论页',
    tag: '内容社区',
    path: 'pages/demo/scene-preview/?id=community-article-page',
    desc: '作者名片 + 协作成员墙 + Markdown 正文 + 代码块 + 飘屏互动 + 评论点赞 + 工具栏',
    comps: ['user-card', 'markdown-view', 'code-block', 'floating-reactions', 'comment-item', 'action-toolbar'],
  },
  {
    name: 'help-center-page',
    kind: 'scene',
    cat: 'community',
    title: '帮助中心与工单知识库',
    tag: '服务支持',
    path: 'pages/demo/scene-preview/?id=help-center-page',
    desc: '面包屑 + 下拉筛选 + 树形知识库 + FAQ 手风琴 + 左滑工单管理 + 抽屉新建',
    comps: ['breadcrumb', 'dropdown-menu', 'tree-view', 'accordion', 'swipe-action', 'drawer'],
  },

  // 6 套经典整页（已全面升级现代组件库）
  {
    name: 'home-portal-page',
    kind: 'template',
    cat: 'classic',
    title: '首页门户模板',
    tag: '已焕新',
    path: 'templates/home-portal-page/',
    desc: '极光流光 Hero + 公告横幅 + 聚光 Bento 入口 + 胶囊分类精选网格',
    comps: ['aurora-bg', 'border-beam', 'bento-grid', 'spotlight-card', 'tabs'],
  },
  {
    name: 'tab-list-page',
    kind: 'template',
    cat: 'classic',
    title: 'Tab 列表模板',
    tag: '已焕新',
    path: 'templates/tab-list-page/',
    desc: '原生搜索框 + 下拉排序筛选 + 分段胶囊 + 左滑收藏列表 + 分页器',
    comps: ['input-field', 'dropdown-menu', 'segmented-tabs', 'swipe-action', 'pagination'],
  },
  {
    name: 'user-center-page',
    kind: 'template',
    cat: 'classic',
    title: '个人中心模板',
    tag: '已焕新',
    path: 'templates/user-center-page/',
    desc: '用户资料卡 + 黑金会员卡 + 3 列资产指标 + 成长值进度条 + 手风琴权益',
    comps: ['user-card', 'credit-card', 'metric-card', 'meter', 'accordion'],
  },
  {
    name: 'account-profile-page',
    kind: 'template',
    cat: 'classic',
    title: '资料编辑模板',
    tag: '已焕新',
    path: 'templates/account-profile-page/',
    desc: '实时联动名片 + 原生输入/选择/多行域 + 推送开关 + 顶部轻提示',
    comps: ['user-card', 'input-field', 'select-field', 'textarea-field', 'switch-control'],
  },
  {
    name: 'feedback-form-page',
    kind: 'template',
    cat: 'classic',
    title: '意见反馈模板',
    tag: '已焕新',
    path: 'templates/feedback-form-page/',
    desc: '提示框 + 分类选项卡 + 满意度评分 + 语音录制 + 结果页礼花反馈',
    comps: ['callout', 'choicebox', 'rating', 'voice-record', 'result'],
  },
  {
    name: 'auth-login-page',
    kind: 'template',
    cat: 'classic',
    title: '登录授权模板',
    tag: '已焕新',
    path: 'templates/auth-login-page/',
    desc: '极光渐变视觉 + 手机号与 6 位 OTP 验证码 + 协议勾选与抽屉条款',
    comps: ['aurora-bg', 'input-field', 'input-otp', 'checkbox', 'drawer'],
  },
]

Page({
  data: {
    navCompact: false,
    navHeight: 88,
    theme: store.theme,
    themePrimary: store.themePrimary,
    themeClass: store.themeClass,
    activeTab: 'templates',
    slideClass: '',
    sectionTabs: [
      { key: 'templates', label: '整页场景 (14)' },
      { key: 'skeletons', label: '骨架变体' },
      { key: 'runtime', label: '运行骨架页' },
    ],
    activeCat: 'all',
    catChips: [
      { key: 'all', label: '全部 (14)' },
      { key: 'ai', label: 'AI 智能体' },
      { key: 'data', label: '数据与营销' },
      { key: 'form', label: '表单与交易' },
      { key: 'community', label: '社区与服务' },
      { key: 'classic', label: '经典模板' },
    ],
    filteredTemplates: ALL_PAGES,
    activeSk: 'home',
    skeletonTypes: [
      { key: 'home', label: '首页' },
      { key: 'detail', label: '详情' },
      { key: 'list', label: '列表' },
      { key: 'summary-list', label: '汇总' },
      { key: 'form', label: '表单' },
    ],
  },

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['theme', 'themePrimary', 'themeClass'],
      actions: [],
    })
    this.storeBindings.updateStoreBindings()
  },

  onShow() {
    store.setTabbarSelected(3)
  },

  onUnload() {
    this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onNavReady(e) {
    if (e.detail && e.detail.headHeight) {
      this.setData({ navHeight: Math.max(0, e.detail.headHeight - 2) })
    }
  },

  onTabChange(e) {
    const dir = (e.detail && e.detail.direction) || 'right'
    this.setData({
      activeTab: e.detail.key,
      slideClass: dir === 'left' ? 'tab-panel--from-left' : 'tab-panel--from-right',
    })
  },

  onCatChange(e) {
    const key = e.detail.key
    const list = key === 'all' ? ALL_PAGES : ALL_PAGES.filter((item) => item.cat === key)
    this.setData({ activeCat: key, filteredTemplates: list })
  },

  onSkChange(e) {
    this.setData({ activeSk: e.detail.key })
  },

  openTemplate(e) {
    const id = e.currentTarget.dataset.id
    const kind = e.currentTarget.dataset.kind
    if (!id) return
    const route = kind === 'scene'
      ? `/pages/demo/scene-preview/index?id=${id}`
      : `/pages/demo/template-preview/index?id=${id}`
    wx.navigateTo({ url: route })
  },

  copyPath(e) {
    const p = e.currentTarget.dataset.path
    if (!p) return
    wx.setClipboardData({
      data: p,
      success: () => {
        wx.hideToast()
        wx.showToast({ title: `已复制 ${p}`, icon: 'none' })
      },
    })
  },

  goPage(e) {
    const url = e.currentTarget.dataset.url
    if (url) wx.navigateTo({ url })
  },
})
