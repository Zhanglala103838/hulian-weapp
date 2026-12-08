// components/index-bar/index.js — 字母索引导航条
const DEFAULT_INDEXES = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',
  'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R',
  'S', 'T', 'W', 'X', 'Y', 'Z',
]

Component({
  properties: {
    indexes: {
      type: Array,
      value: DEFAULT_INDEXES,
    },
    activeIndex: {
      type: String,
      value: '',
      observer(val) {
        if (val) {
          this.setData({ currentIndex: val })
        }
      },
    },
    // 是否固定在屏幕右侧；false 时可内嵌于容器右侧
    fixed: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    currentIndex: 'A',
    bubbleVisible: false,
    bubbleText: '',
  },

  lifetimes: {
    attached() {
      this._attached = true
      this._bubbleTimer = null
      this._railRect = null
      const indexes = this.properties.indexes || DEFAULT_INDEXES
      const initial = this.properties.activeIndex || indexes[0] || ''
      this.setData({ currentIndex: initial })
    },
    detached() {
      this._attached = false
      if (this._bubbleTimer) {
        clearTimeout(this._bubbleTimer)
        this._bubbleTimer = null
      }
    },
  },

  methods: {
    _activate(idx, showBubble) {
      const indexes = this.properties.indexes || []
      if (idx < 0 || idx >= indexes.length) return
      const letter = String(indexes[idx])
      const changed = letter !== this.data.currentIndex

      const nextData = { currentIndex: letter }
      if (showBubble) {
        nextData.bubbleVisible = true
        nextData.bubbleText = letter
      }
      this.setData(nextData)

      if (showBubble) {
        if (this._bubbleTimer) clearTimeout(this._bubbleTimer)
        this._bubbleTimer = setTimeout(() => {
          this._bubbleTimer = null
          if (this._attached) {
            this.setData({ bubbleVisible: false })
          }
        }, 650)
      }

      if (changed || showBubble) {
        this.triggerEvent('select', { index: letter, position: idx })
      }
    },

    onItemTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      this._activate(idx, true)
    },

    onTouchStart(e) {
      const touch = e.touches && e.touches[0]
      const query = this.createSelectorQuery()
      query.select('.x-ib-rail').boundingClientRect()
      query.exec((res) => {
        if (!this._attached || !res || !res[0]) return
        this._railRect = res[0]
        if (touch) {
          this._pickByClientY(touch.clientY)
        }
      })
    },

    onTouchMove(e) {
      const touch = e.touches && e.touches[0]
      if (!touch || !this._railRect) return
      this._pickByClientY(touch.clientY)
    },

    _pickByClientY(clientY) {
      const rect = this._railRect
      const indexes = this.properties.indexes || []
      if (!rect || !rect.height || !indexes.length) return
      const ratio = (clientY - rect.top) / rect.height
      const clamped = Math.max(0, Math.min(0.9999, ratio))
      const idx = Math.floor(clamped * indexes.length)
      if (indexes[idx] !== this.data.currentIndex) {
        this._activate(idx, true)
      }
    },
  },
})
