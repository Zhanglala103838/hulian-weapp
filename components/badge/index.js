// components/badge/index.js — 角标与小红点（数字/封顶/文本/红点/独立模式）
Component({
  properties: {
    count: {
      type: Number,
      value: 0,
      observer() {
        this._syncDisplay()
      },
    },
    max: {
      type: Number,
      value: 99,
      observer() {
        this._syncDisplay()
      },
    },
    dot: {
      type: Boolean,
      value: false,
      observer() {
        this._syncDisplay()
      },
    },
    text: {
      type: String,
      value: '',
      observer() {
        this._syncDisplay()
      },
    },
    tone: {
      type: String,
      value: 'danger', // danger | primary | success | warning
    },
    standalone: {
      type: Boolean,
      value: false,
    },
    showZero: {
      type: Boolean,
      value: false,
      observer() {
        this._syncDisplay()
      },
    },
  },

  data: {
    visible: false,
    displayText: '',
  },

  lifetimes: {
    attached() {
      this._syncDisplay()
    },
  },

  methods: {
    _syncDisplay() {
      const { dot, text, count, max, showZero } = this.properties
      if (dot) {
        this.setData({ visible: true, displayText: '' })
        return
      }
      if (text) {
        this.setData({ visible: true, displayText: text })
        return
      }
      const num = Number(count) || 0
      const limit = Number(max) || 99
      if (num > 0 || showZero) {
        const displayText = num > limit ? `${limit}+` : String(num)
        this.setData({ visible: true, displayText })
      } else {
        this.setData({ visible: false, displayText: '' })
      }
    },
  },
})
