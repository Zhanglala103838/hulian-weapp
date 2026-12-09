// components/datetime-picker/index.js — 自定义滚轮日期时间选择器（date / time / datetime / year-month + 毫秒边界夹紧）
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

function yearRangeList(start, end) {
  const out = []
  for (let y = start; y <= end; y++) {
    out.push({ value: y, label: `${y}年` })
  }
  return out
}

function isValidTimestamp(val) {
  return typeof val === 'number' && Number.isFinite(val) && !Number.isNaN(new Date(val).getTime())
}

function parseInitial(type, val) {
  if (isValidTimestamp(val)) {
    const dt = new Date(val)
    return {
      y: dt.getFullYear(),
      m: dt.getMonth() + 1,
      d: dt.getDate(),
      h: dt.getHours(),
      min: dt.getMinutes(),
    }
  }
  const now = new Date()
  let y = now.getFullYear()
  let m = now.getMonth() + 1
  let d = now.getDate()
  let h = now.getHours()
  let min = now.getMinutes()
  if (val !== null && val !== undefined && val !== '') {
    const str = String(val).trim()
    if (/^-?\d+$/.test(str) && str.length >= 9) {
      const ts = Number(str)
      if (isValidTimestamp(ts)) {
        const dt = new Date(ts)
        return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate(), h: dt.getHours(), min: dt.getMinutes() }
      }
    }
    const nums = str.match(/\d+/g)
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
    },
    value: {
      type: null,
      value: '',
    },
    minYear: { type: Number, value: 2020 },
    maxYear: { type: Number, value: 2035 },
    // 可选毫秒级起止日期边界（优先于 minYear / maxYear，支持精确到月/日范围裁剪）
    minDate: { type: null, value: null },
    maxDate: { type: null, value: null },
    title: { type: String, value: '选择时间' },
    confirmText: { type: String, value: '确认' },
    cancelText: { type: String, value: '取消' },
    confirmButtonText: { type: String, value: '' },
    cancelButtonText: { type: String, value: '' },
    showToolbar: { type: Boolean, value: true },
  },
  data: {
    columns: [],
    pickerValue: [],
    selectedTimestamp: 0,
  },
  observers: {
    'type, value, minYear, maxYear, minDate, maxDate'() {
      this._rebuild(this.properties.value)
    },
  },
  lifetimes: {
    attached() {
      this._rebuild(this.properties.value)
    },
  },
  methods: {
    _bounds() {
      const { minYear, maxYear, minDate, maxDate } = this.properties
      const hasMin = isValidTimestamp(minDate)
      const hasMax = isValidTimestamp(maxDate)
      const minDt = hasMin ? new Date(minDate) : new Date(minYear, 0, 1, 0, 0, 0, 0)
      const rawMaxDt = hasMax ? new Date(maxDate) : new Date(maxYear, 11, 31, 23, 59, 59, 999)
      const maxDt = rawMaxDt.getTime() >= minDt.getTime() ? rawMaxDt : minDt
      return { minDt, maxDt }
    },

    _rebuild(inputVal) {
      const { type } = this.properties
      const { minDt, maxDt } = this._bounds()
      const init = parseInitial(type, inputVal)

      if (type === 'time') {
        const hours = rangeList(0, 23, '时')
        const mins = rangeList(0, 59, '分')
        this.setData({
          columns: [hours, mins],
          pickerValue: [init.h, init.min],
        })
        return
      }

      const candidate = new Date(
        init.y,
        init.m - 1,
        Math.min(init.d, daysInMonth(init.y, init.m)),
        type === 'datetime' ? init.h : 0,
        type === 'datetime' ? init.min : 0,
        0,
        0
      )
      const clampedTs = Math.max(minDt.getTime(), Math.min(maxDt.getTime(), candidate.getTime()))
      const dt = new Date(clampedTs)
      const y = dt.getFullYear()
      const m = dt.getMonth() + 1
      const d = dt.getDate()
      const h = dt.getHours()
      const min = dt.getMinutes()

      const minY = minDt.getFullYear()
      const maxY = maxDt.getFullYear()
      const years = yearRangeList(minY, maxY)

      const minM = y === minY ? minDt.getMonth() + 1 : 1
      const maxM = y === maxY ? maxDt.getMonth() + 1 : 12
      const months = rangeList(minM, maxM, '月')

      const minD = y === minY && m === minM ? minDt.getDate() : 1
      const maxD = y === maxY && m === maxM ? maxDt.getDate() : daysInMonth(y, m)
      const days = rangeList(minD, maxD, '日')

      const yIdx = Math.max(0, years.findIndex((item) => item.value === y))
      const mIdx = Math.max(0, months.findIndex((item) => item.value === m))
      const dIdx = Math.max(0, days.findIndex((item) => item.value === d))

      let columns = []
      let pickerValue = []
      let selectedTimestamp = new Date(y, m - 1, d).getTime()

      if (type === 'year-month') {
        columns = [years, months]
        pickerValue = [yIdx, mIdx]
        selectedTimestamp = new Date(y, m - 1, 1).getTime()
      } else if (type === 'datetime') {
        const hours = rangeList(0, 23, '时')
        const mins = rangeList(0, 59, '分')
        columns = [years, months, days, hours, mins]
        pickerValue = [yIdx, mIdx, dIdx, h, min]
        selectedTimestamp = new Date(y, m - 1, d, h, min).getTime()
      } else {
        columns = [years, months, days]
        pickerValue = [yIdx, mIdx, dIdx]
      }
      this.setData({ columns, pickerValue, selectedTimestamp })
    },

    _formatValue(cols, vals) {
      const { type } = this.properties
      const pick = (i) => (cols[i] && cols[i][vals[i]] ? cols[i][vals[i]].value : 0)
      if (type === 'time') return `${pad2(pick(0))}:${pad2(pick(1))}`
      if (type === 'year-month') return `${pick(0)}-${pad2(pick(1))}`
      if (type === 'datetime') return `${pick(0)}-${pad2(pick(1))}-${pad2(pick(2))} ${pad2(pick(3))}:${pad2(pick(4))}`
      return `${pick(0)}-${pad2(pick(1))}-${pad2(pick(2))}`
    },

    _computeTimestamp(cols, vals) {
      const { type } = this.properties
      if (type === 'time') return 0
      const pick = (i, fallback) => (cols[i] && cols[i][vals[i]] ? cols[i][vals[i]].value : fallback)
      const y = pick(0, 1970)
      const m = pick(1, 1)
      if (type === 'year-month') return new Date(y, m - 1, 1).getTime()
      const d = pick(2, 1)
      if (type === 'datetime') return new Date(y, m - 1, d, pick(3, 0), pick(4, 0)).getTime()
      return new Date(y, m - 1, d).getTime()
    },

    onPickerChange(e) {
      const vals = ((e.detail && e.detail.value) || []).slice()
      const cols = this.data.columns
      const { type } = this.properties
      if (type === 'time') {
        const formatted = this._formatValue(cols, vals)
        this.setData({ pickerValue: vals })
        this.triggerEvent('change', { value: formatted, timestamp: 0, indexes: vals })
        return
      }
      const pick = (i, fallback) => (cols[i] && cols[i][vals[i]] !== undefined ? cols[i][vals[i]].value : fallback)
      const y = pick(0, 2026)
      const m = pick(1, 1)
      const rawDay = type === 'year-month' ? 1 : (cols[2] && cols[2][Math.min(vals[2] || 0, cols[2].length - 1)] ? cols[2][Math.min(vals[2] || 0, cols[2].length - 1)].value : 1)
      // 切到短月份时先裁剪日数，避免 1 月 31 日滚到 2 月越进 3 月
      const safeDay = Math.min(rawDay, daysInMonth(y, m))
      const h = type === 'datetime' ? pick(3, 0) : 0
      const min = type === 'datetime' ? pick(4, 0) : 0
      const nextTs = new Date(y, m - 1, safeDay, h, min).getTime()
      this._rebuild(nextTs)
      const formatted = this._formatValue(this.data.columns, this.data.pickerValue)
      const timestamp = this._computeTimestamp(this.data.columns, this.data.pickerValue)
      this.triggerEvent('change', { value: formatted, timestamp, indexes: this.data.pickerValue })
    },

    onCancel() {
      this.triggerEvent('cancel')
    },

    onConfirm() {
      const formatted = this._formatValue(this.data.columns, this.data.pickerValue)
      const timestamp = this._computeTimestamp(this.data.columns, this.data.pickerValue)
      this.triggerEvent('confirm', { value: formatted, timestamp, indexes: this.data.pickerValue })
    },
  },
})
