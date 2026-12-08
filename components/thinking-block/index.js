// components/thinking-block/index.js — AI 深度思考折叠块
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '深度思考' },
    content: { type: String, value: '' },
    thinking: { type: Boolean, value: false },
    duration: { type: Number, value: 0 },
    defaultOpen: { type: Boolean, value: false },
  },

  data: {
    open: false,
  },

  lifetimes: {
    attached() {
      this.setData({ open: !!this.data.defaultOpen })
    },
  },

  methods: {
    onToggle() {
      const next = !this.data.open
      this.setData({ open: next })
      this.triggerEvent('toggle', { open: next })
    },
  },
})
