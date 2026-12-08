// components/descriptions/index.js — 描述信息列表（1/2 列键值对，支持边框表格式）
Component({
  properties: {
    title: {
      type: String,
      value: '',
    },
    items: {
      type: Array,
      value: [], // [{ label, value }]
    },
    columns: {
      type: Number,
      value: 1, // 1 | 2
    },
    bordered: {
      type: Boolean,
      value: false,
    },
  },
})
