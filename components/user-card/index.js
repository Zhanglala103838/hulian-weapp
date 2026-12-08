// components/user-card/index.js — 用户信息卡（头像+状态+昵称+徽章+副标题+右侧扩展）
Component({
  properties: {
    name: {
      type: String,
      value: '',
      observer() {
        this._syncInitial()
      },
    },
    subtitle: {
      type: String,
      value: '',
    },
    avatarText: {
      type: String,
      value: '',
      observer() {
        this._syncInitial()
      },
    },
    avatarSrc: {
      type: String,
      value: '',
      observer() {
        this.setData({ imgError: false })
      },
    },
    badge: {
      type: String,
      value: '',
    },
    status: {
      type: String,
      value: '', // '' | online | offline | busy
    },
    extra: {
      type: String,
      value: '',
    },
  },

  data: {
    initial: '?',
    imgError: false,
  },

  lifetimes: {
    attached() {
      this._syncInitial()
    },
  },

  methods: {
    _syncInitial() {
      const source = String(this.properties.avatarText || this.properties.name || '').trim()
      const initial = source ? source.slice(0, 1).toUpperCase() : '?'
      this.setData({ initial })
    },
    onImageError() {
      this.setData({ imgError: true })
    },
    onTap() {
      this.triggerEvent('tap')
    },
  },
})
