// pages/demo/ai/index.js — 类目：AI 智能体（16 个组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

const STREAM_SAMPLE = '已完成近 7 日订单漏斗分析：支付转化率环比提升 3.4%，主要增量来自晚间 20:00–22:00 的拼团入口。建议将优惠券推送提前至 19:45 以进一步放大峰值。'

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,

    // 1-4 & 9. 互动对话区
    messages: [
      { id: 'm0', role: 'system', content: '已连接智能分析助手，上下文 128K' },
      {
        id: 'm1',
        role: 'user',
        name: '产品经理',
        time: '14:20',
        content: '帮我汇总本周核心指标变化，并指出异常波动项。',
        status: 'done',
      },
      {
        id: 'm2',
        role: 'assistant',
        name: 'AI 助手',
        time: '14:20',
        content: '本周日活稳定在 42.8K（+6.2%），支付成功率 98.7%。周三晚间曾出现一次 4 分钟接口超时，现已恢复。',
        status: 'done',
      },
    ],
    promptValue: '',
    promptSending: false,
    scrollTrigger: 0,
    suggestionsWrap: [
      { label: '生成本周复盘摘要', prompt: '请生成本周产品复盘摘要' },
      { label: '排查支付转化下滑', prompt: '分析昨天支付转化下滑的原因' },
      { label: '起草发版公告', prompt: '帮我写一份 v2.4 发版更新公告' },
    ],
    suggestionsList: [
      { label: '深度诊断慢查询', desc: '定位耗时 > 500ms 的热点接口并给出索引建议', prompt: '诊断慢查询' },
      { label: '生成接口测试用例', desc: '覆盖鉴权、边界参数与并发幂等场景', prompt: '生成测试用例' },
    ],

    // 5 & 8 & 10. 思考块 + 流式文本 + 消息操作条
    thinkingContent: '1. 先拉取近 7 天核心转化漏斗数据并按小时切片。\n2. 对比上周同期基线，剔除大促单日噪音。\n3. 识别出 20:00–22:00 拼团转化抬升是核心贡献因子。',
    streamText: STREAM_SAMPLE,
    streamRunning: false,
    actionLiked: '',

    // 7. Agent 执行计划
    planSteps: [
      { id: 's1', label: '检索近 7 日订单与流量日志', status: 'done', detail: '命中 14,820 条有效记录' },
      { id: 's2', label: '交叉验证异常波动时段', status: 'done', detail: '定位周三 21:14 网关超时' },
      { id: 's3', label: '生成可视化趋势与优化建议', status: 'running', detail: '正在渲染结构化摘要...' },
      { id: 's4', label: '等待人工确认后推送周报', status: 'pending', detail: '' },
    ],

    // 11. 引用来源
    citations: [
      {
        index: 1,
        title: '小程序 Skyline 渲染引擎性能优化白皮书',
        source: '微信开放文档',
        url: 'https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/skyline/introduction.html',
        snippet: 'Skyline 通过独立 UI 线程与 Worklet 动画机制，显著降低列表滚动与手势交互掉帧率。',
      },
      {
        index: 2,
        title: '2026 Q1 电商小程序留存基准报告',
        source: '内部数据中心',
        url: 'https://data.internal/reports/2026-q1-retention',
        snippet: '晚间 20:00–22:00 场景触达转化率较日间平均高出 1.8 倍。',
      },
      {
        index: 3,
        title: '订单网关熔断演练复盘记录',
        source: 'SRE 知识库',
        url: 'https://wiki.internal/sre/gateway-drill',
        snippet: '超时阈值由 5s 调整为 3s 后，尾部 P99 延迟下降 41%。',
      },
    ],

    // 13. 人工确认卡
    confirmStatus: 'pending',
    confirmFields: [
      { label: '目标环境', value: '生产环境，华东集群' },
      { label: '执行动作', value: '推送定向优惠券（10 元无门槛）' },
      { label: '预计触达', value: '12,480 名近 7 日活跃用户' },
    ],

    // 14. 会话历史列表
    activeThreadId: 't1',
    threads: [
      { id: 't1', title: '本周核心指标与异常波动复盘', preview: '已完成近 7 日订单漏斗分析...', time: '刚刚', unread: 2, pinned: true },
      { id: 't2', title: 'Skyline 组件迁移检查清单', preview: '已扫描 62 个组件，0 处违规', time: '昨天', unread: 0, pinned: false },
      { id: 't3', title: 'v2.4 发版公告草稿', preview: '新增 AI 智能体 16 个原生组件', time: '周一', unread: 0, pinned: false },
    ],

    // 15. 后台任务执行卡
    taskStatus: 'running',
    taskProgress: 64,
    taskLogs: [
      '[14:21:02] 初始化向量检索索引...',
      '[14:21:05] 同步知识库文档 128 / 200',
      '[14:21:09] 生成语义分片并校验去重',
    ],

    // 16. 案卷摘要卡
    dossierMetrics: [
      { label: '日活用户', value: '42.8K' },
      { label: '支付转化', value: '+3.4%' },
      { label: '接口 P99', value: '118ms' },
    ],
    dossierItems: [
      { label: '责任团队', value: '增长与交易中台' },
      { label: '风险等级', value: '低风险，指标健康' },
      { label: '更新时间', value: '2026-12-08 14:22' },
    ],
  },

  onUnload() {
    this.clearAllTimers()
  },

  clearAllTimers() {
    if (this._replyTimer) {
      clearTimeout(this._replyTimer)
      this._replyTimer = null
    }
    if (this._streamTimer) {
      clearInterval(this._streamTimer)
      this._streamTimer = null
    }
    if (this._taskTimer) {
      clearInterval(this._taskTimer)
      this._taskTimer = null
    }
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onPromptInput(e) {
    this.setData({ promptValue: e.detail.value })
  },

  onPromptSend(e) {
    const text = (e.detail && e.detail.value) || ''
    if (!text) return
    const nextMsgs = [
      ...this.data.messages,
      {
        id: `u_${Date.now()}`,
        role: 'user',
        name: '产品经理',
        time: '刚刚',
        content: text,
        status: 'done',
      },
    ]
    this.setData({
      messages: nextMsgs,
      promptValue: '',
      promptSending: true,
      scrollTrigger: this.data.scrollTrigger + 1,
    })

    if (this._replyTimer) clearTimeout(this._replyTimer)
    this._replyTimer = setTimeout(() => {
      this._replyTimer = null
      const replyMsgs = [
        ...this.data.messages,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          name: 'AI 助手',
          time: '刚刚',
          content: `收到「${text}」。已结合当前上下文完成分析，关键结论已同步至下方案卷卡片。`,
          status: 'done',
        },
      ]
      this.setData({
        messages: replyMsgs,
        promptSending: false,
        scrollTrigger: this.data.scrollTrigger + 1,
      })
    }, 900)
  },

  onPromptStop() {
    if (this._replyTimer) {
      clearTimeout(this._replyTimer)
      this._replyTimer = null
    }
    this.setData({ promptSending: false })
    wx.showToast({ title: '已停止生成', icon: 'none' })
  },

  onSuggestionSelect(e) {
    const prompt = (e.detail && e.detail.prompt) || ''
    if (!prompt) return
    this.setData({ promptValue: prompt })
    wx.showToast({ title: '已填入输入框', icon: 'none' })
  },

  onReplayStream() {
    if (this._streamTimer) {
      clearInterval(this._streamTimer)
      this._streamTimer = null
    }
    let idx = 0
    this.setData({ streamText: '', streamRunning: true })
    this._streamTimer = setInterval(() => {
      idx += 4
      if (idx >= STREAM_SAMPLE.length) {
        clearInterval(this._streamTimer)
        this._streamTimer = null
        this.setData({ streamText: STREAM_SAMPLE, streamRunning: false })
      } else {
        this.setData({ streamText: STREAM_SAMPLE.slice(0, idx) })
      }
    }, 45)
  },

  onActionFeedback(e) {
    const val = (e.detail && e.detail.value) || ''
    this.setData({ actionLiked: val })
  },

  onActionRegenerate() {
    this.onReplayStream()
    wx.showToast({ title: '正在重新生成', icon: 'none' })
  },

  onArtifactOpen(e) {
    const title = (e.detail && e.detail.title) || '工件'
    wx.showToast({ title: `打开：${title}`, icon: 'none' })
  },

  onConfirmApprove() {
    this.setData({ confirmStatus: 'approved' })
    wx.showToast({ title: '已批准执行', icon: 'none' })
  },

  onConfirmReject() {
    this.setData({ confirmStatus: 'rejected' })
    wx.showToast({ title: '已拒绝操作', icon: 'none' })
  },

  onConfirmReset() {
    this.setData({ confirmStatus: 'pending' })
  },

  onThreadSelect(e) {
    const id = e.detail && e.detail.id
    if (!id) return
    const next = this.data.threads.map((t) => (t.id === id ? { ...t, unread: 0 } : t))
    this.setData({ activeThreadId: id, threads: next })
  },

  onThreadDelete(e) {
    const id = e.detail && e.detail.id
    const next = this.data.threads.filter((t) => t.id !== id)
    this.setData({
      threads: next,
      activeThreadId: next[0] ? next[0].id : '',
    })
  },

  onTaskStart() {
    if (this._taskTimer) {
      clearInterval(this._taskTimer)
      this._taskTimer = null
    }
    this.setData({
      taskStatus: 'running',
      taskProgress: 12,
      taskLogs: ['[开始] 正在初始化后台任务队列...'],
    })
    this._taskTimer = setInterval(() => {
      const next = Math.min(100, this.data.taskProgress + 22)
      const logs = [...this.data.taskLogs, `[进度 ${next}%] 已完成阶段性校验与写入`]
      if (next >= 100) {
        clearInterval(this._taskTimer)
        this._taskTimer = null
        this.setData({ taskStatus: 'success', taskProgress: 100, taskLogs: [...logs, '[完成] 任务执行成功'] })
      } else {
        this.setData({ taskProgress: next, taskLogs: logs })
      }
    }, 600)
  },

  onTaskCancel() {
    if (this._taskTimer) {
      clearInterval(this._taskTimer)
      this._taskTimer = null
    }
    this.setData({
      taskStatus: 'error',
      taskLogs: [...this.data.taskLogs, '[中止] 任务已被用户手动取消'],
    })
  },
})
