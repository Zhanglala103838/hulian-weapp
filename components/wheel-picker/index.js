// components/wheel-picker/index.js — 多列滚轮选择器（源自 Hulian UI Picker，原生 <picker-view> 小程序优先实现）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 列数据：[[{ label, value }, ...], ...] 或 [['选项1', '选项2']]
    columns: { type: Array, value: [] },
    // 当前选中下标数组 [0, 0]
    value: { type: Array, value: [] },
    // 可选头部栏
    title: { type: String, value: '' },
    showToolbar: { type: Boolean, value: false },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确定' },
    height: { type: Number, value: 360 },
  },
  data: {
    normalizedColumns: [],
    innerIndex: [],
  },
  observers: {
    'columns, value': function (columns, value) {
      const cols = (columns || []).map((col) =>
        (col || []).map((item) =>
          typeof item === 'object' && item !== null
            ? { label: item.label != null ? String(item.label) : String(item.value), value: item.value }
            : { label: String(item), value: item }
        )
      )
      const idx = cols.map((col, i) => {
        const v = value && value[i]
        if (typeof v === 'number' && v >= 0 && v < col.length) return v
        const found = col.findIndex((o) => o.value === v)
        return found >= 0 ? found : 0
      })
      this.setData({ normalizedColumns: cols, innerIndex: idx })
    },
  },
  methods: {
    _buildDetail(indices) {
      const cols = this.data.normalizedColumns || []
      const items = cols.map((col, i) => col[indices[i]] || null)
      const values = items.map((it) => (it ? it.value : undefined))
      const labels = items.map((it) => (it ? it.label : ''))
      return { indices, values, labels, items }
    },
    onChange(e) {
      const indices = (e.detail && e.detail.value) || []
      this.setData({ innerIndex: indices })
      this.triggerEvent('change', this._buildDetail(indices))
    },
    onCancel() {
      this.triggerEvent('cancel')
    },
    onConfirm() {
      this.triggerEvent('confirm', this._buildDetail(this.data.innerIndex))
    },
  },
})
