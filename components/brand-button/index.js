// components/brand-button/index.js — 品牌按钮（支持语义图标、loading 态与 getPhoneNumber 授权透传）
Component({
  externalClasses: ['custom-class'],
  properties: {
    // 按钮文案
    text: {
      type: String,
      value: '操作按钮',
    },
    // 尺寸：mini（小）/ normal（常规）/ full（占满一行）
    size: {
      type: String,
      value: 'normal',
    },
    // 类型：primary（品牌主色）/ default（描边）
    type: {
      type: String,
      value: 'primary',
    },
    disabled: {
      type: Boolean,
      value: false,
    },
    // 语义图标名（传空且 autoIcon=false 时仅展示纯文字；传 autoIcon=true 时自动补 arrow / phone-o）
    icon: {
      type: String,
      value: '',
    },
    autoIcon: {
      type: Boolean,
      value: false,
    },
    loading: {
      type: Boolean,
      value: false,
    },
    loadingText: {
      type: String,
      value: '正在处理',
    },
    // 透传原生 button 的 open-type，如 getPhoneNumber
    openType: {
      type: String,
      value: '',
    },
  },

  data: {
    iconName: '',
    trailing: true,
  },

  observers: {
    'icon, autoIcon, openType'(icon, autoIcon, openType) {
      this._syncIcon(icon, autoIcon, openType)
    },
  },

  lifetimes: {
    attached() {
      const p = this.properties
      this._syncIcon(p.icon, p.autoIcon, p.openType)
    },
  },

  methods: {
    _syncIcon(icon, autoIcon, openType) {
      const clean = typeof icon === 'string' ? icon.trim() : ''
      if (clean === 'none') {
        this.setData({ iconName: '', trailing: true })
        return
      }
      const iconName = clean || (autoIcon ? (openType === 'getPhoneNumber' ? 'phone-o' : 'arrow') : '')
      const trailing = iconName === 'arrow' || iconName === 'chevron-right' || iconName === 'arrow-right'
      this.setData({ iconName, trailing })
    },
    onTap(e) {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('tap', e.detail)
    },
    onGetPhoneNumber(e) {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('getphonenumber', e.detail)
    },
  },
})
