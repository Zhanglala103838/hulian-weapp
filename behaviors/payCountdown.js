// behaviors/payCountdown.js — 到期倒计时逻辑层
// 内置 iOS 日期兼容修复：'yyyy-MM-dd HH:mm:ss' 连字符换 '/' 再 new Date，否则 iOS 下 NaN。
// 与 v2 已有 count-down UI 组件互补：本件只出逻辑（倒计时文本 + expired 事件），不含任何 UI/业务；
// 展示交给宿主 wxml 消费 countdown/isExpired 两个字段，到期文案由宿主自定（不在此写死"已过期"）。
export const payCountdownBehavior = Behavior({
  properties: {
    // 到期时间字符串，支持 'yyyy-MM-dd HH:mm:ss' / 'yyyy/MM/dd HH:mm:ss' / 时间戳
    expireTime: {
      type: null,
      value: '',
    },
  },

  data: {
    countdown: '', // 剩余时间文本 如 "01:23:45"
    isExpired: false, // 是否已到期
  },

  lifetimes: {
    attached() {
      this.startCountdown()
    },
    detached() {
      this.stopCountdown()
    },
  },

  observers: {
    // 到期时间变化时重启倒计时
    expireTime() {
      this.startCountdown()
    },
  },

  methods: {
    // 启动倒计时
    startCountdown() {
      this.stopCountdown()
      if (!this.data.expireTime) {
        this.setData({ countdown: '', isExpired: false })
        return
      }
      this.updateCountdown()
      // 已在 updateCountdown 内判定到期则不再起定时器
      if (this.data.isExpired) return
      this._countdownTimer = setInterval(() => {
        this.updateCountdown()
      }, 1000)
    },

    // 刷新一次剩余时间
    updateCountdown() {
      const { expireTime } = this.data
      if (!expireTime) return

      // iOS 兼容：将 'yyyy-MM-dd HH:mm:ss' 连字符转 '/'（时间戳/数字不受影响）
      const timeStr = typeof expireTime === 'string' ? expireTime.replace(/-/g, '/') : expireTime
      const expiredAt = new Date(timeStr).getTime()
      if (Number.isNaN(expiredAt)) {
        this.setData({ countdown: '', isExpired: false })
        return
      }
      const diff = expiredAt - Date.now()

      if (diff <= 0) {
        this.setData({ countdown: '00:00:00', isExpired: true })
        this.stopCountdown()
        this.triggerEvent('expired')
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      const pad = (n) => String(n).padStart(2, '0')
      this.setData({
        countdown: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
        isExpired: false,
      })
    },

    // 停止倒计时
    stopCountdown() {
      if (this._countdownTimer) {
        clearInterval(this._countdownTimer)
        this._countdownTimer = null
      }
    },
  },
})
