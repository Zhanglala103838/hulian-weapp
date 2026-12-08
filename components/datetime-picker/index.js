// components/datetime-picker/index.js — 自定义滚轮日期时间选择器（date / time / datetime / year-month）
function pad2(n) {
  return n < 10 ? `0${n}` : String(n)
}

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function rangeList(start, end, suffix) {
  const out = []
  for (let i = start; i <= end; i++) {
    out.push({ value: i, label: `${pad2(i)}${suffix || ''}` })
  }
  return out
}

function parseInitial(type, val) {
  const now = new Date()
  let y = now.getFullYear()
  let m = now.getMonth() + 1
  let d = now.getDate()
  let h = now.getHours()
  let min = now.getMinutes()
  if (val && typeof val === 'string') {
    const nums = val.match(/\d+/g)
    if (nums) {
      if (type === 'time' && nums.length >= 2) {
        h = Math.min(23, Number(nums[0]) || 0)
        min = Math.min(59, Number(nums[1]) || 0)
      } else if (nums.length >= 2) {
        y = Number(nums[0]) || y
        m = Math.max(1, Math.min(12, Number(nums[1]) || m))
        if (nums.length >= 3) d = Math.max(1, Math.min(daysInMonth(y, m), Number(nums[2]) || d))
        if (nums.length >= 5) {
          h = Math.min(23, Number(nums[3]) || 0)
          min = Math.min(59, Number(nums[4]) || 0)
        }
      }
    }
  }
  return { y, m, d, h, min }
}

Component({
  properties: {
    // 'date' | 'time' | 'datetime' | 'year-month'
    type: {
      type: String,
      value: 'date',
      observer() {
        this._rebuild()
      },
    },
    value: {
      type: String,
      value: '',
      observer() {
        this._rebuild()
      },
    },
    minYear: { type: Number, value: 2020 },
    maxYear: { type: Number, value: 2035 },
    title: { type: String, value: '选择时间' },
    confirmText: { type: String, value: '确认' },
    cancelText: { type: String, value: '取消' },
    showToolbar: { type: Boolean, value: true },
  },
  data: {
    columns: [],
    pickerValue: [],
  },
  lifetimes: {
    attached() {
      this._rebuild()
    },
  },
  methods: {
    _rebuild() {
      const { type, value, minYear, maxYear } = this.properties
      const init = parseInitial(type, value)
      const years = []
      for (let y = minYear; y <= maxYear; y++) {
        years.push({ value: y, label: `${y}年` })
      }
      const months = rangeList(1, 12, '月')
      const yIdx = Math.max(0, Math.min(years.length - 1, init.y - minYear))
      const mIdx = Math.max(0, Math.min(11, init.m - 1))
      const maxDay = daysInMonth(years[yIdx].value, mIdx + 1)
      const days = rangeList(1, maxDay, '日')
      const dIdx = Math.max(0, Math.min(days.length - 1, init.d - 1))
      const hours = rangeList(0, 23, '时')
      const mins = rangeList(0, 59, '分')

      let columns = []
      let pickerValue = []
      if (type === 'time') {
        columns = [hours, mins]
        pickerValue = [init.h, init.min]
      } else if (type === 'year-month') {
        columns = [years, months]
        pickerValue = [yIdx, mIdx]
      } else if (type === 'datetime') {
        columns = [years, months, days, hours, mins]
        pickerValue = [yIdx, mIdx, dIdx, init.h, init.min]
      } else {
        columns = [years, months, days]
        pickerValue = [yIdx, mIdx, dIdx]
      }
      this.setData({ columns, pickerValue })
    },

    _formatValue(cols, vals) {
      const { type } = this.properties
      const pick = (i) => (cols[i] && cols[i][vals[i]] ? cols[i][vals[i]].value : 0)
      if (type === 'time') return `${pad2(pick(0))}:${pad2(pick(1))}`
      if (type === 'year-month') return `${pick(0)}-${pad2(pick(1))}`
      if (type === 'datetime') return `${pick(0)}-${pad2(pick(1))}-${pad2(pick(2))} ${pad2(pick(3))}:${pad2(pick(4))}`
      return `${pick(0)}-${pad2(pick(1))}-${pad2(pick(2))}`
    },

    onPickerChange(e) {
      const vals = (e.detail && e.detail.value) || []
      const cols = this.data.columns.slice()
      const { type } = this.properties
      if (type === 'date' || type === 'datetime') {
        const y = cols[0][vals[0]] ? cols[0][vals[0]].value : 2026
        const m = cols[1][vals[1]] ? cols[1][vals[1]].value : 1
        const maxDay = daysInMonth(y, m)
        if (cols[2].length !== maxDay) {
          cols[2] = rangeList(1, maxDay, '日')
          if (vals[2] >= maxDay) vals[2] = maxDay - 1
        }
      }
      const formatted = this._formatValue(cols, vals)
      this.setData({ columns: cols, pickerValue: vals })
      this.triggerEvent('change', { value: formatted, indexes: vals })
    },

    onCancel() {
      this.triggerEvent('cancel')
    },

    onConfirm() {
      const formatted = this._formatValue(this.data.columns, this.data.pickerValue)
      this.triggerEvent('confirm', { value: formatted, indexes: this.data.pickerValue })
    },
  },
})
