// components/stepper-input/index.js — 数字步进器（支持步长、边界限制与直接输入）
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

function fixFloat(num) {
  return Math.round(num * 1000000) / 1000000
}

Component({
  properties: {
    value: { type: Number, value: 1 },
    min: { type: Number, value: 0 },
    max: { type: Number, value: 99 },
    step: { type: Number, value: 1 },
    disabled: { type: Boolean, value: false },
    size: { type: String, value: 'md' }, // sm | md
  },

  data: {
    innerValue: 1,
    minusDisabled: false,
    plusDisabled: false,
  },

  observers: {
    'value, min, max, disabled'() {
      this._syncState(this.properties.value)
    },
  },

  lifetimes: {
    attached() {
      this._syncState(this.properties.value)
    },
  },

  methods: {
    _syncState(rawVal) {
      const { min, max, disabled } = this.properties
      const num = Number.isNaN(Number(rawVal)) ? min : Number(rawVal)
      const val = clamp(fixFloat(num), min, max)
      this.setData({
        innerValue: val,
        minusDisabled: disabled || val <= min,
        plusDisabled: disabled || val >= max,
      })
    },

    _emit(nextVal) {
      const { min, max } = this.properties
      const val = clamp(fixFloat(nextVal), min, max)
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
      const step = Number(this.properties.step) || 1
      this._emit(this.data.innerValue - step)
    },

    onPlus() {
      if (this.data.plusDisabled) return
      const step = Number(this.properties.step) || 1
      this._emit(this.data.innerValue + step)
    },

    onBlur(e) {
      if (this.properties.disabled) return
      const parsed = Number(e.detail.value)
      if (Number.isNaN(parsed)) {
        this._syncState(this.data.innerValue)
        return
      }
      this._emit(parsed)
    },
  },
})
