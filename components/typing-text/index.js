// components/typing-text/index.js — 打字机逐字动画（支持单文本或文本数组轮播）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    texts: { type: Array, value: [] },
    // 单字打字间隔（ms）
    speed: { type: Number, value: 85 },
    // 退格速度（ms）
    deleteSpeed: { type: Number, value: 42 },
    // 打完一句后的停顿（ms）
    pauseDuration: { type: Number, value: 1500 },
    loop: { type: Boolean, value: true },
    cursor: { type: Boolean, value: true },
    customStyle: { type: String, value: '' },
  },
  data: {
    displayText: '',
  },
  observers: {
    'text, texts, speed, loop'() {
      if (this._mounted) {
        this._restart()
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      this._restart()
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
    _getList() {
      const { texts, text } = this.data
      if (Array.isArray(texts) && texts.length > 0) return texts.map((t) => String(t))
      if (text) return [String(text)]
      return []
    },
    _restart() {
      this._clearTimer()
      this._list = this._getList()
      this._wordIndex = 0
      this._charIndex = 0
      this._deleting = false
      this.setData({ displayText: '' })
      if (this._list.length > 0) {
        this._tick()
      }
    },
    _tick() {
      if (!this._mounted || !this._list.length) return
      const current = Array.from(this._list[this._wordIndex] || '')
      const speed = Math.max(20, Number(this.data.speed) || 85)
      const deleteSpeed = Math.max(16, Number(this.data.deleteSpeed) || 42)
      const pause = Math.max(200, Number(this.data.pauseDuration) || 1500)

      if (!this._deleting) {
        this._charIndex += 1
        this.setData({ displayText: current.slice(0, this._charIndex).join('') })
        if (this._charIndex >= current.length) {
          const shouldContinue = this.data.loop || this._wordIndex < this._list.length - 1
          if (!shouldContinue) {
            this.triggerEvent('complete')
            return
          }
          this._deleting = true
          this._timer = setTimeout(() => this._tick(), pause)
        } else {
          this._timer = setTimeout(() => this._tick(), speed)
        }
      } else {
        this._charIndex -= 1
        this.setData({ displayText: current.slice(0, Math.max(0, this._charIndex)).join('') })
        if (this._charIndex <= 0) {
          this._deleting = false
          this._wordIndex = (this._wordIndex + 1) % this._list.length
          this._timer = setTimeout(() => this._tick(), 260)
        } else {
          this._timer = setTimeout(() => this._tick(), deleteSpeed)
        }
      }
    },
  },
})
