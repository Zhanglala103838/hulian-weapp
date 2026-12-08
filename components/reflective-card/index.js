// components/reflective-card/index.js — 高定微光 3D 卡片容器
// 特性：
//   - titanium 深墨高定 / light 暖白浮卡双主题
//   - 可选陀螺仪微倾（80ms 节流 + detached/pageLifetimes.hide 自动停监听省电）+ 触摸按压微光反馈
Component({
  properties: {
    // 'titanium' | 'light'
    theme: {
      type: String,
      value: 'titanium',
    },
    // 是否启用设备加速度计微倾光影（默认关闭以零开销，会员卡/权益卡页可开启）
    enableGyro: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    tiltStyle: '',
    glareStyle: '',
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._lastEmit = 0
      if (this.properties.enableGyro) this._startGyro()
    },
    detached() {
      this._attached = false
      this._stopGyro()
    },
  },

  pageLifetimes: {
    show() {
      if (this.properties.enableGyro) this._startGyro()
    },
    hide() {
      this._stopGyro()
    },
  },

  methods: {
    _startGyro() {
      if (this._gyroHandler || typeof wx === 'undefined' || !wx.onAccelerometerChange) return
      this._gyroHandler = (res) => {
        if (!this._attached) return
        const now = Date.now()
        if (now - this._lastEmit < 80) return
        this._lastEmit = now
        const rx = Math.max(-6, Math.min(6, Number((res.y * 8).toFixed(2))))
        const ry = Math.max(-6, Math.min(6, Number((-res.x * 8).toFixed(2))))
        const gx = Math.round(50 + ry * 5)
        const gy = Math.round(50 - rx * 5)
        this.setData({
          tiltStyle: `transform: perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg);`,
          glareStyle: `background: radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 62%);`,
        })
      }
      try {
        wx.startAccelerometer({ interval: 'ui' })
        wx.onAccelerometerChange(this._gyroHandler)
      } catch (e) {}
    },

    _stopGyro() {
      if (!this._gyroHandler) return
      try {
        if (wx.offAccelerometerChange) wx.offAccelerometerChange(this._gyroHandler)
        if (wx.stopAccelerometer) wx.stopAccelerometer()
      } catch (e) {}
      this._gyroHandler = null
    },
  },
})
