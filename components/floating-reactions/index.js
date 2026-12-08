// components/floating-reactions/index.js — 互动飘心/表情点赞特效（支持点击与外部触发）
const DEFAULT_EMOJIS = ['❤️', '✨', '🔥', '👏', '🎉']

Component({
  properties: {
    emojis: {
      type: Array,
      value: DEFAULT_EMOJIS,
    },
    count: {
      type: Number,
      value: 0,
      observer(val) {
        this.setData({ innerCount: Number(val) || 0 })
      },
    },
  },

  data: {
    innerCount: 0,
    particles: [],
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._seq = 0
      this._timers = []
      this.setData({ innerCount: Number(this.properties.count) || 0 })
    },
    detached() {
      this._attached = false
      if (this._timers && this._timers.length) {
        this._timers.forEach((id) => clearTimeout(id))
        this._timers = []
      }
    },
  },

  methods: {
    onTapTrigger() {
      this.burst()
    },

    onTapEmoji(e) {
      const emoji = e.currentTarget.dataset.emoji
      this.burst(emoji)
    },

    // 支持外部通过 selectComponent('#id').burst('❤️') 触发
    burst(customEmoji) {
      if (!this._attached) return
      const pool = this.properties.emojis && this.properties.emojis.length
        ? this.properties.emojis
        : DEFAULT_EMOJIS
      const emoji = customEmoji || pool[this._seq % pool.length]
      const id = ++this._seq
      const drift = Math.round((Math.random() - 0.5) * 96)
      const rotate = Math.round((Math.random() - 0.5) * 32)
      const nextCount = this.data.innerCount + 1

      const particle = {
        id,
        emoji,
        style: `left: calc(50% + ${drift}rpx); --fr-rot: ${rotate}deg;`,
      }

      const list = this.data.particles.slice(-14).concat(particle)
      this.setData({
        innerCount: nextCount,
        particles: list,
      })

      this.triggerEvent('react', { emoji, count: nextCount })

      const timer = setTimeout(() => {
        this._timers = (this._timers || []).filter((t) => t !== timer)
        if (!this._attached) return
        this.setData({
          particles: this.data.particles.filter((p) => p.id !== id),
        })
      }, 1150)

      this._timers.push(timer)
    },
  },
})
