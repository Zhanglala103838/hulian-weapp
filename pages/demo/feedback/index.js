// pages/demo/feedback/index.js — 类目：反馈与浮层（14 个组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    overlayShow: false,
    navCompact: false,

    // toast-bar
    toastVisible: false,
    toastMessage: '',
    toastTone: 'neutral',
    toastPosition: 'center',

    // notification-banner
    notifyVisible: false,
    notifyTitle: '订单已发货',
    notifyMessage: '顺丰速运已揽收，预计明天上午送达',
    notifyTime: '刚刚',
    notifyTone: 'success',

    // alert-dialog
    dialogVisible: false,
    dialogDanger: false,
    dialogTitle: '确认提交订单？',
    dialogContent: '提交后将锁定当前库存，可在 15 分钟内完成支付。',
    dialogConfirmText: '立即提交',

    // drawer
    drawerVisible: false,
    drawerPlacement: 'bottom',
    drawerTitle: '底部抽屉',

    // popover
    popoverItems: [
      { key: 'edit', label: '编辑条目', icon: '✎' },
      { key: 'share', label: '分享给好友', icon: '↗' },
      { key: 'delete', label: '删除记录', icon: '×', danger: true },
    ],

    // result
    resultStatus: 'success',
    resultTitle: '支付成功',
    resultSubtitle: '订单号 202612080019，已发送电子凭证到您的微信',

    // spinner overlay
    overlayLoading: false,

    // progress
    progressPercent: 64,

    // tour
    tourVisible: false,
    tourCurrent: 0,
    tourSteps: [
      {
        badge: 'STEP 1，欢迎',
        title: '更轻盈的反馈体系',
        description: '14 个原生反馈与浮层组件全部零三方依赖，统一消费 tokens.wxss 语义令牌。',
      },
      {
        badge: 'STEP 2，浮层交互',
        title: '两阶段流畅动效',
        description: '对话框、抽屉与漫游引导均内置遮罩锁定与缓动动画，杜绝底层滚动穿透。',
      },
      {
        badge: 'STEP 3，开箱即用',
        title: '一键复制进业务页',
        description: '所有组件按目录自治，支持 Skyline 与 WebView 双引擎平稳运行。',
      },
    ],

    // floating-reactions
    reactionEmojis: ['❤️', '✨', '🔥', '👏', '🎉'],
  },

  onUnload() {
    if (this._loadingTimer) {
      clearTimeout(this._loadingTimer)
      this._loadingTimer = null
    }
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onBannerAction() {
    this.showToast('已打开版本更新说明', 'info', 'top')
  },

  showToast(message, tone, position) {
    const mapTone = tone === 'info' ? 'neutral' : tone
    this.setData({
      toastVisible: true,
      toastMessage: message,
      toastTone: mapTone || 'neutral',
      toastPosition: position || 'center',
    })
  },

  onShowToast(e) {
    const { tone, pos, msg } = e.currentTarget.dataset
    this.showToast(msg, tone, pos)
  },

  onCloseToast() {
    this.setData({ toastVisible: false })
  },

  onShowNotify(e) {
    const tone = e.currentTarget.dataset.tone || 'info'
    const presets = {
      info: { title: '系统同步完成', message: '已自动拉取最新配置，无需重启小程序', tone: 'info' },
      success: { title: '订单已发货', message: '顺丰速运已揽收，预计明天上午送达', tone: 'success' },
      warning: { title: '存储空间即将耗尽', message: '本地缓存已占 85%，建议及时清理', tone: 'warning' },
      danger: { title: '支付通道异常', message: '检测到网络波动，请稍后重试或切换支付方式', tone: 'danger' },
    }
    const item = presets[tone] || presets.info
    this.setData({
      notifyVisible: true,
      notifyTitle: item.title,
      notifyMessage: item.message,
      notifyTime: '刚刚',
      notifyTone: item.tone,
    })
  },

  onCloseNotify() {
    this.setData({ notifyVisible: false })
  },

  onOpenDialog(e) {
    const danger = e.currentTarget.dataset.danger === '1'
    this.setData({
      dialogVisible: true,
      dialogDanger: danger,
      dialogTitle: danger ? '确认删除该项目？' : '确认提交订单？',
      dialogContent: danger
        ? '删除后所有历史记录与附件将无法恢复，请谨慎操作。'
        : '提交后将锁定当前库存，可在 15 分钟内完成支付。',
      dialogConfirmText: danger ? '确认删除' : '立即提交',
    })
  },

  onDialogConfirm() {
    const msg = this.data.dialogDanger ? '已删除该项目' : '订单提交成功'
    this.setData({ dialogVisible: false })
    this.showToast(msg, this.data.dialogDanger ? 'danger' : 'success', 'center')
  },

  onDialogClose() {
    this.setData({ dialogVisible: false })
  },

  onOpenDrawer(e) {
    const placement = e.currentTarget.dataset.placement || 'bottom'
    const titles = {
      bottom: '底部抽屉',
      right: '右侧抽屉',
      left: '左侧抽屉',
      top: '顶部抽屉',
    }
    this.setData({
      drawerVisible: true,
      drawerPlacement: placement,
      drawerTitle: titles[placement] || '抽屉',
    })
  },

  onCloseDrawer() {
    this.setData({ drawerVisible: false })
  },

  onPopoverSelect(e) {
    const item = e.detail && e.detail.item
    if (item) {
      this.showToast(`点击菜单：${item.label}`, item.danger ? 'danger' : 'neutral', 'bottom')
    }
  },

  onPopconfirmConfirm() {
    this.showToast('已执行删除操作', 'danger', 'bottom')
  },

  onPopconfirmCancel() {
    this.showToast('已取消操作', 'neutral', 'bottom')
  },

  onSwitchResult(e) {
    const status = e.currentTarget.dataset.status || 'success'
    const map = {
      success: { title: '支付成功', subtitle: '订单号 202612080019，已发送电子凭证到您的微信' },
      error: { title: '提交失败', subtitle: '网络连接超时，请检查网络设置后重试' },
      warning: { title: '需补充资料', subtitle: '实名认证尚未完成，部分功能暂时受限' },
      info: { title: '审核处理中', subtitle: '预计 1-2 个工作日内通过服务通知告知结果' },
    }
    const info = map[status] || map.success
    this.setData({
      resultStatus: status,
      resultTitle: info.title,
      resultSubtitle: info.subtitle,
    })
  },

  onResultPrimary() {
    this.showToast('点击主按钮', 'success', 'bottom')
  },

  onResultSecondary() {
    this.showToast('点击次按钮', 'neutral', 'bottom')
  },

  onToggleOverlayLoading() {
    if (this._loadingTimer) {
      clearTimeout(this._loadingTimer)
      this._loadingTimer = null
    }
    this.setData({ overlayLoading: true })
    this._loadingTimer = setTimeout(() => {
      this._loadingTimer = null
      this.setData({ overlayLoading: false })
    }, 1500)
  },

  onStepProgress(e) {
    const delta = Number(e.currentTarget.dataset.delta) || 0
    const next = Math.max(0, Math.min(100, this.data.progressPercent + delta))
    this.setData({ progressPercent: next })
  },

  onStartTour() {
    this.setData({ tourVisible: true, tourCurrent: 0 })
  },

  onTourFinish() {
    this.showToast('漫游引导已完成', 'success', 'top')
  },

  onTourClose() {
    this.setData({ tourVisible: false })
  },

  onExternalBurst() {
    const comp = this.selectComponent('#demo-reactions')
    if (comp) comp.burst('🎉')
  },

  onOpenOverlay() {
    this.setData({ overlayShow: true })
  },

  onCloseOverlay() {
    this.setData({ overlayShow: false })
  },
})
