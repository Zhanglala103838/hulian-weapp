// components/cascader/index.js — 多级联动级联选择器（支持弹层与内联两种模式）
import scrollLock from '../../utils/scrollLock'

Component({
  properties: {
    options: { type: Array, value: [] },
    value: { type: Array, value: [] },
    title: { type: String, value: '请选择' },
    placeholder: { type: String, value: '请选择' },
    inline: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
  },

  data: {
    open: false,
    selectedPath: [],
    tabs: [],
    activeLevel: 0,
    currentList: [],
    displayText: '',
  },

  observers: {
    'options, value'() {
      this._initFromValue()
    },
    inline(isInline) {
      if (isInline) {
        this._unlockScroll()
      }
    },
  },

  lifetimes: {
    attached() {
      this._initFromValue()
    },
    detached() {
      this._unlockScroll()
    },
  },

  methods: {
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
    _resolveNodes(pathValues) {
      const nodes = []
      let list = Array.isArray(this.properties.options) ? this.properties.options : []
      for (let i = 0; i < pathValues.length; i += 1) {
        const found = list.find((item) => item.value === pathValues[i])
        if (!found) break
        nodes.push(found)
        list = Array.isArray(found.children) ? found.children : []
      }
      return nodes
    },

    _initFromValue() {
      const val = Array.isArray(this.properties.value) ? this.properties.value.slice() : []
      const nodes = this._resolveNodes(val)
      const displayText = nodes.map((n) => n.label).join(' / ')
      const lastNode = nodes[nodes.length - 1]
      const hasMore = Boolean(lastNode && Array.isArray(lastNode.children) && lastNode.children.length > 0)
      const level = nodes.length === 0 ? 0 : hasMore ? nodes.length : nodes.length - 1
      this._renderLevel(nodes, level, displayText)
    },

    _renderLevel(nodes, activeLevel, displayTextOverride) {
      const tabs = nodes.map((n, idx) => ({
        level: idx,
        label: n.label,
        value: n.value,
      }))
      const last = nodes[nodes.length - 1]
      const hasMore = Boolean(last && Array.isArray(last.children) && last.children.length > 0)
      if (nodes.length === 0 || hasMore) {
        tabs.push({ level: nodes.length, label: '请选择', value: '__pending__' })
      }

      const safeLevel = Math.max(0, Math.min(activeLevel, tabs.length - 1))
      let list = Array.isArray(this.properties.options) ? this.properties.options : []
      for (let i = 0; i < safeLevel; i += 1) {
        const node = nodes[i]
        list = node && Array.isArray(node.children) ? node.children : []
      }

      const selectedVal = nodes[safeLevel] ? nodes[safeLevel].value : null
      const currentList = list.map((item) => ({
        label: item.label || '',
        value: item.value,
        hasChildren: Array.isArray(item.children) && item.children.length > 0,
        selected: item.value === selectedVal,
      }))

      const patch = {
        selectedPath: nodes.map((n) => n.value),
        tabs,
        activeLevel: safeLevel,
        currentList,
      }
      if (typeof displayTextOverride === 'string') {
        patch.displayText = displayTextOverride
      }
      this.setData(patch)
    },

    onOpen() {
      if (this.properties.disabled || this.properties.inline) return
      this._initFromValue()
      this._lockScroll()
      this.setData({ open: true })
    },

    onClose() {
      this._unlockScroll()
      this.setData({ open: false })
      this.triggerEvent('close')
    },

    onSwitchTab(e) {
      const level = Number(e.currentTarget.dataset.level) || 0
      const nodes = this._resolveNodes(this.data.selectedPath)
      this._renderLevel(nodes, level)
    },

    onPickItem(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const level = this.data.activeLevel
      const prevNodes = this._resolveNodes(this.data.selectedPath).slice(0, level)

      let list = Array.isArray(this.properties.options) ? this.properties.options : []
      for (let i = 0; i < level; i += 1) {
        list = prevNodes[i] && Array.isArray(prevNodes[i].children) ? prevNodes[i].children : []
      }

      const picked = list[idx]
      if (!picked) return

      const nextNodes = prevNodes.concat(picked)
      const nextValues = nextNodes.map((n) => n.value)
      const hasChildren = Array.isArray(picked.children) && picked.children.length > 0

      if (hasChildren) {
        this._renderLevel(nextNodes, level + 1)
      } else {
        const text = nextNodes.map((n) => n.label).join(' / ')
        this._renderLevel(nextNodes, level, text)
        this._unlockScroll()
        this.setData({ value: nextValues, open: false })
        this.triggerEvent('change', {
          value: nextValues,
          options: nextNodes,
          text,
        })
      }
    },

    noop() {},
  },
})
