// components/credit-card/index.js — 银行卡/会员卡展示卡（自动每 4 位分组与三档金属渐变）
function formatCardNumber(raw) {
  const cleaned = String(raw || '').replace(/\s+/g, '')
  if (!cleaned) return '•••• •••• •••• ••••'
  const groups = []
  for (let i = 0; i < cleaned.length; i += 4) {
    groups.push(cleaned.slice(i, i + 4))
  }
  return groups.join(' ')
}

Component({
  properties: {
    bankName: {
      type: String,
      value: '',
    },
    cardNumber: {
      type: String,
      value: '',
      observer(val) {
        this.setData({ formattedNumber: formatCardNumber(val) })
      },
    },
    holder: {
      type: String,
      value: '',
    },
    expiry: {
      type: String,
      value: '',
    },
    tier: {
      type: String,
      value: 'dark', // dark | primary | gold
    },
    badge: {
      type: String,
      value: '',
    },
  },

  data: {
    formattedNumber: '•••• •••• •••• ••••',
  },

  lifetimes: {
    attached() {
      this.setData({ formattedNumber: formatCardNumber(this.properties.cardNumber) })
    },
  },
})
