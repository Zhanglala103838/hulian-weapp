Component({
  options: {
    multipleSlots: true,
  },
  properties: {
    // 明细行数组：[{ label, value, hidden, highlight }]
    // hidden=true 该行不渲染；highlight=true 该行数值用强调色
    items: {
      type: Array,
      value: [],
    },
    // 合计行：{ label, value }。传入即渲染分割线 + 高亮合计行；不传则不显示
    total: {
      type: Object,
      value: null,
      optionalTypes: [null],
    },
  },
})
