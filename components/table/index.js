// table 纯 wxml/wxss 表格
// - columns 列配置驱动：[{ key, title, width, align, hidden }]
// - data 行数据；行含 children 时可展开嵌套子表（childColumns 配置或 expand slot）
// - 触底 getMore 事件化分页加载
// - showHandle 控制操作列显隐（原 omix userIdentity 门禁 → 改为对外 prop）
// - externalClasses 换肤：th-class / tr-class / empty-class
Component({
  options: {
    multipleSlots: true,
    styleIsolation: 'shared' // 允许外部样式影响组件（换肤）
  },
  externalClasses: ['th-class', 'tr-class', 'empty-class'],

  properties: {
    // 列配置：[{ key, title, width(rpx,可选), align(left/center/right), hidden }]
    columns: {
      type: Array,
      value: [],
      observer(val) {
        this.setData({ cols: (val || []).filter(c => !c.hidden) })
      }
    },
    // 行数据：[{ [key]: value, ..., children?: [...] }]，children 存在则该行可展开
    data: {
      type: Array,
      value: [],
      observer(val) {
        this.setData({ rows: val || [], expandedIndex: -1 })
      }
    },
    // 展开子表的列配置；为空时改用 name="expand" 的 slot
    childColumns: {
      type: Array,
      value: []
    },
    // 是否显示操作列（key 为 'handle' 的列）
    showHandle: {
      type: Boolean,
      value: true
    },
    // 数据是否加载完成：false 且无数据显示 loadingText，true 且无数据显示 emptyText
    loaded: {
      type: Boolean,
      value: false
    },
    // 表体最大高度（如 '500rpx'）；设置后表体内部滚动
    bodyMaxHeight: {
      type: String,
      value: ''
    },
    emptyText: {
      type: String,
      value: '暂无数据'
    },
    loadingText: {
      type: String,
      value: '加载中...'
    }
  },

  data: {
    cols: [],
    rows: [],
    expandedIndex: -1 // 当前展开行下标，单开
  },

  methods: {
    // 操作列点击：可展开行 → 切换展开；否则派发 handletap
    onHandleTap(e) {
      const index = e.currentTarget.dataset.index
      const row = this.data.rows[index]
      if (!row) return
      if (row.children && row.children.length) {
        const next = this.data.expandedIndex === index ? -1 : index
        this.setData({ expandedIndex: next })
        this.triggerEvent('expand', { row, index, expanded: next === index })
      } else {
        this.triggerEvent('handletap', { row, index })
      }
    },

    // 触底加载更多
    getMore() {
      this.triggerEvent('getMore', {})
    }
  }
})
