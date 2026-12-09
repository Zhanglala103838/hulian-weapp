// components/cascader/index.js — 多级联动级联选择器（支持弹层与内联、数组路径/单值自动反查、禁用原因与任意层级派发）
import scrollLock from '../../utils/scrollLock'

function optionLabel(item) {
  if (!item || typeof item !== 'object') return ''
  return item.label !== undefined ? String(item.label) : item.text !== undefined ? String(item.text) : ''
}

function findPathByLeafOrNodeValue(list, targetVal) {
  if (targetVal === '' || targetVal === null || targetVal === undefined || !Array.isArray(list)) return null
  for (let i = 0; i < list.length; i += 1) {
    const opt = list[i]
    if (!opt) continue
    if (opt.value === targetVal) return [opt]
    if (Array.isArray(opt.children) && opt.children.length > 0) {
      const sub = findPathByLeafOrNodeValue(opt.children, targetVal)
      if (sub) return [opt].concat(sub)
    }
  }
  return null
}

Component({
  properties: {
    options: { type: Array, value: [] },
    value: { type: null, value: [] },
    title: { type: String, value: '请选择' },
    placeholder: { type: String, value: '请选择' },
    activeColor: { type: String, value: '' },
    inline: { type: Boolean, value: false },
    // 为 true 时每点选一层均派发 change（含非叶子节点），叶子节点额外派发 finish（适合允许只选到省/市等非末级的场景）
    emitEveryLevel: { type: Boolean, value: false },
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

    _resolveNodes(rawVal) {
      const rootList = Array.isArray(this.properties.options) ? this.properties.options : []
      if (Array.isArray(rawVal)) {
        const nodes = []
        let list = rootList
        for (let i = 0; i < rawVal.length; i += 1) {
          const found = list.find((item) => item && item.value === rawVal[i])
          if (!found) break
          nodes.push(found)
          list = Array.isArray(found.children) ? found.children : []
        }
        return nodes
      }
      return findPathByLeafOrNodeValue(rootList, rawVal) || []
    },

    _initFromValue() {
      const nodes = this._resolveNodes(this.properties.value)
      const displayText = nodes.map(optionLabel).join(' / ')
      const lastNode = nodes[nodes.length - 1]
      const hasMore = Boolean(lastNode && Array.isArray(lastNode.children) && lastNode.children.length > 0)
      const level = nodes.length === 0 ? 0 : hasMore ? nodes.length : nodes.length - 1
      this._renderLevel(nodes, level, displayText)
    },

    _renderLevel(nodes, activeLevel, displayTextOverride) {
      const placeholderText = this.properties.placeholder || '请选择'
      const tabs = nodes.map((n, idx) => ({
        level: idx,
        label: optionLabel(n),
        value: n.value,
      }))
      const last = nodes[nodes.length - 1]
      const hasMore = Boolean(last && Array.isArray(last.children) && last.children.length > 0)
      if (nodes.length === 0 || hasMore) {
        tabs.push({ level: nodes.length, label: placeholderText, value: '__pending__' })
      }

      const safeLevel = Math.max(0, Math.min(activeLevel, tabs.length - 1))
      let list = Array.isArray(this.properties.options) ? this.properties.options : []
      for (let i = 0; i < safeLevel; i += 1) {
        const node = nodes[i]
        list = node && Array.isArray(node.children) ? node.children : []
      }

      const selectedVal = nodes[safeLevel] ? nodes[safeLevel].value : null
      const currentList = list.map((item) => ({
        label: optionLabel(item),
        value: item.value,
        disabled: Boolean(item && item.disabled),
        reason: (item && item.reason) || '',
        hasChildren: Array.isArray(item.children) && item.children.length > 0,
        selected: item.value === selectedVal,
      }))

      this._selectedNodes = nodes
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
      const nodes = this._selectedNodes || this._resolveNodes(this.data.selectedPath)
      this._renderLevel(nodes, level)
    },

    onPickItem(e) {
      const idx = Number(e.currentTarget.dataset.index)
      const level = this.data.activeLevel
      const baseNodes = this._selectedNodes || this._resolveNodes(this.data.selectedPath)
      const prevNodes = baseNodes.slice(0, level)

      let list = Array.isArray(this.properties.options) ? this.properties.options : []
      for (let i = 0; i < level; i += 1) {
        list = prevNodes[i] && Array.isArray(prevNodes[i].children) ? prevNodes[i].children : []
      }

      const picked = list[idx]
      if (!picked || picked.disabled) return

      const nextNodes = prevNodes.concat(picked)
      const nextValues = nextNodes.map((n) => n.value)
      const text = nextNodes.map(optionLabel).join(' / ')
      const hasChildren = Array.isArray(picked.children) && picked.children.length > 0

      if (this.properties.emitEveryLevel) {
        const detail = {
          value: picked.value,
          pathValues: nextValues,
          selectedOptions: nextNodes,
          options: nextNodes,
          tabIndex: level,
          text,
        }
        if (hasChildren) {
          this._renderLevel(nextNodes, level + 1, text)
          this.triggerEvent('change', detail)
        } else {
          this._renderLevel(nextNodes, level, text)
          this._unlockScroll()
          this.setData({ open: false })
          this.triggerEvent('change', detail)
          this.triggerEvent('finish', detail)
        }
        return
      }

      if (hasChildren) {
        this._renderLevel(nextNodes, level + 1)
      } else {
        this._renderLevel(nextNodes, level, text)
        this._unlockScroll()
        this.setData({ value: nextValues, open: false })
        this.triggerEvent('change', {
          value: nextValues,
          selectedOptions: nextNodes,
          options: nextNodes,
          tabIndex: level,
          text,
        })
        this.triggerEvent('finish', {
          value: picked.value,
          pathValues: nextValues,
          selectedOptions: nextNodes,
          options: nextNodes,
          tabIndex: level,
          text,
        })
      }
    },

    noop() {},
  },
})
