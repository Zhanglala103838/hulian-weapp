Component({
  properties: {
    // 标记高亮的日期列表（签到/预约等场景由外部决定语义） ['2026-04-01', '2026-04-02', ...]
    markedDates: {
      type: Array,
      value: [],
      observer: '_rebuild'
    },
    // 今日是否已标记（控制今日样式）
    isMarked: {
      type: Boolean,
      value: false,
      observer: '_rebuild'
    },
    // 限制最小日期（时间戳）
    minDate: {
      type: Number,
      value: 0
    },
    // 限制最大日期（时间戳）
    maxDate: {
      type: Number,
      value: 0
    }
  },

  data: {
    year: 0,
    month: 0,
    days: [],
    leadingBlanks: []
  },

  lifetimes: {
    attached: function () {
      var now = new Date()
      this._year = now.getFullYear()
      this._month = now.getMonth() + 1
      this._rebuild()
    }
  },

  methods: {
    _rebuild: function () {
      if (!this._year) return
      var year = this._year
      var month = this._month

      // 该月第一天是周几
      var firstDay = new Date(year, month - 1, 1).getDay()
      // 该月天数
      var totalDays = new Date(year, month, 0).getDate()

      var today = this._formatDate(new Date())
      var markedSet = {}
      var markedDates = this.data.markedDates || []
      for (var i = 0; i < markedDates.length; i++) {
        markedSet[markedDates[i]] = true
      }

      var days = []
      for (var d = 1; d <= totalDays; d++) {
        var dateStr = this._formatDate(new Date(year, month - 1, d))
        var isToday = dateStr === today
        var isMarked = !!markedSet[dateStr]
        var disabled = false

        // minDate / maxDate 限制
        if (this.data.minDate) {
          var minD = this._formatDate(new Date(this.data.minDate))
          if (dateStr < minD) disabled = true
        }
        if (this.data.maxDate) {
          var maxD = this._formatDate(new Date(this.data.maxDate))
          if (dateStr > maxD) disabled = true
        }

        var bottomInfo = ''
        if (isToday && !isMarked) {
          bottomInfo = ''
        } else if (isMarked) {
          bottomInfo = '✓'
        }

        days.push({
          day: d,
          date: dateStr,
          isToday: isToday,
          isMarked: isMarked,
          disabled: disabled,
          bottomInfo: bottomInfo
        })
      }

      var blanks = []
      for (var b = 0; b < firstDay; b++) {
        blanks.push(b)
      }

      this.setData({
        year: year,
        month: month,
        days: days,
        leadingBlanks: blanks
      })
    },

    _formatDate: function (date) {
      var y = date.getFullYear()
      var m = date.getMonth() + 1
      var d = date.getDate()
      return y + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d)
    },

    onPrevMonth: function () {
      this._month--
      if (this._month < 1) {
        this._month = 12
        this._year--
      }
      this._rebuild()
      this.triggerEvent('monthchange', { year: this._year, month: this._month })
    },

    onNextMonth: function () {
      this._month++
      if (this._month > 12) {
        this._month = 1
        this._year++
      }
      this._rebuild()
      this.triggerEvent('monthchange', { year: this._year, month: this._month })
    },

    onDayTap: function (e) {
      if (e.currentTarget.dataset.disabled) return
      var date = e.currentTarget.dataset.date
      // 转为 Date 对象传出，兼容原有 clickDay 逻辑
      var parts = date.split('-')
      var dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
      this.triggerEvent('select', dateObj)
    },

    // 外部调用：设置显示月份
    setMonth: function (year, month) {
      this._year = year
      this._month = month
      this._rebuild()
    }
  }
})
