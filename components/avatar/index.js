// components/avatar/index.js — 头像组件（图片 + 首字兜底 + 尺寸/形状 + 状态指示点）
Component({
  properties: {
    src: {
      type: String,
      value: '',
      observer() {
        this.setData({ imgError: false })
      },
    },
    text: {
      type: String,
      value: '',
      observer(val) {
        this._syncInitial(val)
      },
    },
    size: {
      type: String,
      value: 'md', // xs | sm | md | lg | xl
    },
    shape: {
      type: String,
      value: 'circle', // circle | rounded
    },
    status: {
      type: String,
      value: '', // '' | online | offline | busy
    },
  },

  data: {
    imgError: false,
    initial: '?',
  },

  lifetimes: {
    attached() {
      this._syncInitial(this.properties.text)
    },
  },

  methods: {
    _syncInitial(val) {
      const str = String(val || '').trim()
      const initial = str ? str.slice(0, 1).toUpperCase() : '?'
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
