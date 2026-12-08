// sort-tabs 排序标签：综合 / 销量 / 价格(升降序三态)
//   default(综合)  → 单击选中，无方向
//   sales(销量)    → 单击选中，无方向
//   price(价格)    → 反复点击在 升/降 之间切换
// 排序键名通过 keys 属性参数化（默认 default / sales / price_asc / price_desc）。
// 切换时 triggerEvent('change', { key, order })
//   - key:   'default' | 'sales' | 'price'
//   - order: '' | 'asc' | 'desc'（仅 price 有 asc/desc）

Component({
  properties: {
    // 当前选中的排序键（对外受控，取值同 change 事件的 key）
    value: { type: String, value: 'default' },
    // 当前价格方向（'asc' | 'desc'），仅在 value === 'price' 时生效
    order: { type: String, value: 'asc' },
    // 排序键名参数化：可整体替换为业务侧的键名
    keys: {
      type: Object,
      value: { default: 'default', sales: 'sales', price: 'price' },
    },
    // 三个标签的文案（中性默认）
    labels: {
      type: Object,
      value: { default: '综合', sales: '销量', price: '价格' },
    },
  },
  data: {
    active: 'default',
    priceDir: 'asc',
  },
  observers: {
    'value, order': function (value, order) {
      this.setData({
        active: value || 'default',
        priceDir: order === 'desc' ? 'desc' : 'asc',
      })
    },
  },
  lifetimes: {
    attached() {
      this.setData({
        active: this.data.value || 'default',
        priceDir: this.data.order === 'desc' ? 'desc' : 'asc',
      })
    },
  },
  methods: {
    onTapDefault() {
      if (this.data.active === 'default') return
      this.setData({ active: 'default' })
      this.triggerEvent('change', { key: this.data.keys.default, order: '' })
    },
    onTapSales() {
      if (this.data.active === 'sales') return
      this.setData({ active: 'sales' })
      this.triggerEvent('change', { key: this.data.keys.sales, order: '' })
    },
    onTapPrice() {
      const nextDir = this.data.active === 'price' && this.data.priceDir === 'asc' ? 'desc' : 'asc'
      this.setData({ active: 'price', priceDir: nextDir })
      this.triggerEvent('change', { key: this.data.keys.price, order: nextDir })
    },
  },
})
