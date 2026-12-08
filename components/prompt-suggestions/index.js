// components/prompt-suggestions/index.js — AI 推荐提问气泡
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    // [{ label, prompt, desc }]
    items: { type: Array, value: [] },
    // 'wrap' | 'list'
    layout: { type: String, value: 'wrap' },
  },

  methods: {
    onItemTap(e) {
      const idx = e.currentTarget.dataset.index
      const item = (this.data.items || [])[idx]
      if (!item) return
      this.triggerEvent('select', {
        item,
        index: idx,
        prompt: item.prompt || item.label || '',
      })
    },
  },
})
