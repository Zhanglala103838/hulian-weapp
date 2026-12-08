// components/bento-grid/index.js — 不对称便当盒网格容器
Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    columns: {
      type: Number,
      value: 2,
    },
    gap: {
      type: Number,
      value: 16,
    },
  },
})
