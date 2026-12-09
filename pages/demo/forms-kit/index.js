// pages/demo/forms-kit/index.js — 18 个微信小程序优先表单组件活示例
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    dtpValue: '2026-12-08',

    // 1. button
    btnLoading: false,

    // 3. input-field
    username: '',
    password: '',
    amount: '128.00',
    phoneError: '请输入正确的 11 位手机号',

    // 4. textarea-field
    remark: '',

    // 5. checkbox
    agreeChecked: true,
    partialChecked: false,
    partialIndeterminate: true,

    // 6. checkbox-group
    channelOptions: [
      { label: '微信服务通知', value: 'wechat', desc: '订单与审批动态实时推送' },
      { label: '短信提醒', value: 'sms', desc: '仅关键安全事件触发' },
      { label: '邮件周报', value: 'email', desc: '每周一上午汇总发送' },
      { label: '企业微信（已停用）', value: 'wecom', disabled: true },
    ],
    channelValues: ['wechat'],

    // 7. radio-group
    deliveryOptions: [
      { label: '标准快递', value: 'std', desc: '预计 2-3 个工作日送达' },
      { label: '次日达', value: 'next', desc: '今日 18:00 前下单次日达' },
      { label: '门店自提', value: 'pickup', desc: '免运费，就近网点领取' },
    ],
    deliveryValue: 'std',

    // 8. switch-control
    notifyEnabled: true,
    syncLoading: false,
    darkPreview: false,

    // 9. toggle-button
    toggleBold: true,
    toggleItalic: false,
    togglePin: false,

    // 10. stepper-input
    qty: 2,
    priceStep: 1.5,

    // 11. slider-field
    volume: 65,
    budget: 300,

    // 12. rating
    score: 4,

    // 13. input-otp
    otpCode: '248',
    pinCode: '12',

    // 14. choicebox
    planOptions: [
      { value: 'starter', title: '基础版', desc: '适合个人与小团队日常使用', badge: '免费' },
      { value: 'pro', title: '专业版', desc: '无限项目、自动化流与优先支持', badge: '推荐' },
    ],
    planValue: 'pro',
    featureOptions: [
      { value: 'ai', title: 'AI 助手', desc: '智能补全与摘要' },
      { value: 'sso', title: '单点登录', desc: '企业级身份认证' },
    ],
    featureValues: ['ai'],

    // 15. color-swatch
    themeColors: ['#2f5ce0', '#0d9488', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#1d1d1f'],
    selectedColor: '#2f5ce0',

    // 16. select-field
    deptOptions: [
      { label: '产品研发部', value: 'rd' },
      { label: '设计体验部', value: 'ux' },
      { label: '市场增长部', value: 'growth' },
      { label: '客户成功部', value: 'cs' },
    ],
    deptValue: 'rd',
    dateValue: '2026-12-08',
    timeValue: '09:30',

    // 17. cascader
    regionOptions: [
      {
        label: '浙江省',
        value: 'zj',
        children: [
          {
            label: '杭州市',
            value: 'hz',
            children: [
              { label: '西湖区', value: 'xh' },
              { label: '滨江区', value: 'bj' },
              { label: '余杭区', value: 'yh' },
            ],
          },
          {
            label: '宁波市',
            value: 'nb',
            children: [
              { label: '海曙区', value: 'hs' },
              { label: '鄞州区', value: 'yz' },
            ],
          },
        ],
      },
      {
        label: '上海市',
        value: 'sh',
        children: [
          {
            label: '市辖区',
            value: 'shq',
            children: [
              { label: '徐汇区', value: 'xh2' },
              { label: '静安区', value: 'ja' },
              { label: '浦东新区', value: 'pd' },
            ],
          },
        ],
      },
    ],
    regionValue: ['zj', 'hz', 'xh'],
    regionText: '浙江省 / 杭州市 / 西湖区',

    // 18. voice-record
    voiceStatus: '按住下方按钮开始模拟录音，上滑可取消',

    // 20. pill-select
    pillRoleOptions: [
      { value: 'parent', label: '家长', sub: 'PARENT' },
      { value: 'player', label: '成员', sub: 'MEMBER' },
      { value: 'coach', label: '导师', sub: 'MENTOR' },
      { value: 'staff', label: '组织方', sub: 'STAFF' },
    ],
    pillRoleValue: 'parent',
  },

  onUnload() {
    if (this._btnTimer) {
      clearTimeout(this._btnTimer)
      this._btnTimer = null
    }
    if (this._swTimer) {
      clearTimeout(this._swTimer)
      this._swTimer = null
    }
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onTriggerLoadingBtn() {
    if (this.data.btnLoading) return
    this.setData({ btnLoading: true })
    if (this._btnTimer) clearTimeout(this._btnTimer)
    this._btnTimer = setTimeout(() => {
      this._btnTimer = null
      this.setData({ btnLoading: false })
      wx.showToast({ title: '提交完成', icon: 'none' })
    }, 1200)
  },

  onBtnClick(e) {
    const label = e.currentTarget.dataset.label || '按钮'
    wx.showToast({ title: `点击：${label}`, icon: 'none' })
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value })
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value })
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value })
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value })
  },

  onAgreeChange(e) {
    this.setData({ agreeChecked: e.detail.checked })
  },

  onPartialChange(e) {
    this.setData({ partialChecked: e.detail.checked, partialIndeterminate: false })
  },

  onChannelChange(e) {
    this.setData({ channelValues: e.detail.value })
  },

  onDeliveryChange(e) {
    this.setData({ deliveryValue: e.detail.value })
  },

  onNotifySwitch(e) {
    this.setData({ notifyEnabled: e.detail.checked })
  },

  onAsyncSwitch(e) {
    const next = e.detail.checked
    this.setData({ syncLoading: true })
    if (this._swTimer) clearTimeout(this._swTimer)
    this._swTimer = setTimeout(() => {
      this._swTimer = null
      this.setData({ syncLoading: false, darkPreview: next })
    }, 800)
  },

  onToggleBtn(e) {
    const field = e.currentTarget.dataset.field
    if (!field) return
    this.setData({ [field]: e.detail.pressed })
  },

  onQtyChange(e) {
    this.setData({ qty: e.detail.value })
  },

  onPriceStepChange(e) {
    this.setData({ priceStep: e.detail.value })
  },

  onVolumeChange(e) {
    this.setData({ volume: e.detail.value })
  },

  onBudgetChange(e) {
    this.setData({ budget: e.detail.value })
  },

  onRatingChange(e) {
    this.setData({ score: e.detail.value })
  },

  onOtpChange(e) {
    this.setData({ otpCode: e.detail.value })
  },

  onOtpComplete(e) {
    wx.showToast({ title: `验证码：${e.detail.value}`, icon: 'none' })
  },

  onPinChange(e) {
    this.setData({ pinCode: e.detail.value })
  },

  onPlanChange(e) {
    this.setData({ planValue: e.detail.value })
  },

  onFeatureChange(e) {
    this.setData({ featureValues: e.detail.value })
  },

  onColorChange(e) {
    this.setData({ selectedColor: e.detail.value })
  },

  onDeptChange(e) {
    this.setData({ deptValue: e.detail.value })
  },

  onDateChange(e) {
    this.setData({ dateValue: e.detail.value })
  },

  onTimeChange(e) {
    this.setData({ timeValue: e.detail.value })
  },

  onCascaderChange(e) {
    this.setData({
      regionValue: e.detail.value,
      regionText: e.detail.text,
    })
  },

  onVoiceStart() {
    this.setData({ voiceStatus: '正在录音中...' })
  },

  onVoiceStop(e) {
    this.setData({ voiceStatus: `已完成录音，时长 ${e.detail.duration}s (${e.detail.formatted})` })
  },

  onVoiceCancel() {
    this.setData({ voiceStatus: '已取消本次录音' })
  },

  onDtpConfirm(e) {
    this.setData({ dtpValue: e.detail.value })
    wx.showToast({ title: `已选：${e.detail.value}`, icon: 'none' })
  },

  onPillRoleChange(e) {
    this.setData({ pillRoleValue: e.detail.value })
  },
})
