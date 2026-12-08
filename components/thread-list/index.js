// components/thread-list/index.js — AI 会话历史列表（左滑归档 / 删除）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    // [{ id, title, preview, time, unread, pinned }]
    items: { type: Array, value: [] },
    activeId: { type: String, value: '' },
    showDelete: { type: Boolean, value: true },
    emptyText: { type: String, value: '暂无会话记录' },
  },

  data: {
    swipeActions: [
      { key: 'archive', label: '归档', tone: 'primary' },
      { key: 'delete', label: '删除', tone: 'danger' },
    ],
  },

  methods: {
    onSelectTap(e) {
      const idx = e.currentTarget.dataset.index
      const item = (this.data.items || [])[idx]
      if (!item) return
      this.triggerEvent('select', { item, id: item.id, index: idx })
    },

    onSwipeAction(e) {
      const idx = e.currentTarget.dataset.index
      const item = (this.data.items || [])[idx]
      const key = e.detail && (e.detail.key || (e.detail.action && e.detail.action.key))
      if (!item || !key) return
      if (key === 'delete') {
        this.triggerEvent('delete', { item, id: item.id, index: idx })
      } else if (key === 'archive') {
        this.triggerEvent('archive', { item, id: item.id, index: idx })
      }
    },
  },
})
