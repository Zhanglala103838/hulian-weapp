// components/marquee/index.js — 无缝跑马灯滚动条（双轨无缝循环，支持点击暂停）
Component({
  properties: {
    items: {
      type: Array,
      value: [],
    },
    duration: {
      type: Number,
      value: 16,
    },
    pauseOnTap: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    paused: false,
  },

  methods: {
    onTogglePause() {
      if (!this.properties.pauseOnTap) return
      const next = !this.data.paused
      this.setData({ paused: next })
      this.triggerEvent('toggle', { paused: next })
    },
  },
})
