// components/fab/index.js — 悬浮操作按钮（源自 Hulian UI Fab，支持展开子操作菜单、震动反馈、局部/固定双模式）
import scrollLock from '../../utils/scrollLock'

Component({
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
    // 'primary' | 'neutral' | 'success' | 'danger'
    tone: { type: String, value: 'primary' },
    // 'sm' | 'md'
    size: { type: String, value: 'md' },
    // 子操作列表 [{ key, label, icon }]
    actions: { type: Array, value: [] },
    // 是否 fixed 贴视口（demo 卡片内可设 false 使用 absolute）
    fixed: { type: Boolean, value: true },
    // 底部偏移（rpx）
    offsetBottom: { type: Number, value: 48 },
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
        this.setData({ expanded: !this.data.expanded })
        this.triggerEvent('toggle', { expanded: !this.data.expanded })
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
