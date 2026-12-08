// components/agent-plan/index.js — Agent 执行计划列表
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '执行计划' },
    // [{ id, label, status: 'pending'|'running'|'done'|'failed', detail }]
    steps: { type: Array, value: [] },
    collapsible: { type: Boolean, value: true },
    defaultOpen: { type: Boolean, value: true },
  },

  data: {
    open: true,
    doneCount: 0,
    totalCount: 0,
  },

  observers: {
    steps(list) {
      const arr = Array.isArray(list) ? list : []
      const done = arr.filter((item) => item && item.status === 'done').length
      this.setData({
        doneCount: done,
        totalCount: arr.length,
      })
    },
  },

  lifetimes: {
    attached() {
      const arr = Array.isArray(this.data.steps) ? this.data.steps : []
      const done = arr.filter((item) => item && item.status === 'done').length
      this.setData({
        open: !!this.data.defaultOpen,
        doneCount: done,
        totalCount: arr.length,
      })
    },
  },

  methods: {
    onToggle() {
      if (!this.data.collapsible) return
      const next = !this.data.open
      this.setData({ open: next })
      this.triggerEvent('toggle', { open: next })
    },

    onStepTap(e) {
      const idx = e.currentTarget.dataset.index
      const step = (this.data.steps || [])[idx]
      if (step) {
        this.triggerEvent('select', { step, index: idx })
      }
    },
  },
})
