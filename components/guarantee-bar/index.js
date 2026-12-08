Component({
  properties: {
    // 保障项列表，每项 { text }
    items: {
      type: Array,
      value: [
        { text: '示例保障一' },
        { text: '示例保障二' },
        { text: '示例保障三' }
      ]
    },
    // 勾选图标颜色，默认取主题主色
    iconColor: {
      type: String,
      value: 'var(--color-primary)'
    }
  },
  data: {},
  methods: {}
})
