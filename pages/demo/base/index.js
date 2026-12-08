// pages/demo/base/index.js — 类目：基础
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')
const ICONS = require('../../../components/icon/icons')

const ALL_ICON_NAMES = Object.keys(ICONS)

const ICON_CAT_RULES = [
  { key: 'all', label: '全部' },
  {
    key: 'nav',
    label: '导航箭头',
    match: /^(arrow|chevron|chevrons|compass|navigation|external-link|log-out|corner|move|undo|redo|refresh|rotate|maximize|minimize|menu|ellipsis|grip|house|layout|grid|columns|rows|layers|list|panel|sidebar)/,
  },
  {
    key: 'action',
    label: '基础交互',
    match: /^(plus|minus|x|check|search|settings|sliders|funnel|copy|download|upload|share|trash|pencil|edit|eraser|eye|heart|star|bookmark|thumbs|flag|pin|link|unlink|scan|qr|zoom|wrench|paintbrush|palette|sparkles|wand|zap|flame)/,
  },
  {
    key: 'biz',
    label: '电商营销',
    match: /^(shopping|store|package|truck|gift|ticket|tag|percent|coins|wallet|credit-card|banknote|receipt|award|crown|gem|trophy|badge|trending|bar-chart|pie-chart|activity|gauge|target)/,
  },
  {
    key: 'media',
    label: '通信媒体',
    match: /^(bell|mail|message|phone|headphones|send|user|users|contact|smile|camera|image|video|mic|volume|play|pause|music|picture|radio|wifi|globe|map|clock|calendar|sun|moon|flower)/,
  },
  {
    key: 'doc',
    label: '文件编辑',
    match: /^(file|folder|clipboard|book|code|terminal|heading|bold|italic|underline|strikethrough|quote|highlighter|align|type|sigma|hash|at-sign|paperclip|printer|save|git|database|server|cpu|hard-drive)/,
  },
  {
    key: 'status',
    label: '状态安全',
    match: /^(circle|triangle|alert|info|help|shield|lock|key|ban|loader|police|lightbulb|power|battery|bluetooth)/,
  },
]

function filterIcons(catKey) {
  if (!catKey || catKey === 'all') return ALL_ICON_NAMES
  const rule = ICON_CAT_RULES.find((r) => r.key === catKey)
  if (!rule || !rule.match) return ALL_ICON_NAMES
  return ALL_ICON_NAMES.filter((name) => rule.match.test(name))
}

const ICON_TABS = ICON_CAT_RULES.map((r) => ({
  key: r.key,
  label: `${r.label} (${filterIcons(r.key).length})`,
}))

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    iconTabs: ICON_TABS,
    activeIconCat: 'all',
    iconNames: ALL_ICON_NAMES,
    lsvStatus: 'error', // 默认演示 error 态（可点重试）
    contentBoxLoading: false,
    settingItems: [
      { key: 'notify', label: '消息通知', value: '已开启', icon: 'bell', badge: '2' },
      { key: 'privacy', label: '隐私与权限', desc: '管理位置与相册授权', icon: 'shield-o' },
      { key: 'logout', label: '退出当前账号', icon: 'close', danger: true, isLink: false },
    ],
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onLsvRetry() {
    this.setData({ lsvStatus: 'loading' })
    setTimeout(() => this.setData({ lsvStatus: 'nomore' }), 800) // 重试 → 加载中 → 加载完
  },
  onContentBoxMore() {
    wx.showToast({ title: '查看全部', icon: 'none' })
  },
  onEmptyAction() {
    wx.showToast({ title: 'action 触发', icon: 'none' })
  },
  onSettingTap(e) {
    const item = (e.detail && e.detail.item) || {}
    wx.showToast({ title: `点击：${item.label || ''}`, icon: 'none' })
  },
  onIconCatTap(e) {
    const key = e.currentTarget.dataset.key || 'all'
    this.setData({
      activeIconCat: key,
      iconNames: filterIcons(key),
    })
  },
  onCopyIcon(e) {
    const name = e.currentTarget.dataset.name
    if (!name) return
    wx.setClipboardData({
      data: name,
      success() {
        wx.showToast({ title: `已复制 ${name}`, icon: 'none' })
      },
    })
  },
})
