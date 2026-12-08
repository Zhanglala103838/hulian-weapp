// components/relative-time/index.js — 相对时间文本（支持时间戳与 ISO/斜杠日期串）
function pad2(n) {
  return n < 10 ? `0${n}` : String(n)
}

function parseTimestamp(input) {
  if (input === null || input === undefined || input === '') return null
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null
    return input < 1e12 ? input * 1000 : input
  }
  const str = String(input).trim()
  if (!str) return null
  if (/^\d+$/.test(str)) {
    const num = Number(str)
    return num < 1e12 ? num * 1000 : num
  }
  // 兼容 iOS / 微信小程序 Date 解析：非 ISO 带 T 格式的连字符转为斜杠
  const normalized = str.includes('T') ? str : str.replace(/-/g, '/')
  const ts = Date.parse(normalized)
  return Number.isNaN(ts) ? null : ts
}

function formatRelative(ts, now) {
  if (ts === null) return '--'
  const diffSec = Math.floor((now - ts) / 1000)
  if (diffSec < 0) {
    const futureMin = Math.ceil(Math.abs(diffSec) / 60)
    if (futureMin < 60) return `${futureMin}分钟后`
    const d = new Date(ts)
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
  }
  if (diffSec < 60) return '刚刚'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}小时前`

  const target = new Date(ts)
  const today = new Date(now)
  const yesterdayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).getTime()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  if (ts >= yesterdayStart && ts < todayStart) {
    return `昨天 ${pad2(target.getHours())}:${pad2(target.getMinutes())}`
  }
  if (target.getFullYear() === today.getFullYear()) {
    return `${pad2(target.getMonth() + 1)}-${pad2(target.getDate())}`
  }
  return `${target.getFullYear()}-${pad2(target.getMonth() + 1)}-${pad2(target.getDate())}`
}

Component({
  properties: {
    timestamp: {
      type: null,
      value: null,
      observer() {
        this._updateText()
      },
    },
    autoRefresh: {
      type: Boolean,
      value: false,
      observer() {
        this._syncTimer()
      },
    },
  },

  data: {
    formatted: '--',
  },

  lifetimes: {
    attached() {
      this._updateText()
      this._syncTimer()
    },
    detached() {
      this._clearTimer()
    },
  },

  methods: {
    _updateText() {
      const ts = parseTimestamp(this.properties.timestamp)
      const formatted = formatRelative(ts, Date.now())
      this.setData({ formatted })
    },
    _syncTimer() {
      this._clearTimer()
      if (this.properties.autoRefresh) {
        this._timer = setInterval(() => {
          this._updateText()
        }, 60000)
      }
    },
    _clearTimer() {
      if (this._timer) {
        clearInterval(this._timer)
        this._timer = null
      }
    },
  },
})
