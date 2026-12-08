// components/tree-select/index.js — 左侧 Sidebar + 右侧多选/单选联动分类选择器
Component({
  properties: {
    // [{ key, label, badge?, dot?, disabled?, children: [{ id, text, disabled? }] }]
    items: {
      type: Array,
      value: [],
      observer() {
        this._sync()
      },
    },
    mainActiveKey: {
      type: String,
      value: '',
      observer() {
        this._sync()
      },
    },
    // 单选传 String，多选传 Array
    activeId: {
      type: null,
      value: '',
      observer() {
        this._syncSelectedMap()
      },
    },
    max: { type: Number, value: 0 },
    height: { type: String, value: '480rpx' },
  },
  data: {
    currentMainKey: '',
    children: [],
    selectedMap: {},
  },
  lifetimes: {
    attached() {
      this._sync()
      this._syncSelectedMap()
    },
  },
  methods: {
    _sync() {
      const items = this.properties.items || []
      let mainKey = this.properties.mainActiveKey
      if (!mainKey && items.length) {
        const first = items.find((i) => !i.disabled) || items[0]
        mainKey = first ? String(first.key) : ''
      }
      const matched = items.find((i) => String(i.key) === String(mainKey)) || items[0]
      this.setData({
        currentMainKey: matched ? String(matched.key) : '',
        children: matched && Array.isArray(matched.children) ? matched.children : [],
      })
    },
    _syncSelectedMap() {
      const activeId = this.properties.activeId
      const map = {}
      if (Array.isArray(activeId)) {
        activeId.forEach((id) => { map[String(id)] = true })
      } else if (activeId !== '' && activeId !== null && activeId !== undefined) {
        map[String(activeId)] = true
      }
      this.setData({ selectedMap: map })
    },
    onNavChange(e) {
      const key = e.detail.key
      const matched = (this.properties.items || []).find((i) => String(i.key) === String(key))
      this.setData({
        currentMainKey: key,
        children: matched && Array.isArray(matched.children) ? matched.children : [],
      })
      this.triggerEvent('nav-change', e.detail)
    },
    onItemTap(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const item = (this.data.children || [])[idx]
      if (!item || item.disabled) return
      const idStr = String(item.id)
      const isMulti = Array.isArray(this.properties.activeId)
      if (isMulti) {
        const cur = this.properties.activeId.map(String)
        const pos = cur.indexOf(idStr)
        let next
        if (pos >= 0) {
          next = cur.filter((x) => x !== idStr)
        } else {
          if (this.properties.max > 0 && cur.length >= this.properties.max) return
          next = cur.concat([idStr])
        }
        const map = {}
        next.forEach((x) => { map[x] = true })
        this.setData({ selectedMap: map })
        this.triggerEvent('item-click', { id: item.id, activeId: next, item })
      } else {
        this.setData({ selectedMap: { [idStr]: true } })
        this.triggerEvent('item-click', { id: item.id, activeId: item.id, item })
      }
    },
  },
})
