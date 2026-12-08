// components/word-rotate/index.js — 垂直翻转轮换词（words 数组, duration）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    words: { type: Array, value: [] },
    // 轮换间隔（ms）
    duration: { type: Number, value: 2400 },
    customStyle: { type: String, value: '' },
  },
  data: {
    currentWord: '',
    phase: 'in',
  },
  observers: {
    'words, duration'() {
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
      this._clearTimers()
    },
  },
  methods: {
    _clearTimers() {
      if (this._interval) {
        clearInterval(this._interval)
        this._interval = null
      }
      if (this._switchTimer) {
        clearTimeout(this._switchTimer)
        this._switchTimer = null
      }
    },
    _restart() {
      this._clearTimers()
      const list = Array.isArray(this.data.words) ? this.data.words : []
      this._index = 0
      if (list.length === 0) {
        this.setData({ currentWord: '', phase: 'in' })
        return
      }
      this.setData({ currentWord: String(list[0]), phase: 'in' })
      if (list.length <= 1) return

      const dur = Math.max(600, Number(this.data.duration) || 2400)
      this._interval = setInterval(() => {
        if (!this._mounted) return
        this.setData({ phase: 'out' })
        if (this._switchTimer) clearTimeout(this._switchTimer)
        this._switchTimer = setTimeout(() => {
          if (!this._mounted) return
          const curList = Array.isArray(this.data.words) ? this.data.words : []
          if (!curList.length) return
          this._index = (this._index + 1) % curList.length
          this.setData({
            currentWord: String(curList[this._index]),
            phase: 'in',
          })
          this._switchTimer = null
        }, 220)
      }, dur)
    },
  },
})
