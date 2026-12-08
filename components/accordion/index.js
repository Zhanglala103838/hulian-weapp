// components/accordion/index.js — 手风琴折叠面板
Component({
  properties: {
    // 面板项：[{ key, title, content, badge, disabled }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._syncOpenMap()
      },
    },
    // 当前展开项：单选传 String，多选传 Array
    value: {
      type: null,
      optionalTypes: [Array, String],
      value: '',
      observer() {
        this._syncOpenMap()
      },
    },
    // 是否允许同时展开多项
    multiple: {
      type: Boolean,
      value: false,
    },
    // 是否显示外框卡片样式
    bordered: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    openMap: {},
  },

  lifetimes: {
    attached() {
      this._syncOpenMap()
    },
  },

  methods: {
    _normalizeKeys(val) {
      if (Array.isArray(val)) return val.map((k) => String(k))
      if (val !== undefined && val !== null && val !== '') return [String(val)]
      return []
    },

    _syncOpenMap() {
      const keys = this._normalizeKeys(this.properties.value)
      const openMap = {}
      keys.forEach((k) => {
        openMap[k] = true
      })
      this.setData({ openMap })
    },

    onToggle(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      const item = items[idx]
      if (!item || item.disabled) return

      const key = String(item.key !== undefined ? item.key : idx)
      const currentMap = Object.assign({}, this.data.openMap)
      const isCurrentlyOpen = Boolean(currentMap[key])
      const nextOpen = !isCurrentlyOpen

      let nextMap = {}
      if (this.properties.multiple) {
        nextMap = currentMap
        if (nextOpen) {
          nextMap[key] = true
        } else {
          delete nextMap[key]
        }
      } else if (nextOpen) {
        nextMap[key] = true
      }

      const nextKeys = Object.keys(nextMap)
      const nextValue = this.properties.multiple ? nextKeys : (nextKeys[0] || '')

      this.setData({ openMap: nextMap })
      this.triggerEvent('change', {
        value: nextValue,
        key,
        open: nextOpen,
        item,
      })
    },
  },
})
