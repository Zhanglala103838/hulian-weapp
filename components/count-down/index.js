// components/count-down/index.js — 倒计时
// 剔除 moment（仅用于 Date.now）；activityId 业务参数移除；事件 timeFinish → finish
// endTime 支持毫秒时间戳或日期字符串（字符串自动把连字符转斜杠，iOS 兼容）
import { padZero } from '../../utils/util'

Component({
  properties: {
    endTime: {
      type: null, // Number 时间戳 或 String 日期
      value: 0,
      observer() {
        this.restart()
      },
    },
    // 服务端时钟偏移（ms），可直接传入 serverTime.getOffsetMs()，防用户本地改表导致倒计时错乱
    timeOffset: {
      type: Number,
      value: 0,
    },
  },

  options: {
    multipleSlots: true,
  },

  externalClasses: ['font-style', 'item-style'],

  data: {
    timeData: { day: '00', hou: '00', min: '00', sec: '00' },
  },

  lifetimes: {
    ready() {
      this.restart()
    },
    detached() {
      clearTimeout(this._timer)
    },
  },

  pageLifetimes: {
    show() {
      this.restart()
    },
    hide() {
      clearTimeout(this._timer)
    },
  },

  methods: {
    parseEndTime() {
      const v = this.properties.endTime
      if (!v) return 0
      if (typeof v === 'number') return v
      const n = Number(v)
      if (!Number.isNaN(n)) return n
      return new Date(String(v).replace(/-/g, '/')).getTime()
    },

    restart() {
      clearTimeout(this._timer)
      this.tick()
    },

    tick() {
      const now = Date.now() + (this.properties.timeOffset || 0)
      const remain = (this.parseEndTime() - now) / 1000
      if (remain > 0) {
        this.setData({
          timeData: {
            day: padZero(Math.floor(remain / 86400)),
            hou: padZero(Math.floor((remain % 86400) / 3600)),
            min: padZero(Math.floor((remain % 3600) / 60)),
            sec: padZero(Math.floor(remain % 60)),
          },
        })
        this._timer = setTimeout(() => this.tick(), 1000)
      } else {
        this.setData({ timeData: { day: '00', hou: '00', min: '00', sec: '00' } })
        this.triggerEvent('finish')
      }
    },
  },
})
