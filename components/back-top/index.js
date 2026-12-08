// components/back-top/index.js — 回到顶部悬浮钮
Component({
  properties: {
    visible: {
      type: Boolean,
      value: true,
    },
    fixed: {
      type: Boolean,
      value: true,
    },
    offsetBottom: {
      type: Number,
      value: 120,
    },
    offsetRight: {
      type: Number,
      value: 32,
    },
    label: {
      type: String,
      value: '',
    },
    duration: {
      type: Number,
      value: 300,
    },
  },

  methods: {
    onBackTop() {
      wx.pageScrollTo({
        scrollTop: 0,
        duration: Number(this.properties.duration) || 300,
      })
      this.triggerEvent('backtop')
    },
  },
})
