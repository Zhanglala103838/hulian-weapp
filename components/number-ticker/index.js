// components/number-ticker/index.js — 等宽数字滚动动画（value, decimals, duration, prefix, suffix, separator）
function formatNumber(num, decimals, separator) {
  const fixed = Number(num || 0).toFixed(Math.max(0, Number(decimals) || 0))
  if (!separator) return fixed
  const parts = fixed.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return parts.join('.')
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    value: { type: Number, value: 0 },
    decimals: { type: Number, value: 0 },
    duration: { type: Number, value: 800 },
    prefix: { type: String, value: '' },
    suffix: { type: String, value: '' },
    separator: { type: String, value: ',' },
    customStyle: { type: String, value: '' },
  },
  data: {
    formatted: '0',
  },
  observers: {
    'value, decimals, separator'(value) {
      if (this._mounted) {
        this._animateTo(Number(value) || 0)
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      this._current = 0
      this._animateTo(Number(this.data.value) || 0)
    },
    detached() {
      this._mounted = false
      this._clearTimer()
    },
  },
  methods: {
    _clearTimer() {
      if (this._timer) {
        clearInterval(this._timer)
        this._timer = null
      }
    },
    _animateTo(target) {
      this._clearTimer()
      const startVal = Number(this._current) || 0
      const duration = Math.max(0, Number(this.data.duration) || 800)
      const { decimals, separator } = this.data

      if (duration === 0 || startVal === target) {
        this._current = target
        this.setData({ formatted: formatNumber(target, decimals, separator) })
        return
      }

      const startTime = Date.now()
      const frameMs = 24
      this._timer = setInterval(() => {
        if (!this._mounted) {
          this._clearTimer()
          return
        }
        const elapsed = Date.now() - startTime
        const progress = Math.min(1, elapsed / duration)
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3)
        const nextVal = startVal + (target - startVal) * eased
        this._current = nextVal
        if (progress >= 1) {
          this._clearTimer()
          this._current = target
          this.setData({ formatted: formatNumber(target, decimals, separator) })
          this.triggerEvent('complete', { value: target })
        } else {
          this.setData({ formatted: formatNumber(nextVal, decimals, separator) })
        }
      }, frameMs)
    },
  },
})
