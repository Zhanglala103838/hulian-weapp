// components/pill-select/index.js — Skyline 等宽多列双行胶囊选择器（替代 CSS Grid 与百分比 flex-basis）
//
// 背景：Skyline 渲染引擎不支持 CSS Grid 通用布局，且 flex-basis 不支持百分比/calc，
// 本组件按 columns 自动切分为嵌套行 + flex:1 等宽列（不足整行自动补齐隐形占位格防拉宽），支持单选/多选与主副双行标题。
Component({
  externalClasses: ['custom-class', 'item-class', 'active-class', 'sub-class'],

  properties: {
    // [{ value, label, sub?, disabled? }] 或 ['U8', 'U10', 'U12']
    options: { type: Array, value: [] },
    // 当前值（单选传 String/Number，multiple=true 时传 Array）
    value: { type: null, value: '' },
    // 每行列数（1~6）
    columns: { type: Number, value: 2 },
    // 是否多选
    multiple: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    // 行列间距（rpx 或带单位字符串）
    gap: { type: String, value: '12rpx' },
    // 可选激活态自定义颜色（不传走 var(--color-primary) 语义色）
    activeBg: { type: String, value: '' },
    activeBorder: { type: String, value: '' },
    activeColor: { type: String, value: '' },
  },

  data: {
    rows: [],
  },

  observers: {
    'options, value, columns, multiple'() {
      this._rebuildRows()
    },
  },

  lifetimes: {
    attached() {
      this._rebuildRows()
    },
  },

  methods: {
    _rebuildRows() {
      const rawOpts = Array.isArray(this.properties.options) ? this.properties.options : []
      const cols = Math.max(1, Number(this.properties.columns) || 2)
      const isMulti = Boolean(this.properties.multiple)
      const curVal = this.properties.value
      const selectedSet = new Set(
        isMulti
          ? (Array.isArray(curVal) ? curVal.map((v) => String(v)) : [])
          : (curVal !== undefined && curVal !== null && curVal !== '' ? [String(curVal)] : [])
      )

      const normalized = rawOpts.map((item) => {
        if (item && typeof item === 'object') {
          const val = item.value !== undefined ? item.value : (item.val !== undefined ? item.val : item.label)
          return {
            value: val,
            label: item.label !== undefined ? item.label : (item.cn !== undefined ? item.cn : String(val)),
            sub: item.sub !== undefined ? item.sub : (item.en || ''),
            disabled: Boolean(item.disabled),
            selected: selectedSet.has(String(val)),
            placeholder: false,
          }
        }
        return {
          value: item,
          label: String(item),
          sub: '',
          disabled: false,
          selected: selectedSet.has(String(item)),
          placeholder: false,
        }
      })

      const rows = []
      for (let i = 0; i < normalized.length; i += cols) {
        const chunk = normalized.slice(i, i + cols)
        while (chunk.length < cols) {
          chunk.push({ value: `__ph_${i}_${chunk.length}`, placeholder: true })
        }
        rows.push({ id: `r_${i}`, items: chunk })
      }
      this.setData({ rows })
    },

    onItemTap(e) {
      if (this.properties.disabled) return
      const { ridx, cidx } = e.currentTarget.dataset
      const row = this.data.rows[ridx]
      const item = row && row.items[cidx]
      if (!item || item.placeholder || item.disabled) return

      if (this.properties.multiple) {
        const curArr = Array.isArray(this.properties.value) ? [...this.properties.value] : []
        const strVal = String(item.value)
        const pos = curArr.findIndex((v) => String(v) === strVal)
        if (pos >= 0) curArr.splice(pos, 1)
        else curArr.push(item.value)
        this.triggerEvent('change', { value: curArr, item })
      } else {
        this.triggerEvent('change', { value: item.value, item })
      }
    },
  },
})
