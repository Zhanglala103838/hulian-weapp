// components/button/index.js — 语义按钮（5 变体 × 5 语义色 × 3 尺寸 + 图标/loadingText + 原生 openType 透传）
Component({
  externalClasses: ['custom-class'],
  options: {
    multipleSlots: true,
    addGlobalClass: true,
  },

  properties: {
    text: { type: String, value: '' },
    // 'solid' | 'soft' | 'outline' | 'ghost' | 'shimmer'
    variant: { type: String, value: 'solid' },
    // 'primary' | 'neutral' | 'success' | 'warning' | 'danger'
    tone: { type: String, value: 'primary' },
    // 兼容历史 type="default|primary|danger|warning|success" + plain 组合写法
    type: { type: String, value: '' },
    plain: { type: Boolean, value: false },
    // 'sm' | 'md' | 'lg' | 'small'
    size: { type: String, value: 'md' },
    block: { type: Boolean, value: false },
    round: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    loadingText: { type: String, value: '' },
    icon: { type: String, value: '' },
    // 'left' | 'right'
    iconPosition: { type: String, value: 'left' },
    color: { type: String, value: '' },
    customStyle: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
    openType: { type: String, value: '' },
    formType: { type: String, value: '' },
    lang: { type: String, value: '' },
    sessionFrom: { type: String, value: '' },
  },

  data: {
    effVariant: 'solid',
    effTone: 'primary',
    effSize: 'md',
  },

  observers: {
    'variant, tone, type, plain, size'() {
      this._syncAppearance()
    },
  },

  lifetimes: {
    attached() {
      this._syncAppearance()
    },
  },

  methods: {
    _syncAppearance() {
      const { variant, tone, type, plain, size } = this.properties
      let effTone = tone || 'primary'
      let effVariant = variant || 'solid'
      if (type) {
        if (type === 'default') {
          effTone = 'neutral'
          effVariant = 'outline'
        } else if (type === 'primary' || type === 'danger' || type === 'warning' || type === 'success') {
          effTone = type
          effVariant = plain ? 'outline' : 'solid'
        }
      } else if (plain) {
        effVariant = 'outline'
      }
      const effSize = size === 'small' ? 'sm' : size === 'large' ? 'lg' : (size || 'md')
      this.setData({ effVariant, effTone, effSize })
    },

    onTap(e) {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('click', e.detail)
    },

    onGetUserInfo(e) {
      this.triggerEvent('getuserinfo', e.detail)
    },

    onContact(e) {
      this.triggerEvent('contact', e.detail)
    },

    onGetPhoneNumber(e) {
      this.triggerEvent('getphonenumber', e.detail)
    },

    onAgreePrivacyAuthorization(e) {
      this.triggerEvent('agreeprivacyauthorization', e.detail)
    },

    onOpenSetting(e) {
      this.triggerEvent('opensetting', e.detail)
    },

    onChooseAvatar(e) {
      this.triggerEvent('chooseavatar', e.detail)
    },

    onError(e) {
      this.triggerEvent('error', e.detail)
    },
  },
})
