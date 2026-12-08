// pages/demo/themes/index.js — 主题与设计 Token 工作台（对标 Hulian UI 10 大维度 + 全局亮/暗双模式）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../../store/index'
const { syncNavCompact } = require('../../../utils/pageScaffold')

function matchBreakpoint(w) {
  const width = Number(w) || 375
  if (width < 360) return 'xs'
  if (width < 600) return 'sm'
  if (width < 768) return 'md'
  if (width < 1024) return 'lg'
  return 'xl'
}

Page({
  data: {
    navCompact: false,
    theme: store.theme,
    colorMode: store.colorMode,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,
    modeTabs: [
      { key: 'light', label: '浅色' },
      { key: 'dark', label: '暗色' },
    ],
    themes: [
      { key: 'default', label: 'Apple 暖蓝' },
      { key: 'champagne', label: '高定香槟' },
      { key: 'forest', label: '极简森绿' },
      { key: 'terracotta', label: '暖陶土橙' },
    ],
    sections: [
      { key: 'overview', label: '总览' },
      { key: 'color', label: '颜色' },
      { key: 'dark', label: '暗色模式' },
      { key: 'typography', label: '排版' },
      { key: 'spacing', label: '间距' },
      { key: 'breakpoints', label: '断点' },
      { key: 'radius', label: '圆角' },
      { key: 'shadows', label: '阴影' },
      { key: 'motion', label: '动效' },
      { key: 'affordance', label: '交互反馈' },
    ],
    activeSection: 'overview',

    // 01 总览
    layers: [
      { num: '01', title: '原始层 Primitives', file: 'tokens.wxss', desc: '明暗共用中性灰阶调色盘，不随主题变化，禁止组件直接消费。' },
      { num: '02', title: '语义层 Semantic', file: 'themes.wxss', desc: '按表面/文字/状态/轨道/发丝边框命名，亮暗与换肤只换值、不换类名。' },
      { num: '03', title: '预设层 Preset', file: 'tokens.wxss', desc: '750rpx 排版、8rpx 间距、两档同心圆角、6 档投影与 3 条动效曲线。' },
    ],
    agreed: true,
    protocols: [{ name: '用户服务协议' }, { name: '隐私政策' }],
    stats: [
      { value: '56', label: '内置组件' },
      { value: '8', label: '皮肤×明暗' },
      { value: '0', label: '硬编码违例' },
    ],
    markedDates: ['2026-12-01', '2026-12-03', '2026-12-08'],

    // 02 颜色
    surfaceTokens: [
      { name: '页面底', token: '--color-bg', cls: 'sw-bg' },
      { name: '卡片表面', token: '--color-bg-card', cls: 'sw-card' },
      { name: '凹槽轨道', token: '--color-track', cls: 'sw-track' },
      { name: '弱背景', token: '--color-bg-subtle', cls: 'sw-subtle' },
      { name: '边框描边', token: '--color-border', cls: 'sw-border' },
      { name: '发丝边框', token: '--color-hairline', cls: 'sw-hairline' },
    ],
    statusTones: [
      { label: '品牌主色 Primary', tone: 'primary' },
      { label: '成功态 Success', tone: 'success' },
      { label: '警告态 Warning', tone: 'warning' },
      { label: '危险态 Danger', tone: 'danger' },
    ],
    chartTokens: [{ idx: 1 }, { idx: 2 }, { idx: 3 }, { idx: 4 }, { idx: 5 }],

    // 04 排版
    fontSizes: [
      { token: '--font-2xs', size: '20rpx' },
      { token: '--font-xs', size: '22rpx' },
      { token: '--font-sm', size: '24rpx' },
      { token: '--font-md', size: '28rpx' },
      { token: '--font-lg', size: '32rpx' },
      { token: '--font-xl', size: '36rpx' },
      { token: '--font-2xl', size: '44rpx' },
      { token: '--font-3xl', size: '56rpx' },
    ],
    fontWeights: [
      { label: '正文 Normal', weight: 400 },
      { label: '次强调 Medium', weight: 500 },
      { label: '标题 Semibold', weight: 600 },
      { label: '重强调 Bold', weight: 700 },
    ],

    // 05 间距
    spacings: [
      { token: '--space-1', rpx: '8rpx' },
      { token: '--space-2', rpx: '16rpx' },
      { token: '--space-3', rpx: '24rpx' },
      { token: '--space-4', rpx: '32rpx' },
      { token: '--space-6', rpx: '48rpx' },
      { token: '--space-8', rpx: '64rpx' },
      { token: '--space-12', rpx: '96rpx' },
    ],

    // 06 断点
    activeBreakpoint: 'sm',
    breakpoints: [
      { key: 'xs', device: '小屏手机 (SE)', range: '< 360px' },
      { key: 'sm', device: '标准全面屏手机', range: '360 – 599px' },
      { key: 'md', device: '折叠屏展开态', range: '600 – 767px' },
      { key: 'lg', device: '竖屏平板 / 宽屏', range: '768 – 1023px' },
      { key: 'xl', device: 'PC 微信桌面端', range: '≥ 1024px' },
    ],

    // 07 圆角
    radii: [
      { label: 'xs', val: '8rpx' },
      { label: 'sm', val: '12rpx' },
      { label: 'md', val: '20rpx' },
      { label: 'lg', val: '28rpx' },
      { label: 'xl', val: '32rpx' },
      { label: '2xl', val: '40rpx' },
      { label: 'full', val: '9999rpx' },
    ],

    // 08 阴影
    shadows: [
      { level: 'xs', desc: '细微浮起，输入框 / 徽标' },
      { level: 'sm', desc: '常规浮卡 / 主按钮' },
      { level: 'md', desc: '悬浮卡片 / 下拉面板' },
      { level: 'lg', desc: '弹层 / 悬浮导航栏' },
      { level: 'xl', desc: '对话框 / 半屏抽屉' },
      { level: '2xl', desc: '大模态 / 全局指令面板' },
    ],

    // 09 动效
    motionPlaying: false,
    motionFreqs: [
      { freq: '每天 100+ 次', scene: 'Tab 切换、高频输入、快捷操作', verdict: '不做位移', tone: 'danger' },
      { freq: '每天几十次', scene: '列表项点击、筛选胶囊切换', verdict: '150ms 轻反馈', tone: 'warning' },
      { freq: '偶尔触发', scene: '抽屉、弹窗、Toast 提示', verdict: '200-300ms', tone: 'primary' },
      { freq: '罕见 / 首次', scene: '首屏揭示、下单成功庆祝', verdict: '可给惊喜', tone: 'success' },
    ],
    motionCurves: [
      { key: 'out', name: '减速（默认）--ease-out', bezier: '0.16, 1, 0.3, 1' },
      { key: 'inout', name: '屏内位移 --ease-in-out', bezier: '0.65, 0, 0.35, 1' },
      { key: 'drawer', name: '大抽屉 --ease-drawer', bezier: '0.32, 0.72, 0, 1' },
    ],
    motionDurations: [
      { key: '--duration-fast', ms: '150ms', desc: '按压反馈 / 微交互' },
      { key: '--duration-base', ms: '200ms', desc: '菜单 / 浮层显隐' },
      { key: '--duration-slow', ms: '300ms', desc: '抽屉 / 弹层大转场' },
      { key: '--duration-entrance', ms: '600ms', desc: '首屏渐进揭示' },
    ],

    // 10 交互反馈（光标映射）
    affordances: [
      { web: 'pointer', icon: 'aim', label: '可点击控件', mp: 'u-pressable (0.97) + 轻震动', cls: 'u-pressable', hoverClass: 'u-pressable--active', haptic: 'light' },
      { web: 'grab', icon: 'sort', label: '可拖拽抽屉', mp: '顶部把手 + WXS 跟手阻尼', cls: 'u-pressable-card', hoverClass: 'u-pressable-card--active', haptic: 'medium' },
      { web: 'text', icon: 'edit', label: '可输入文本', mp: '聚焦光标 + 清除图标', cls: 'u-pressable', hoverClass: 'u-pressable--active', haptic: '' },
      { web: 'not-allowed', icon: 'close', label: '禁用状态', mp: '透明度 0.48 + 拦截事件', cls: 'is-disabled', hoverClass: 'none', haptic: '' },
      { web: 'wait', icon: 'clock-o', label: '异步加载中', mp: '按钮内嵌 Spinner 防连点', cls: 'u-pressable', hoverClass: 'u-pressable--active', haptic: '' },
      { web: 'help', icon: 'question-o', label: '规则说明', mp: '问号微标唤起 rule-dialog', cls: 'u-pressable', hoverClass: 'u-pressable--active', haptic: 'light' },
    ],
  },

  onLoad() {
    this.storeBindings = createStoreBindings(this, {
      store,
      fields: ['theme', 'colorMode', 'themePrimary', 'themeClass', 'screenWidth'],
      actions: ['setTheme', 'setColorMode'],
    })
    this.storeBindings.updateStoreBindings()
    this.setData({ activeBreakpoint: matchBreakpoint(store.screenWidth) })
  },

  onUnload() {
    if (this.storeBindings) this.storeBindings.destroyStoreBindings()
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onThemeChange(e) {
    this.setTheme(e.detail.key)
  },

  onModeChange(e) {
    this.setColorMode(e.detail.key)
  },

  onSectionChange(e) {
    this.setData({ activeSection: e.detail.key })
  },

  onAgreeChange(e) {
    this.setData({ agreed: e.detail.checked })
  },

  onSearchTap() {
    wx.showToast({ title: `当前：${this.data.theme} / ${this.data.colorMode}`, icon: 'none' })
  },

  toggleMotionDemo() {
    this.setData({ motionPlaying: !this.data.motionPlaying })
  },

  onAffordTap(e) {
    const { haptic, label } = e.currentTarget.dataset
    if (haptic && wx.vibrateShort) {
      wx.vibrateShort({ type: haptic, fail: () => {} })
    }
    wx.showToast({ title: `${label}反馈预览`, icon: 'none' })
  },
})
