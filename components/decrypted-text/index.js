// components/decrypted-text/index.js — 乱码解码文字（trigger: mount | tap，点击可重放）
const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    // 'mount' | 'tap'
    trigger: { type: String, value: 'mount' },
    // 每步解码间隔（ms）
    speed: { type: Number, value: 45 },
    characters: { type: String, value: DEFAULT_CHARS },
    customStyle: { type: String, value: '' },
  },
  data: {
    displayText: '',
    decoding: false,
  },
  observers: {
    'text, trigger'() {
      if (this._mounted) {
        this._init()
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      this._init()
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
    _scramble(chars, revealCount) {
      const pool = this.data.characters || DEFAULT_CHARS
      return chars
        .map((ch, idx) => {
          if (/\s/.test(ch)) return ch
          if (idx < revealCount) return ch
          return pool[Math.floor(Math.random() * pool.length)]
        })
        .join('')
    },
    _init() {
      this._clearTimer()
      const chars = Array.from(String(this.data.text || ''))
      if (!chars.length) {
        this.setData({ displayText: '', decoding: false })
        return
      }
      if (this.data.trigger === 'mount') {
        this.replay()
      } else {
        this.setData({
          displayText: this._scramble(chars, 0),
          decoding: false,
        })
      }
    },
    replay() {
      this._clearTimer()
      const chars = Array.from(String(this.data.text || ''))
      if (!chars.length) return
      let revealed = 0
      const step = Math.max(16, Number(this.data.speed) || 45)
      this.setData({
        displayText: this._scramble(chars, 0),
        decoding: true,
      })
      this._timer = setInterval(() => {
        if (!this._mounted) {
          this._clearTimer()
          return
        }
        revealed += 1
        const nextText = this._scramble(chars, revealed)
        if (revealed >= chars.length) {
          this._clearTimer()
          this.setData({ displayText: chars.join(''), decoding: false })
          this.triggerEvent('complete')
        } else {
          this.setData({ displayText: nextText })
        }
      }, step)
    },
    onTap() {
      this.replay()
    },
  },
})
