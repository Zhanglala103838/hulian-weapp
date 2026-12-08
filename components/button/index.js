// components/button/index.js — 语义按钮（5 变体 × 5 语义色 × 3 尺寸 + 原生 openType 透传）
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    text: { type: String, value: '' },
    variant: { type: String, value: 'solid' }, // solid | soft | outline | ghost | shimmer
    tone: { type: String, value: 'primary' }, // primary | neutral | success | warning | danger
    size: { type: String, value: 'md' }, // sm | md | lg
    block: { type: Boolean, value: false },
    round: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    openType: { type: String, value: '' },
    formType: { type: String, value: '' },
  },

  methods: {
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
