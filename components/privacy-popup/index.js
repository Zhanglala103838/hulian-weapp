// components/privacy-popup/index.js — 微信官方隐私保护指引授权弹窗（配合 app.json __usePrivacyCheck__: true）
//
// 自动监听 wx.onNeedPrivacyAuthorization 并读取 wx.getPrivacySetting 的指引标题，
// 同意按钮通过原生 open-type="agreePrivacyAuthorization" 回调通知微信基础库放行隐私接口，同时支持受控 show 预览。
Component({
  properties: {
    // 可选受控开关（用于 Demo 预览或主动拉起；实际业务通常由微信 onNeedPrivacyAuthorization 自动触发）
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        if (val) this.openDialog()
        else if (this.data.visible && !this._resolve) this.closeDialog()
      },
    },
    title: {
      type: String,
      value: '用户隐私保护提示',
    },
    descPrefix: {
      type: String,
      value: '感谢你使用本小程序。在使用前，请阅读并同意',
    },
    descSuffix: {
      type: String,
      value: '。点击"同意并继续"即表示你已理解并接受其中内容；不同意不影响你浏览基础内容。',
    },
    agreeText: {
      type: String,
      value: '同意并继续',
    },
    disagreeText: {
      type: String,
      value: '暂不同意',
    },
    usePortal: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    mounted: false,
    visible: false,
    contractName: '《用户隐私保护指引》',
  },

  lifetimes: {
    attached() {
      this._privacyActive = true
      const lifetime = (this._privacyLifetime = {})
      if (typeof wx !== 'undefined' && typeof wx.getPrivacySetting === 'function') {
        wx.getPrivacySetting({
          success: (res) => {
            if (this._privacyLifetime === lifetime && res && res.privacyContractName) {
              this.setData({ contractName: res.privacyContractName })
            }
          },
        })
      }
      this.bindPrivacyAuthorization()
      if (this.properties.show) this.openDialog()
    },
    detached() {
      this._privacyLifetime = null
      this._privacyActive = false
      this.clearTimers()
      this.cancelPendingPrivacy()
    },
  },

  pageLifetimes: {
    show() {
      this._privacyActive = true
      this.bindPrivacyAuthorization()
    },
    hide() {
      this._privacyActive = false
      this.clearTimers()
      this.cancelPendingPrivacy()
      this.setData({ visible: false, mounted: false })
    },
  },

  methods: {
    clearTimers() {
      if (typeof clearTimeout !== 'function') {
        this._enterFrame = null
        this._leaveTimer = null
        return
      }
      if (this._enterFrame) {
        clearTimeout(this._enterFrame)
        this._enterFrame = null
      }
      if (this._leaveTimer) {
        clearTimeout(this._leaveTimer)
        this._leaveTimer = null
      }
    },

    openDialog() {
      this.clearTimers()
      if (this.data.mounted) {
        this.setData({ visible: true })
        return
      }
      this.setData({ mounted: true, visible: false }, () => {
        if (!this._privacyLifetime || !this._privacyActive) return
        if (typeof setTimeout === 'function') {
          this._enterFrame = setTimeout(() => {
            this._enterFrame = null
            if (this._privacyLifetime && this._privacyActive) {
              this.setData({ visible: true })
            }
          }, 16)
        } else {
          this.setData({ visible: true })
        }
      })
    },

    closeDialog() {
      this.clearTimers()
      this.setData({ visible: false })
      if (typeof setTimeout === 'function') {
        this._leaveTimer = setTimeout(() => {
          this._leaveTimer = null
          if (this._privacyLifetime && !this.data.visible) {
            this.setData({ mounted: false })
          }
        }, 240)
      } else {
        this.setData({ mounted: false })
      }
      this.triggerEvent('close')
    },

    cancelPendingPrivacy() {
      const resolve = this._resolve
      this._resolve = null
      if (resolve) resolve({ event: 'disagree' })
    },

    bindPrivacyAuthorization() {
      if (typeof wx !== 'undefined' && typeof wx.onNeedPrivacyAuthorization === 'function') {
        wx.onNeedPrivacyAuthorization((resolve) => {
          if (!this._privacyLifetime || !this._privacyActive) {
            resolve({ event: 'disagree' })
            return
          }
          this._resolve = resolve
          this.openDialog()
        })
      }
    },

    openContract() {
      if (typeof wx === 'undefined' || typeof wx.openPrivacyContract !== 'function') {
        if (typeof wx !== 'undefined' && wx.showToast) {
          wx.showToast({ title: '当前微信版本不支持查看指引', icon: 'none' })
        }
        return
      }
      wx.openPrivacyContract({
        fail: () => wx.showToast && wx.showToast({ title: '指引打开失败，请稍后重试', icon: 'none' }),
      })
    },

    onAgree() {
      this._finish({ event: 'agree', buttonId: 'privacy-agree-btn' })
    },

    onDisagree() {
      this._finish({ event: 'disagree' })
    },

    _finish(payload) {
      const resolve = this._resolve
      this._resolve = null
      this.closeDialog()
      if (resolve) resolve(payload)
      this.triggerEvent(payload.event)
    },

    noop() {},
  },
})
