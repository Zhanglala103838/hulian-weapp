// components/submit-bar/index.js — 电商/收银台提交订单栏
Component({
  options: {
    multipleSlots: true,
  },
  properties: {
    // 金额（单位：元，字符串或数字，如 299 或 '299.50'）
    price: {
      type: null,
      value: 0,
      observer() {
        this._formatPrice()
      },
    },
    currency: { type: String, value: '¥' },
    label: { type: String, value: '合计' },
    originPrice: { type: String, value: '' },
    tip: { type: String, value: '' },
    buttonText: { type: String, value: '提交订单' },
    disabled: { type: Boolean, value: false },
    loading: { type: Boolean, value: false },
    fixed: { type: Boolean, value: false },
    safeArea: { type: Boolean, value: true },
  },
  data: {
    intPart: '0',
    decPart: '.00',
  },
  lifetimes: {
    attached() {
      this._formatPrice()
    },
  },
  methods: {
    _formatPrice() {
      const n = Number(this.properties.price)
      const safe = Number.isFinite(n) ? n : 0
      const fixed = safe.toFixed(2)
      const [intPart, dec] = fixed.split('.')
      this.setData({ intPart, decPart: `.${dec}` })
    },
    onSubmit() {
      if (this.properties.disabled || this.properties.loading) return
      this.triggerEvent('submit')
    },
  },
})
