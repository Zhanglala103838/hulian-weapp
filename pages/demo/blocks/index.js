// pages/demo/blocks/index.js — Tab 3：现代业务区块库（6 大业务域 × 18 组全新组件组装区块）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../../store/index'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  data: {
    navCompact: false,
    navHeight: 88,
    theme: store.theme,
    themePrimary: store.themePrimary,
    themeClass: store.themeClass,

    activeDomain: 'ai',
    domainChips: [
      { key: 'ai', label: 'AI 智能体' },
      { key: 'data', label: '数据看板' },
      { key: 'form', label: '现代表单' },
      { key: 'marketing', label: '营销视觉' },
      { key: 'community', label: '内容社区' },
      { key: 'interaction', label: '导航反馈' },
    ],

    viewState: 'normal',
    stateTabs: [
      { key: 'normal', label: '正常态' },
      { key: 'loading', label: '骨架加载' },
      { key: 'empty', label: '空态兜底' },
    ],

    // 域 1：AI 智能体
    aiScrollTrigger: 0,
    aiPrompt: '',
    aiLiked: '',
    aiMessages: [
      { id: 'b0', role: 'system', name: '', time: '', content: '已接入增长分析 Copilot，上下文 128K', status: 'done' },
      { id: 'b1', role: 'user', name: '运营负责人', time: '14:20', content: '帮我分析近 7 天支付转化变化并给出动作建议。', status: 'done' },
      { id: 'b2', role: 'assistant', name: 'AI 助手', time: '14:20', content: '近 7 天支付转化率环比 +3.4%，主要来自晚间 20:00–22:00 拼团入口。建议将满减券推送提前至 19:45。', status: 'done' },
    ],
    aiSuggestions: [
      { label: '生成本周复盘摘要', prompt: '请生成本周核心数据复盘摘要' },
      { label: '定位慢接口 TOP3', prompt: '列出近 24 小时 P99 最高的 3 个接口' },
    ],
    agentSteps: [
      { id: 's1', label: '拉取近 7 天交易与漏斗明细', status: 'done', detail: '命中 14,820 条记录' },
      { id: 's2', label: '交叉比对异常波动时段', status: 'done', detail: '峰值集中在 20:00–22:00' },
      { id: 's3', label: '等待人工审批发券策略', status: 'running', detail: '已生成目标人群包' },
    ],
    confirmStatus: 'pending',
    confirmFields: [
      { label: '执行环境', value: '生产环境，华东集群' },
      { label: '触达人群', value: '12,480 名近 7 日活跃会员' },
    ],
    citations: [
      { index: 1, title: '2026 小程序留存基准报告', source: '内部数据中心', url: 'https://data.internal/retention', snippet: '晚间 20:00–22:00 触达转化较日间高 1.8 倍。' },
      { index: 2, title: '支付网关压测复盘', source: 'SRE 知识库', url: 'https://wiki.internal/gateway', snippet: '超时阈值调整为 3s 后 P99 下降 41%。' },
    ],
    taskStatus: 'running',
    taskProgress: 68,
    taskLogs: [
      '[14:21:02] 扫描增量文档 124 篇',
      '[14:21:05] 切分语义块 1,480 chunks',
      '[14:21:09] 正在写入向量索引 (68%)...',
    ],
    dossierMetrics: [
      { label: '转化率', value: '+3.4%' },
      { label: 'P99 耗时', value: '142ms' },
      { label: '活跃留存', value: '86%' },
    ],
    dossierItems: [
      { label: '归档周期', value: '2026 W49' },
      { label: '负责人', value: '增长中台组' },
    ],

    // 域 2：数据看板
    gmvValue: 128640,
    sparkValues: [24, 38, 32, 54, 48, 72, 65, 91, 78, 84, 62, 96],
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
    clusterDesc: [
      { label: '集群节点', value: 'cn-east-1 (6/6 健康)' },
      { label: '运行状态', value: '正常' },
      { label: '缓存命中率', value: '99.2%' },
      { label: '最近发布', value: 'v2.4.0，刚刚' },
    ],
    metricTree: [
      {
        key: 'growth',
        label: '用户增长指标',
        badge: '3',
        children: [
          { key: 'dau', label: '日活跃用户 DAU', badge: '42.8K' },
          { key: 'ret', label: '次日留存率', badge: '61.4%' },
        ],
      },
      {
        key: 'trade',
        label: '交易履约指标',
        badge: '2',
        children: [
          { key: 'gmv', label: '成交总额 GMV', badge: '¥128K' },
          { key: 'pay', label: '支付成功率', badge: '98.7%' },
        ],
      },
    ],

    // 域 3：现代表单
    formName: '',
    formRegion: 'hz',
    regionOptions: [
      { label: '华东 杭州节点', value: 'hz' },
      { label: '华南 深圳节点', value: 'sz' },
      { label: '华北 北京节点', value: 'bj' },
    ],
    formPlan: 'pro',
    planOptions: [
      { value: 'starter', title: '基础版', desc: '小团队快速起步', badge: '免费' },
      { value: 'pro', title: '旗舰版', desc: '全量组件与自动化', badge: '推荐' },
    ],
    formAlert: true,
    otpValue: '248',
    rateScore: 4,
    budgetVal: 450,
    seatCount: 5,
    reviewText: '',

    // 域 4：营销视觉
    heroTypingTexts: ['184 个精选组件开箱即用', '浅色与深色双模式自动适配', '4 套品牌主题一键切换'],
    marqueeItems: [
      'AI 对话与任务流组件已就绪',
      '多维数据可视化看板开箱即用',
      '4 套品牌主题色一键切换',
    ],
    reactEmojis: ['🔥', '👏', '🎉', '❤️'],
    confettiActive: false,

    // 域 5：内容社区
    avatarList: [
      { text: '林' }, { text: '陈' }, { text: '周' }, { text: '吴' }, { text: '赵' }, { text: '孙' }, { text: '钱' },
    ],
    postTime: Date.now() - 26 * 60 * 1000,
    commentLikes: 42,
    commentLiked: false,
    commentReplies: [
      { author: '周架构', content: '区块全部切换为新组件后，风格统一太多了。', time: '3 分钟前' },
    ],
    toolbarItems: [
      { key: 'like', label: '赞 42', icon: '♡' },
      { key: 'comment', label: '评论 12', icon: '✎' },
      { key: 'collect', label: '收藏', icon: '☆' },
      { key: 'share', label: '转发', icon: '↗' },
    ],
    mdSample: '### 快速上手\n- 在 `app.json` 或页面 `json` 注册所需组件\n- 自动继承 **styles/tokens.wxss** 语义主题变量',
    codeSample: "import { themeBehavior } from '../../behaviors/theme'\nPage({ behaviors: [themeBehavior] })",
    kbdKeys: ['npm', 'run', 'check'],

    // 域 6：导航反馈
    breadcrumbItems: [
      { key: 'home', label: '控制台' },
      { key: 'blocks', label: '区块库' },
      { key: 'interaction', label: '交互与反馈' },
    ],
    stepCurrent: 1,
    stepItems: [
      { title: '提交配置', desc: '已完成' },
      { title: '灰度校验', desc: '进行中' },
      { title: '全量发布', desc: '待执行' },
    ],
    faqValue: 'q1',
    faqItems: [
      { key: 'q1', title: '这些区块可以直接复制到业务页吗？', badge: '高频', content: '可以，全部使用项目内置的 176 个零依赖组件与语义 Token，支持直接拷贝并替换数据源。' },
      { key: 'q2', title: '是否支持暗色模式与品牌换肤？', content: '支持，首页或主题工作台切换暗色/4 套主题色后，所有区块会即时联动响应。' },
    ],
    dropdownItems: [
      {
        key: 'status',
        title: '全部状态',
        value: 'all',
        options: [
          { label: '全部状态', value: 'all' },
          { label: '待审核', value: 'pending' },
          { label: '已通过', value: 'done' },
        ],
      },
      {
        key: 'sort',
        title: '按时间排序',
        value: 'time',
        options: [
          { label: '按时间排序', value: 'time' },
          { label: '按优先级', value: 'priority' },
        ],
      },
    ],
    swipeRightActions: [
      { key: 'archive', label: '归档', tone: 'primary' },
      { key: 'delete', label: '删除', tone: 'danger' },
    ],
    pageNum: 1,
    drawerVisible: false,
    toastVisible: false,
    toastMsg: '',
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
    store.setTabbarSelected(2)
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

  onDomainChange(e) {
    this.setData({ activeDomain: e.detail.key, viewState: 'normal' })
  },

  onStateChange(e) {
    this.setData({ viewState: e.detail.key })
  },

  resetNormal() {
    this.setData({ viewState: 'normal' })
  },

  // AI 域交互
  onAiInput(e) {
    this.setData({ aiPrompt: (e.detail && e.detail.value) || '' })
  },
  onAiSuggestion(e) {
    const prompt = (e.detail && (e.detail.prompt || (e.detail.item && e.detail.item.prompt))) || '生成摘要'
    this._appendAiExchange(prompt)
  },
  onAiSend(e) {
    const val = ((e.detail && e.detail.value) || this.data.aiPrompt || '').trim()
    if (!val) return
    this.setData({ aiPrompt: '' })
    this._appendAiExchange(val)
  },
  _appendAiExchange(text) {
    const now = '刚刚'
    const id = String(Date.now())
    const next = this.data.aiMessages.concat([
      { id: `u_${id}`, role: 'user', name: '运营负责人', time: now, content: text, status: 'done' },
      { id: `a_${id}`, role: 'assistant', name: 'AI 助手', time: now, content: `已收到「${text}」，正在基于近 7 日实时指标为您整理结构化结论。`, status: 'done' },
    ])
    this.setData({ aiMessages: next, aiScrollTrigger: this.data.aiScrollTrigger + 1 })
  },
  onAiFeedback(e) {
    this.setData({ aiLiked: e.detail.value || '' })
  },
  onConfirmApprove() {
    this.setData({ confirmStatus: 'confirmed' })
    wx.showToast({ title: '已批准执行', icon: 'success' })
  },
  onConfirmReject() {
    this.setData({ confirmStatus: 'cancelled' })
    wx.showToast({ title: '已拒绝操作', icon: 'none' })
  },
  onArtifactOpen() {
    wx.showToast({ title: '打开工件预览', icon: 'none' })
  },
  onTaskCancel() {
    this.setData({ taskStatus: 'cancelled' })
  },

  // 表单域交互
  onFormNameInput(e) {
    this.setData({ formName: e.detail.value || '' })
  },
  onRegionChange(e) {
    this.setData({ formRegion: e.detail.value })
  },
  onPlanChange(e) {
    this.setData({ formPlan: e.detail.value })
  },
  onFormAlertChange(e) {
    this.setData({ formAlert: e.detail.checked })
  },
  onFormSubmit() {
    wx.showToast({ title: this.data.formName ? '空间已创建' : '请先输入空间名称', icon: this.data.formName ? 'success' : 'none' })
  },
  onOtpChange(e) {
    this.setData({ otpValue: e.detail.value })
  },
  onOtpComplete() {
    wx.showToast({ title: '验证码输入完成', icon: 'success' })
  },
  onResendOtp() {
    wx.showToast({ title: '已重新发送验证码', icon: 'none' })
  },
  onVerifyOtp() {
    wx.showToast({ title: this.data.otpValue.length === 6 ? '校验通过' : '请输入完整 6 位验证码', icon: 'none' })
  },
  onRateChange(e) {
    this.setData({ rateScore: e.detail.value })
  },
  onBudgetChange(e) {
    this.setData({ budgetVal: e.detail.value })
  },
  onSeatChange(e) {
    this.setData({ seatCount: e.detail.value })
  },
  onReviewInput(e) {
    this.setData({ reviewText: e.detail.value || '' })
  },
  onVoiceFinish() {
    wx.showToast({ title: '已录制语音补充', icon: 'success' })
  },

  // 营销域交互
  onTriggerConfetti() {
    this.setData({ confettiActive: false }, () => {
      this.setData({ confettiActive: true })
    })
  },
  onBannerAction() {
    wx.showToast({ title: '查看会员日活动详情', icon: 'none' })
  },

  // 社区域交互
  onCommentLike() {
    const liked = !this.data.commentLiked
    this.setData({ commentLiked: liked, commentLikes: this.data.commentLikes + (liked ? 1 : -1) })
  },
  onToolbarSelect(e) {
    wx.showToast({ title: `点击：${e.detail.item.label}`, icon: 'none' })
  },

  // 导航反馈域交互
  onNextStep() {
    this.setData({ stepCurrent: (this.data.stepCurrent + 1) % 3 })
  },
  onFaqChange(e) {
    this.setData({ faqValue: e.detail.value })
  },
  onDropdownChange(e) {
    wx.showToast({ title: `已筛选：${e.detail.value}`, icon: 'none' })
  },
  onSwipeAction(e) {
    wx.showToast({ title: `已触发：${e.detail.action.label}`, icon: 'none' })
  },
  onPageChange(e) {
    this.setData({ pageNum: e.detail.current })
  },
  openDrawer() {
    this.setData({ drawerVisible: true })
  },
  closeDrawer() {
    this.setData({ drawerVisible: false })
  },
  showToastBar() {
    this.setData({ toastVisible: true, toastMsg: '节点同步已完成，当前状态健康' })
  },
  closeToastBar() {
    this.setData({ toastVisible: false })
  },
  onPopConfirm() {
    wx.showToast({ title: '缓存已清空', icon: 'success' })
  },
})
