// components/sub-tabs/index.js — 两级 Tab（源 order-status-tab 去业务化重写）
// 剔除 order 业务前缀；纯 props(tabs/subTabs/active)/events(change/subchange)，零依赖
// tabs 项支持字符串或对象 { name, badge }，badge > 0 显示徽标（>99 显示 99+）
Component({
  options: {
    styleIsolation: 'shared',
  },

  properties: {
    // 一级 Tab 列表，支持字符串数组或对象数组 [{ name, badge }]
    tabs: {
      type: Array,
      value: [],
    },
    // 当前选中的一级 Tab 索引
    active: {
      type: Number,
      value: 0,
    },
    // 二级 Tab 列表（可选）
    subTabs: {
      type: Array,
      value: [],
    },
    // 当前选中的二级 Tab 索引
    subActive: {
      type: Number,
      value: 0,
    },
    // 激活色，可配；留空则用 CSS 变量 var(--color-primary)
    activeColor: {
      type: String,
      value: '',
    },
  },

  methods: {
    // 一级 Tab 点击
    handleTap(e) {
      const { index } = e.currentTarget.dataset
      const item = this.data.tabs[index]
      this.triggerEvent('change', { index, item })
    },

    // 二级 Tab 点击
    handleSubTap(e) {
      const { index } = e.currentTarget.dataset
      const item = this.data.subTabs[index]
      this.triggerEvent('subchange', { index, item })
    },
  },
})
