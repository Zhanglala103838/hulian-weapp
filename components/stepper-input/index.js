// components/stepper-input/index.js — 数字步进器（支持步长、边界限制、空值可选、整数/小数精度与直接输入）
function hasFiniteBound(val) {
  return val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val))
}

function normalizeStepperValue(rawVal, options = {}) {
  const { min: rawMin, max: rawMax, integer = false, allowEmpty = false, decimalLength = null } = options
  if ((rawVal === '' || rawVal === null || rawVal === undefined) && allowEmpty) {
    return ''
  }
  const min = hasFiniteBound(rawMin) ? Number(rawMin) : 0
  const max = hasFiniteBound(rawMax) ? Math.max(min, Number(rawMax)) : Number.MAX_SAFE_INTEGER
  const parsed = Number(rawVal)
  let num = rawVal !== '' && rawVal !== null && rawVal !== undefined && Number.isFinite(parsed) ? parsed : min
  if (integer) num = Math.trunc(num)
  const precision =
    decimalLength === null || decimalLength === undefined || decimalLength === ''
      ? 6
      : Math.max(0, Math.min(8, Number(decimalLength) || 0))
  return Math.min(max, Math.max(min, Number(num.toFixed(precision))))
}

Component({
  properties: {
    value: { type: null, value: 1 },
    min: { type: null, value: 0 },
    max: { type: null, value: Number.MAX_SAFE_INTEGER },
    step: { type: null, value: 1 },
    disabled: { type: Boolean, value: false },
    integer: { type: Boolean, value: false },
    allowEmpty: { type: Boolean, value: false },
    decimalLength: { type: null, value: null },
    size: { type: String, value: 'md' }, // sm | md
  },

  data: {
    innerValue: 1,
    minusDisabled: false,
    plusDisabled: false,
  },

  observers: {
    'value, min, max, disabled, integer, allowEmpty, decimalLength'() {
      this._syncState(this.properties.value)
    },
  },

  lifetimes: {
    attached() {
      this._syncState(this.properties.value)
    },
  },

  methods: {
    _bounds() {
      const p = this.properties
      const min = hasFiniteBound(p.min) ? Number(p.min) : 0
      const max = hasFiniteBound(p.max) ? Math.max(min, Number(p.max)) : Number.MAX_SAFE_INTEGER
      return { min, max }
    },

    _syncState(rawVal) {
      const p = this.properties
      const { min, max } = this._bounds()
      const val = normalizeStepperValue(rawVal, p)
      this.setData({
        innerValue: val,
        minusDisabled: p.disabled || (val !== '' && val <= min),
        plusDisabled: p.disabled || (val !== '' && val >= max),
      })
    },

    _emit(nextVal) {
      const val = normalizeStepperValue(nextVal, this.properties)
      if (val === this.data.innerValue) {
        this._syncState(val)
        return
      }
      this.setData({ value: val })
      this._syncState(val)
      this.triggerEvent('change', { value: val })
    },

    onMinus() {
      if (this.data.minusDisabled) return
      const { min } = this._bounds()
      const step = Number(this.properties.step) || 1
      const base = this.data.innerValue === '' ? min : Number(this.data.innerValue)
      this._emit(base - step)
    },

    onPlus() {
      if (this.data.plusDisabled) return
      const { min } = this._bounds()
      const step = Number(this.properties.step) || 1
      const base = this.data.innerValue === '' ? min : Number(this.data.innerValue)
      this._emit(base + step)
    },

    onInput(e) {
      if (this.properties.disabled) return
      this.setData({ innerValue: e.detail.value })
    },

    onBlur(e) {
      if (this.properties.disabled) return
      const raw = e && e.detail ? e.detail.value : ''
      if ((raw === '' || raw === null || raw === undefined) && this.properties.allowEmpty) {
        this._emit('')
        return
      }
      const parsed = Number(raw)
      if (raw === '' || Number.isNaN(parsed)) {
        this._syncState(this.data.innerValue)
        return
      }
      this._emit(parsed)
    },
  },
})
