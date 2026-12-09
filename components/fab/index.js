// components/fab/index.js — 悬浮操作按钮（源自 Hulian UI Fab，支持展开子操作菜单、震动反馈、局部/固定双模式）
import scrollLock from '../../utils/scrollLock'

Component({
  externalClasses: ['custom-class', 'btn-class'],
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'bottom-right' | 'bottom-left' | 'bottom-center'
    position: { type: String, value: 'bottom-right' },
    // 主按钮文字（不传则为圆形图标钮）
    label: { type: String, value: '' },
    // 图标字符（默认 +）
    icon: { type: String, value: '+' },
    // 可选矢量图标名（传 HulianUI 图标名如 'plus' 时优先渲染 x-icon，规避文本字符基线偏移）
    iconName: { type: String, value: '' },
    iconSize: { type: String, value: '48rpx' },
    iconStrokeWidth: { type: Number, value: 2 },
    // 'primary' | 'neutral' | 'success' | 'danger'
    tone: { type: String, value: 'primary' },
    // 'sm' | 'md'
    size: { type: String, value: 'md' },
    // 自定义圆形按钮直径（如 '112rpx'，传入时覆盖 sm/md 预设）
    buttonSize: { type: String, value: '' },
    // 子操作列表 [{ key, label, icon }]
    actions: { type: Array, value: [] },
    // 是否 fixed 贴视口（demo 卡片内可设 false 使用 absolute）
    fixed: { type: Boolean, value: true },
    // Skyline 下启用 root-portal 脱离页面 scroll-view 层叠裁剪
    usePortal: { type: Boolean, value: false },
    // 自定义背景色、前景色与阴影（<root-portal> 内推荐传字面量）
    bgColor: { type: String, value: '' },
    textColor: { type: String, value: '' },
    shadow: { type: String, value: '' },
    // 底部与水平侧边距偏移（rpx）及层级
    offsetBottom: { type: Number, value: 48 },
    offsetSide: { type: Number, value: 32 },
    zIndex: { type: Number, value: 91 },
    haptic: { type: Boolean, value: true },
  },
  data: {
    expanded: false,
  },
  observers: {
    'fixed, expanded'(fixed, expanded) {
      if (fixed && expanded) {
        this._lockScroll()
      } else {
        this._unlockScroll()
      }
    },
  },
  lifetimes: {
    detached() {
      this._unlockScroll()
    },
  },
  methods: {
    _lockScroll() {
      if (this._scrollLocked) return
      this._scrollLocked = true
      scrollLock.lock()
    },
    _unlockScroll() {
      if (!this._scrollLocked) return
      this._scrollLocked = false
      scrollLock.unlock()
    },
    onMainTap() {
      if (this.data.haptic && wx.vibrateShort) {
        wx.vibrateShort({ type: 'light' })
      }
      if (this.data.actions && this.data.actions.length > 0) {
        const next = !this.data.expanded
        this.setData({ expanded: next })
        this.triggerEvent('toggle', { expanded: next })
      } else {
        this.triggerEvent('tap')
      }
    },
    onActionTap(e) {
      const idx = e.currentTarget.dataset.index
      const item = (this.data.actions || [])[idx]
      if (this.data.haptic && wx.vibrateShort) {
        wx.vibrateShort({ type: 'light' })
      }
      this.setData({ expanded: false })
      if (item) {
        this.triggerEvent('select', { key: item.key, item, index: idx })
      }
    },
    onClose() {
      this.setData({ expanded: false })
    },
    noop() {},
  },
})
