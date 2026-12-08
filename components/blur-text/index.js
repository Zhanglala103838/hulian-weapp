// components/blur-text/index.js — 模糊渐显文字（text, delay, active）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    // 渐显延迟（ms）
    delay: { type: Number, value: 0 },
    // 控制显隐，切换 false -> true 可重新播放
    active: { type: Boolean, value: true },
    // 过渡时长（ms）
    duration: { type: Number, value: 600 },
    customStyle: { type: String, value: '' },
  },
  data: {
    revealed: false,
  },
  observers: {
    'active, delay'() {
      if (this._mounted) {
        this._syncReveal()
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      this._syncReveal()
    },
    detached() {
      this._mounted = false
      this._clearTimer()
    },
  },
  methods: {
    _clearTimer() {
      if (this._timer) {
        clearTimeout(this._timer)
        this._timer = null
      }
    },
    _syncReveal() {
      this._clearTimer()
      if (!this.data.active) {
        this.setData({ revealed: false })
        return
      }
      const wait = Math.max(30, Number(this.data.delay) || 30)
      this.setData({ revealed: false })
      this._timer = setTimeout(() => {
        if (this._mounted && this.data.active) {
          this.setData({ revealed: true })
        }
        this._timer = null
      }, wait)
    },
  },
})
