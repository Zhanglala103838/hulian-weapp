// pages/demo/scene-preview/index.js — 8 套全现代组件驱动的整页场景预览
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../../store/index'
const { syncNavCompact } = require('../../../utils/pageScaffold')

const TITLE_MAP = {
  'ai-copilot-page': 'AI 智能副驾驶工作台',
  'agent-workspace-page': 'Agent 自主任务与审批中心',
  'analytics-dashboard-page': '经营数据驾驶舱',
  'multi-step-wizard-page': '多步骤申请向导',
  'community-article-page': '专栏文章与社区讨论',
  'checkout-wallet-page': '金融卡包与极速收银台',
  'product-launch-page': '旗舰新品发布营销页',
  'help-center-page': '帮助中心与工单知识库',
}

Page({
  data: {
    navCompact: false,
    navHeight: 88,
    theme: store.theme,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,

    sceneId: 'ai-copilot-page',
    pageTitle: '现代场景页预览',
    toastVisible: false,
    toastMsg: '',

    // 1. AI Copilot
    aiScrollTrigger: 0,
    aiInput: '',
    aiSending: false,
    aiLiked: '',
    threadDrawer: false,
    activeThreadId: 't1',
    aiMessages: [
      { id: 'c0', role: 'system', name: '', time: '', content: '已连接增长分析 Copilot，支持工具调用与推理链', status: 'done' },
      { id: 'c1', role: 'user', name: '林产品', time: '14:20', content: '帮我分析近 7 天转化提升的主要来源，并给出投放建议。', status: 'done' },
      { id: 'c2', role: 'assistant', name: 'Copilot', time: '14:20', content: '近 7 天支付转化率环比提升 3.4%，主要增量来自晚间 20:00–22:00 拼团入口。建议将定向满减券推送提前至 19:45 以承接峰值。', status: 'done' },
    ],
    aiSuggestions: [
      { label: '导出 SQL 查询', prompt: '请给出上述漏斗统计对应的 SQL' },
      { label: '生成发券审批单', prompt: '帮我起草晚间满减券推送审批单' },
    ],
    threads: [
      { id: 't1', title: '近 7 天转化归因与投放建议', preview: '晚间 20:00–22:00 拼团入口...', time: '刚刚', unread: 1, pinned: true },
      { id: 't2', title: 'v2.4 组件库升级清单', preview: '已完成 18 组区块与 14 套页面...', time: '昨天', unread: 0, pinned: false },
    ],

    // 2. Agent Workspace
    agentSteps: [
      { id: 'a1', label: '拉取近 7 天漏斗与人群明细', status: 'done', detail: '命中 14,820 条记录' },
      { id: 'a2', label: '圈选华东高意向活跃会员', status: 'done', detail: '共 12,480 人' },
      { id: 'a3', label: '等待负责人审批线上发券', status: 'running', detail: '待人工确认' },
    ],
    confirmStatus: 'pending',
    confirmFields: [
      { label: '目标环境', value: '生产环境，华东集群' },
      { label: '预计成本', value: '最高核销预算 ¥42,000' },
    ],
    taskStatus: 'running',
    taskProgress: 74,
    taskLogs: [
      '[14:22:01] 初始化特征计算任务',
      '[14:22:06] 完成 12,480 名会员标签写入',
      '[14:22:10] 校验风控黑名单过滤 (74%)...',
    ],
    citations: [
      { index: 1, title: '2026 Q4 会员复购归因基准', source: '数据中台', url: 'https://data.internal/q4', snippet: '晚间拼团转化率为日间均值的 1.8 倍。' },
      { index: 2, title: '定向发券风控规则 v3', source: '安全合规库', url: 'https://wiki.internal/risk', snippet: '单次触达超 1 万人需经过人工二次确认。' },
    ],
    dossierMetrics: [
      { label: '工具调用', value: '3 次' },
      { label: '预计转化', value: '+3.4%' },
      { label: '风控评级', value: '低风险' },
    ],
    dossierItems: [
      { label: '编排编号', value: 'AGT-20261208-09' },
      { label: '审批人', value: '增长中台负责人' },
    ],

    // 3. Analytics Dashboard
    dashRange: '7d',
    dashRangeTabs: [
      { key: '7d', label: '近 7 天' },
      { key: '30d', label: '近 30 天' },
    ],
    dashGmv: 128640,
    dashSpark: [24, 38, 32, 54, 48, 72, 65, 91, 78, 84, 62, 96],
    funnelItems: [
      { label: '曝光访问', value: 12800, rate: '100%' },
      { label: '商品浏览', value: 7420, rate: '58.0%' },
      { label: '加入购物车', value: 3180, rate: '24.8%' },
      { label: '完成支付', value: 1280, rate: '10.0%' },
    ],
    heatmapCells: [
      0, 1, 2, 0, 3, 4, 2, 1, 0, 2, 3, 4, 1, 2,
      1, 2, 3, 2, 1, 0, 1, 3, 4, 3, 2, 1, 0, 3,
      2, 0, 1, 4, 3, 2, 2, 1, 2, 4, 4, 3, 2, 1,
      0, 1, 2, 3, 4, 3, 1, 0, 2, 3, 2, 4, 3, 2,
    ],
    dashMeta: [
      { label: '数据延迟', value: '< 5 秒' },
      { label: '统计口径', value: '剔除测试单' },
    ],

    // 4. Multi-step Wizard
    wizardStep: 0,
    wizardSteps: [
      { title: '基础资料', desc: '团队与行业' },
      { title: '方案配置', desc: '版本与引擎' },
      { title: '提交完成', desc: '等待初始化' },
    ],
    wizName: '',
    wizIndustry: 'retail',
    wizIndustries: [
      { label: '新零售与电商', value: 'retail' },
      { label: '企业服务 SaaS', value: 'saas' },
      { label: '本地生活服务', value: 'local' },
    ],
    wizDesc: '',
    wizPlan: 'pro',
    wizPlans: [
      { value: 'starter', title: '标准版', desc: '含基础组件与页面模板', badge: '免费' },
      { value: 'pro', title: '旗舰版', desc: '含 AI 套件与数据可视化', badge: '推荐' },
    ],
    wizScale: 60,
    wizSkyline: true,

    // 5. Community Article
    articleTime: Date.now() - 42 * 60 * 1000,
    avatarList: [{ text: '林' }, { text: '陈' }, { text: '周' }, { text: '吴' }, { text: '赵' }],
    articleMd: '### 为什么全面迁移到现代组件库？\n- 彻底消除旧组件零散样式与硬编码色值\n- **18 组区块 + 14 套整页** 全部共享同一套语义令牌\n- 天然支持暗色模式与 Skyline 渲染引擎',
    articleCode: "import { themeBehavior } from '../../behaviors/theme'\nPage({ behaviors: [themeBehavior] })",
    reactEmojis: ['🔥', '👏', '🎉', '💡'],
    commentLikes: 56,
    commentLiked: false,
    commentReplies: [
      { author: '周架构', content: '直接拿来当新项目脚手架省了至少两周搭建时间！', time: '6 分钟前' },
    ],
    articleToolbar: [
      { key: 'like', label: '赞 56', icon: '♡' },
      { key: 'comment', label: '评论 18', icon: '✎' },
      { key: 'collect', label: '收藏', icon: '☆' },
      { key: 'share', label: '分享', icon: '↗' },
    ],

    // 6. Checkout Wallet
    payQty: 2,
    payMethod: 'card',
    payMethods: [
      { value: 'card', title: '联名黑金卡', desc: '立减 ¥30 5 倍积分', badge: '推荐' },
      { value: 'wxpay', title: '微信支付', desc: '支持零钱与绑卡付款' },
    ],
    paySummary: [
      { label: '旗舰席位 × 2', value: '¥598.00' },
      { label: '黑金卡立减', value: '-¥30.00' },
    ],
    payTotal: '568.00',
    payOtp: '',
    payDone: false,
    payConfetti: false,

    // 7. Product Launch
    launchTypings: ['176 个零依赖原生组件', '18 组现代业务区块 + 14 套完整整页', '开箱即用的亮暗双模式与 CI 门禁'],
    launchMarquee: ['AI 智能体 16 件套', '数据可视化 20 件套', '现代表单 18 件套', '轻量装饰 12 件套'],
    launchFaqVal: 'f1',
    launchFaq: [
      { key: 'f1', title: '如何快速复用这些现代整页？', badge: '热门', content: '直接参考 pages/demo/scene-preview 或 templates/ 结构复制，按页面所需在 json 注册组件即可。' },
      { key: 'f2', title: '是否会影响小程序主包体积？', content: '全站已开启 lazyCodeLoading 按需注入，未引用的组件不会注入当前页面运行时。' },
    ],
    launchConfetti: false,

    // 8. Help Center
    helpBreadcrumb: [
      { key: 'home', label: '支持中心' },
      { key: 'docs', label: '知识库与工单' },
    ],
    helpDropdown: [
      {
        key: 'cat',
        title: '全部分类',
        value: 'all',
        options: [
          { label: '全部分类', value: 'all' },
          { label: '组件接入', value: 'comp' },
          { label: '主题与暗色', value: 'theme' },
        ],
      },
      {
        key: 'ver',
        title: '版本 v2.4',
        value: '2.4',
        options: [
          { label: '版本 v2.4', value: '2.4' },
          { label: '版本 v2.0', value: '2.0' },
        ],
      },
    ],
    helpTab: 'kb',
    helpTabs: [
      { key: 'kb', label: '知识库文档' },
      { key: 'tickets', label: '我的工单', badge: '2' },
    ],
    helpTree: [
      {
        key: 'start',
        label: '快速开始',
        badge: '2',
        children: [
          { key: 'env', label: '环境配置与三环境域名' },
          { key: 'token', label: '主题色与暗色模式定制' },
        ],
      },
      {
        key: 'arch',
        label: '组件与门禁规范',
        badge: '2',
        children: [
          { key: 'skyline', label: 'Skyline 兼容避坑指南' },
          { key: 'ci', label: '五重自动化检查说明' },
        ],
      },
    ],
    helpFaqVal: 'h1',
    helpFaq: [
      { key: 'h1', title: '为什么推荐用三层语义 Token？', content: '组件不硬编码颜色，换肤与暗色模式只需切换根容器类名，维护成本趋近于零。' },
      { key: 'h2', title: '如何排查按需注入下的组件未注册？', content: '确保在对应页面的 index.json 中声明 usingComponents，并检查路径前缀是否为 /components/。' },
    ],
    helpSwipeActions: [
      { key: 'done', label: '完结', tone: 'primary' },
      { key: 'del', label: '删除', tone: 'danger' },
    ],
    helpPage: 1,
    helpDrawer: false,
    helpNewTitle: '',
  },

  onLoad(options) {
    const id = (options && options.id) || 'ai-copilot-page'
    this.setData({
      sceneId: id,
      pageTitle: TITLE_MAP[id] || '现代场景页预览',
    })
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['theme', 'themePrimary', 'themeInk', 'themeClass'],
      actions: [],
    })
    this.storeBindings.updateStoreBindings()
  },

  onUnload() {
    if (this.storeBindings) this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onNavReady(e) {
    if (e.detail && e.detail.headHeight) {
      this.setData({ navHeight: Math.max(0, e.detail.headHeight - 2) })
    }
  },

  showSceneToast() {
    this.setData({ toastVisible: true, toastMsg: '操作已成功响应' })
  },
  closeSceneToast() {
    this.setData({ toastVisible: false })
  },

  // 1. AI Copilot
  openThreadDrawer() { this.setData({ threadDrawer: true }) },
  closeThreadDrawer() { this.setData({ threadDrawer: false }) },
  onThreadSelect(e) {
    this.setData({ activeThreadId: e.detail.id, threadDrawer: false })
    wx.showToast({ title: '已切换会话', icon: 'none' })
  },
  onThreadArchive(e) {
    this.setData({
      threads: this.data.threads.filter((t) => t.id !== e.detail.id),
      toastVisible: true,
      toastMsg: '会话已归档',
    })
  },
  onThreadDelete(e) {
    this.setData({ threads: this.data.threads.filter((t) => t.id !== e.detail.id) })
  },
  onAiInput(e) { this.setData({ aiInput: (e.detail && e.detail.value) || '' }) },
  onAiSuggestion(e) {
    const text = (e.detail && (e.detail.prompt || (e.detail.item && e.detail.item.prompt))) || '生成分析'
    this._sendAi(text)
  },
  onAiSend(e) {
    const val = ((e.detail && e.detail.value) || this.data.aiInput || '').trim()
    if (!val) return
    this.setData({ aiInput: '' })
    this._sendAi(val)
  },
  _sendAi(text) {
    const id = String(Date.now())
    const next = this.data.aiMessages.concat([
      { id: `u_${id}`, role: 'user', name: '林产品', time: '刚刚', content: text, status: 'done' },
      { id: `a_${id}`, role: 'assistant', name: 'Copilot', time: '刚刚', content: `已针对「${text}」完成分析，并同步更新下方工具调用摘要。`, status: 'done' },
    ])
    this.setData({ aiMessages: next, aiScrollTrigger: this.data.aiScrollTrigger + 1 })
  },
  onAiFeedback(e) { this.setData({ aiLiked: e.detail.value || '' }) },

  // 2. Agent Workspace
  onConfirmApprove() {
    this.setData({ confirmStatus: 'confirmed' })
    wx.showToast({ title: '审批通过，开始执行', icon: 'success' })
  },
  onConfirmReject() {
    this.setData({ confirmStatus: 'cancelled' })
    wx.showToast({ title: '已拒绝该动作', icon: 'none' })
  },
  onTaskCancel() { this.setData({ taskStatus: 'cancelled' }) },
  onArtifactTap() { wx.showToast({ title: '打开工件内容', icon: 'none' }) },

  // 3. Analytics Dashboard
  onDashRangeChange(e) {
    const key = e.detail.key
    this.setData({
      dashRange: key,
      dashGmv: key === '7d' ? 128640 : 542980,
      dashSpark: key === '7d'
        ? [24, 38, 32, 54, 48, 72, 65, 91, 78, 84, 62, 96]
        : [30, 42, 46, 51, 60, 58, 74, 82, 79, 88, 92, 98],
    })
  },

  // 4. Multi-step Wizard
  onWizNameInput(e) { this.setData({ wizName: e.detail.value || '' }) },
  onWizIndustryChange(e) { this.setData({ wizIndustry: e.detail.value }) },
  onWizDescInput(e) { this.setData({ wizDesc: e.detail.value || '' }) },
  onWizPlanChange(e) { this.setData({ wizPlan: e.detail.value }) },
  onWizScaleChange(e) { this.setData({ wizScale: e.detail.value }) },
  onWizSkylineChange(e) { this.setData({ wizSkyline: e.detail.checked }) },
  onWizNext() { this.setData({ wizardStep: Math.min(2, this.data.wizardStep + 1) }) },
  onWizPrev() { this.setData({ wizardStep: Math.max(0, this.data.wizardStep - 1) }) },
  onWizReset() { this.setData({ wizardStep: 0 }) },

  // 5. Community Article
  onCommentLike() {
    const liked = !this.data.commentLiked
    this.setData({ commentLiked: liked, commentLikes: this.data.commentLikes + (liked ? 1 : -1) })
  },
  onToolbarTap(e) { wx.showToast({ title: `已点击：${e.detail.item.label}`, icon: 'none' }) },

  // 6. Checkout Wallet
  onPayQtyChange(e) {
    const qty = Number(e.detail.value) || 1
    this._recalcPay(qty, this.data.payMethod)
  },
  onPayMethodChange(e) {
    this._recalcPay(this.data.payQty, e.detail.value)
  },
  _recalcPay(qty, method) {
    const subtotal = qty * 299
    const discount = method === 'card' ? 30 : 0
    const total = Math.max(0, subtotal - discount)
    this.setData({
      payQty: qty,
      payMethod: method,
      payTotal: total.toFixed(2),
      paySummary: [
        { label: `旗舰席位 × ${qty}`, value: `¥${subtotal.toFixed(2)}` },
        { label: method === 'card' ? '黑金卡立减' : '渠道优惠', value: discount ? `-¥${discount.toFixed(2)}` : '¥0.00' },
      ],
    })
  },
  onPayOtpChange(e) { this.setData({ payOtp: e.detail.value }) },
  onPaySubmit() {
    this.setData({ payDone: true, payConfetti: true })
  },
  onPayReset() { this.setData({ payDone: false, payConfetti: false, payOtp: '' }) },

  // 7. Product Launch
  onLaunchReserve() {
    this.setData({ launchConfetti: false }, () => {
      this.setData({ launchConfetti: true, toastVisible: true, toastMsg: '已为您锁定新品优先体验席位' })
    })
  },
  onLaunchFaqChange(e) { this.setData({ launchFaqVal: e.detail.value }) },

  // 8. Help Center
  onHelpFilter(e) { wx.showToast({ title: `已筛选：${e.detail.value}`, icon: 'none' }) },
  onHelpTabChange(e) { this.setData({ helpTab: e.detail.key }) },
  onHelpFaqChange(e) { this.setData({ helpFaqVal: e.detail.value }) },
  onHelpSwipe(e) { wx.showToast({ title: `已执行：${e.detail.action.label}`, icon: 'none' }) },
  onHelpPageChange(e) { this.setData({ helpPage: e.detail.current }) },
  openHelpDrawer() { this.setData({ helpDrawer: true }) },
  closeHelpDrawer() { this.setData({ helpDrawer: false }) },
  onHelpTitleInput(e) { this.setData({ helpNewTitle: e.detail.value || '' }) },
  onHelpSubmit() {
    this.setData({ helpDrawer: false, helpNewTitle: '', toastVisible: true, toastMsg: '工单已提交，编号 #TK-2050' })
  },
})
