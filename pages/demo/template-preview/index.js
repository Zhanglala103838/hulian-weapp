// pages/demo/template-preview/index.js — 6 套经典整页模板（已全面升级至现代组件库）
import { createStoreBindings } from 'mobx-miniprogram-bindings'
import { store } from '../../../store/index'
const { syncNavCompact } = require('../../../utils/pageScaffold')

const TITLE_MAP = {
  'home-portal-page': '首页门户模板',
  'tab-list-page': 'Tab 列表模板',
  'user-center-page': '个人中心模板',
  'account-profile-page': '资料编辑模板',
  'feedback-form-page': '意见反馈模板',
  'auth-login-page': '登录授权模板',
}

const CATALOG_ITEMS = [
  { id: 1, cat: 'serum', tag: '口碑 TOP1', title: '微光修护精华液', subtitle: '30ml，舒缓强韧屏障', price: '299' },
  { id: 2, cat: 'gift', tag: '限定礼盒', title: '臻享夜间修护套组', subtitle: '含礼袋，赠 3 件中样', price: '520' },
  { id: 3, cat: 'serum', tag: '轻润保湿', title: '凝水轻盈保湿面霜', subtitle: '50g，敏感肌安心用', price: '189' },
  { id: 4, cat: 'travel', tag: '新人尝鲜', title: '7 日随行体验礼袋', subtitle: '出差便携，满额返券', price: '69' },
]

Page({
  data: {
    navCompact: false,
    navHeight: 88,
    theme: store.theme,
    themePrimary: store.themePrimary,
    themeInk: store.themeInk,
    themeClass: store.themeClass,
    tplId: 'home-portal-page',
    pageTitle: '经典模板预览',
    toastVisible: false,
    toastMsg: '',

    // 1. 首页门户
    hpTabs: [
      { key: 'all', label: '全部精选' },
      { key: 'serum', label: '修护精华' },
      { key: 'gift', label: '限定礼盒' },
      { key: 'travel', label: '随行体验' },
    ],
    hpActiveCat: 'all',
    hpFilteredProducts: CATALOG_ITEMS,

    // 2. Tab 列表
    listKeyword: '',
    listDropdown: [
      {
        key: 'sort',
        title: '综合排序',
        value: 'default',
        options: [
          { label: '综合排序', value: 'default' },
          { label: '价格从低到高', value: 'asc' },
          { label: '价格从高到低', value: 'desc' },
        ],
      },
    ],
    listSegTabs: [
      { key: 'all', label: '全部' },
      { key: 'serum', label: '精华' },
      { key: 'gift', label: '礼盒' },
      { key: 'travel', label: '体验装' },
    ],
    listSegActive: 'all',
    listFiltered: CATALOG_ITEMS,
    listSwipeActions: [
      { key: 'collect', label: '收藏', tone: 'primary' },
      { key: 'hide', label: '隐藏', tone: 'danger' },
    ],
    listPage: 1,

    // 3. 个人中心
    userAccVal: 'u1',
    userAccordion: [
      { key: 'u1', title: '我的专属权益', badge: '4 项', content: '包含顺丰包邮、生日月双倍积分、专属顾问 1v1 服务与新品优先体验资格。' },
      { key: 'u2', title: '地址与发票管理', content: '默认收货地址：浙江省杭州市西湖区，已绑定企业电子发票抬头。' },
      { key: 'u3', title: '账号与隐私安全', content: '已绑定手机号 138****8888，支持微信一键快捷登录与生物识别验证。' },
    ],

    // 4. 资料编辑
    profileName: '林知微',
    profileRegion: '浙江省 杭州市',
    regionOptions: [
      { label: '浙江省 杭州市', value: '浙江省 杭州市' },
      { label: '上海市 静安区', value: '上海市 静安区' },
      { label: '广东省 深圳市', value: '广东省 深圳市' },
    ],
    profileBio: '打磨视觉与交互细节的小程序开发者',
    profileNotify: true,

    // 5. 意见反馈
    fbTypeOptions: [
      { value: 'ux', title: '体验建议', desc: '交互或视觉优化' },
      { value: 'bug', title: '功能异常', desc: '报错或显示异常' },
    ],
    fbType: 'ux',
    fbRating: 5,
    fbText: '',
    fbContact: '',
    fbSubmitted: false,
    fbConfetti: false,

    // 6. 登录授权
    authPhone: '',
    authOtp: '',
    authAgreed: false,
    policyDrawer: false,
  },

  onLoad(options) {
    const id = (options && options.id) || 'home-portal-page'
    this.setData({
      tplId: id,
      pageTitle: TITLE_MAP[id] || '经典模板预览',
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

  onSimpleToast() {
    this.setData({ toastVisible: true, toastMsg: '演示交互已响应' })
  },
  closeToast() {
    this.setData({ toastVisible: false })
  },

  // 1. 首页门户
  onHpCatChange(e) {
    const key = e.detail.key
    const list = key === 'all' ? CATALOG_ITEMS : CATALOG_ITEMS.filter((i) => i.cat === key)
    this.setData({ hpActiveCat: key, hpFilteredProducts: list })
  },

  // 2. Tab 列表
  _filterList(kw, cat) {
    const q = (kw || '').trim().toLowerCase()
    return CATALOG_ITEMS.filter((i) => {
      if (cat !== 'all' && i.cat !== cat) return false
      if (q && !i.title.toLowerCase().includes(q) && !i.subtitle.toLowerCase().includes(q)) return false
      return true
    })
  },
  onListSearch(e) {
    const kw = (e.detail && e.detail.value) || ''
    this.setData({ listKeyword: kw, listFiltered: this._filterList(kw, this.data.listSegActive) })
  },
  onListSegChange(e) {
    const cat = e.detail.key
    this.setData({ listSegActive: cat, listFiltered: this._filterList(this.data.listKeyword, cat) })
  },
  onListDropdown(e) {
    const v = e.detail.value
    const sorted = this.data.listFiltered.slice().sort((a, b) => {
      if (v === 'asc') return Number(a.price) - Number(b.price)
      if (v === 'desc') return Number(b.price) - Number(a.price)
      return a.id - b.id
    })
    this.setData({ listFiltered: sorted })
  },
  onListSwipe(e) {
    this.setData({ toastVisible: true, toastMsg: `已执行：${e.detail.action.label}` })
  },
  onListPageChange(e) { this.setData({ listPage: e.detail.current }) },
  onListReset() {
    this.setData({ listKeyword: '', listSegActive: 'all', listFiltered: CATALOG_ITEMS })
  },

  // 3. 个人中心
  onUserAccChange(e) { this.setData({ userAccVal: e.detail.value }) },

  // 4. 资料编辑
  onProfName(e) { this.setData({ profileName: e.detail.value || '' }) },
  onProfRegion(e) { this.setData({ profileRegion: e.detail.value }) },
  onProfBio(e) { this.setData({ profileBio: e.detail.value || '' }) },
  onProfNotify(e) { this.setData({ profileNotify: e.detail.checked }) },
  onProfSave() {
    this.setData({ toastVisible: true, toastMsg: '个人资料已保存' })
  },

  // 5. 意见反馈
  onFbType(e) { this.setData({ fbType: e.detail.value }) },
  onFbRating(e) { this.setData({ fbRating: e.detail.value }) },
  onFbText(e) { this.setData({ fbText: e.detail.value || '' }) },
  onFbContact(e) { this.setData({ fbContact: e.detail.value || '' }) },
  onFbSubmit() {
    if (!this.data.fbText.trim()) {
      wx.showToast({ title: '请先填写反馈内容', icon: 'none' })
      return
    }
    this.setData({ fbSubmitted: true, fbConfetti: true })
  },
  onFbReset() {
    this.setData({ fbSubmitted: false, fbConfetti: false, fbText: '' })
  },

  // 6. 登录授权
  onAuthPhone(e) { this.setData({ authPhone: e.detail.value || '' }) },
  onAuthOtp(e) { this.setData({ authOtp: e.detail.value || '' }) },
  onAuthAgree(e) { this.setData({ authAgreed: e.detail.checked }) },
  openPolicyDrawer() { this.setData({ policyDrawer: true }) },
  closePolicyDrawer() { this.setData({ policyDrawer: false }) },
  agreeFromDrawer() { this.setData({ authAgreed: true, policyDrawer: false }) },
  onAuthSubmit() {
    if (!this.data.authAgreed) {
      wx.showToast({ title: '请先同意用户协议与隐私政策', icon: 'none' })
      return
    }
    this.setData({ toastVisible: true, toastMsg: '登录验证成功（演示态）' })
  },
})
