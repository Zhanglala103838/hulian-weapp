// components/product-card/index.js — 商品/服务卡
//  - 剥离 product/recommend 业务对象 → 归一化 props: cover/title/subtitle/price/originPrice/unit/rate
//  - 删外部 utils/format 依赖（fmtPrice/fmtSales）→ 内联价格格式化，删"已售"销量文案
//  - 删硬编码 wx.navigateTo 路由（mainServiceId/subServiceId 详情跳转）→ 点击一律 triggerEvent('tap')
//  - 删 OSS 星星图（rongbin.oss 五张 png）→ x-icon star/star-o 循环渲染
//  - 删全局样式类 brand-banner-radius/brand-box-shadow → 内联进 wxss，色值/间距/圆角走 token
Component({
  options: {
    multipleSlots: true,
  },

  properties: {
    // 展示模式：'waterfall' 竖向卡片 / 'list' 横向行
    mode: { type: String, value: 'waterfall' },
    // 封面图地址（外部注入，为空时显示占位图标）
    cover: { type: String, value: '' },
    // 标题（最多两行）
    title: { type: String, value: '' },
    // 副标题（仅 list 模式显示，单行）
    subtitle: { type: String, value: '' },
    // 价格（数字或字符串，自动格式化为两位小数）
    price: { type: null, value: '' },
    // 划线原价（>0 时显示删除线；为空/0 不显示）
    originPrice: { type: null, value: '' },
    // 价格单位后缀，如 '/次' '/份'（为空不显示）
    unit: { type: String, value: '' },
    // 五星评分（0~5，>0 时显示星标行）
    rate: { type: null, value: 0 },
  },

  data: {
    priceText: '0.00',
    originPriceText: '',
    stars: [false, false, false, false, false],
    showRate: false,
    rateText: '',
  },

  observers: {
    'price, originPrice': function (price, originPrice) {
      this.setData({
        priceText: this._fmtPrice(price),
        originPriceText: Number(originPrice) > 0 ? this._fmtPrice(originPrice) : '',
      })
    },
    'rate': function (rate) {
      const n = Number(rate)
      const valid = isFinite(n) && n > 0
      const filled = valid ? Math.round(Math.min(n, 5)) : 0
      this.setData({
        stars: [0, 1, 2, 3, 4].map(function (i) { return i < filled }),
        showRate: valid,
        rateText: valid ? String(n) : '',
      })
    },
  },

  methods: {
    // 价格格式化：非法值归一到 0.00（防御 null/undefined/NaN）
    _fmtPrice(value) {
      if (value === null || value === undefined || value === '') return '0.00'
      const n = Number(value)
      if (!isFinite(n)) return '0.00'
      return n.toFixed(2)
    },
    // 点击卡片：事件化回传，业务（路由/选中）由使用方处理
    onTap() {
      this.triggerEvent('tap')
    },
  },
})
