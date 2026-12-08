// components/dropdown-menu/index.js — 筛选下拉菜单（两阶段退场防闪空 + 条目 25ms 交错淡入）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    // 筛选列：[{ key, title, value, options: [{ label, value }] }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._syncDisplay()
      },
    },
    zIndex: {
      type: Number,
      value: 60,
    },
  },

  data: {
    openIndex: -1,
    panelMounted: false,
    panelVisible: false,
    displayItems: [],
    activeOptions: [],
    activeValue: '',
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._syncDisplay()
    },
    detached() {
      this._attached = false
      this._clearTimer()
      this._unlockScroll()
    },
  },

  methods: {
    _clearTimer() {
      if (this._animTimer) {
        clearTimeout(this._animTimer)
        this._animTimer = null
      }
    },

    _lockScroll() {
      if (this._scrollLocked) return
      this._scrollLocked = true
      scrollLock.lock()
    },

    _unlockScroll() {
      if (!this._scrollLocked) return
      this._scrollLocked = false
      scrollLock.unlock()
    },

    _syncDisplay() {
      const items = this.properties.items || []
      const displayItems = items.map((col, idx) => {
        const opts = Array.isArray(col.options) ? col.options : []
        const matched = opts.find((o) => String(o.value) === String(col.value))
        return {
          key: col.key !== undefined ? String(col.key) : String(idx),
          label: matched ? matched.label : (col.title || ''),
          hasValue: Boolean(matched),
        }
      })
      const openIndex = this.data.openIndex
      if (openIndex >= 0 && items[openIndex]) {
        this.setData({
          displayItems,
          activeOptions: items[openIndex].options || [],
          activeValue: items[openIndex].value !== undefined ? String(items[openIndex].value) : '',
        })
      } else {
        this.setData({ displayItems })
      }
    },

    onToggleCol(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      if (!items[idx]) return
      if (this.data.openIndex === idx) {
        this.onClose()
        return
      }
      const col = items[idx]
      const wasOpen = this.data.panelMounted && this.data.panelVisible
      this._clearTimer()
      this._lockScroll()
      if (wasOpen) {
        this.setData({
          openIndex: idx,
          activeOptions: col.options || [],
          activeValue: col.value !== undefined ? String(col.value) : '',
        })
        return
      }
      this.setData({
        openIndex: idx,
        panelMounted: true,
        panelVisible: false,
        activeOptions: col.options || [],
        activeValue: col.value !== undefined ? String(col.value) : '',
      })
      this._animTimer = setTimeout(() => {
        this._animTimer = null
        if (!this._attached || this.data.openIndex < 0) return
        this.setData({ panelVisible: true })
      }, 20)
    },

    onSelectOption(e) {
      const optIdx = Number(e.currentTarget.dataset.index)
      const colIdx = this.data.openIndex
      const items = this.properties.items || []
      const col = items[colIdx]
      if (!col) return
      const opts = col.options || []
      const option = opts[optIdx]
      if (!option) return

      const displayItems = this.data.displayItems.slice()
      if (displayItems[colIdx]) {
        displayItems[colIdx] = Object.assign({}, displayItems[colIdx], {
          label: option.label,
          hasValue: true,
        })
      }

      this.setData({ displayItems, activeValue: String(option.value) })
      this.onClose()

      this.triggerEvent('change', {
        key: col.key !== undefined ? col.key : String(colIdx),
        value: option.value,
        label: option.label,
        option,
        index: colIdx,
      })
    },

    onClose() {
      if (!this.data.panelMounted && this.data.openIndex === -1) {
        this._unlockScroll()
        return
      }
      this._clearTimer()
      this.setData({
        openIndex: -1,
        panelVisible: false,
      })
      this._animTimer = setTimeout(() => {
        this._animTimer = null
        if (!this._attached || this.data.openIndex >= 0) return
        this._unlockScroll()
        this.setData({
          panelMounted: false,
          activeOptions: [],
          activeValue: '',
        })
      }, 220)
    },

    noop() {},
  },
})
