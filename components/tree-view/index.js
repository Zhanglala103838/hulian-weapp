// components/tree-view/index.js — 可折叠树形列表（扁平化展开渲染，支持无限层级缩进、折叠与选中）
function collectAllExpandableKeys(nodes, acc) {
  if (!Array.isArray(nodes)) return acc
  for (const node of nodes) {
    if (node && Array.isArray(node.children) && node.children.length > 0) {
      acc[node.key] = true
      collectAllExpandableKeys(node.children, acc)
    }
  }
  return acc
}

function flattenNodes(nodes, expandedMap, depth, acc) {
  if (!Array.isArray(nodes)) return acc
  for (const node of nodes) {
    if (!node) continue
    const children = Array.isArray(node.children) ? node.children : []
    const hasChildren = children.length > 0
    const expanded = hasChildren && Boolean(expandedMap[node.key])
    acc.push({
      key: String(node.key),
      label: node.label || '',
      badge: node.badge !== undefined && node.badge !== null ? String(node.badge) : '',
      depth,
      indentRpx: depth * 32,
      hasChildren,
      expanded,
    })
    if (expanded) {
      flattenNodes(children, expandedMap, depth + 1, acc)
    }
  }
  return acc
}

Component({
  properties: {
    nodes: {
      type: Array,
      value: [], // [{ key, label, badge, children }]
      observer() {
        this._initAndFlatten()
      },
    },
    defaultExpandAll: {
      type: Boolean,
      value: false,
    },
    selectedKey: {
      type: String,
      value: '',
      observer(val) {
        this.setData({ activeKey: val })
      },
    },
  },

  data: {
    flatNodes: [],
    activeKey: '',
  },

  lifetimes: {
    attached() {
      this._expandedMap = {}
      this._initialized = false
      this.setData({ activeKey: this.properties.selectedKey })
      this._initAndFlatten()
    },
  },

  methods: {
    _initAndFlatten() {
      if (!this._expandedMap) this._expandedMap = {}
      const list = Array.isArray(this.properties.nodes) ? this.properties.nodes : []
      if (!this._initialized && list.length > 0) {
        this._initialized = true
        if (this.properties.defaultExpandAll) {
          collectAllExpandableKeys(list, this._expandedMap)
        } else if (list[0] && Array.isArray(list[0].children) && list[0].children.length > 0) {
          this._expandedMap[list[0].key] = true
        }
      }
      const flatNodes = flattenNodes(list, this._expandedMap, 0, [])
      this.setData({ flatNodes })
    },

    onRowTap(e) {
      const { key, hasChildren } = e.currentTarget.dataset
      if (!key) return
      if (hasChildren) {
        const nextExpanded = !this._expandedMap[key]
        this._expandedMap[key] = nextExpanded
        const flatNodes = flattenNodes(this.properties.nodes, this._expandedMap, 0, [])
        this.setData({ flatNodes, activeKey: key })
        this.triggerEvent('toggle', { key, expanded: nextExpanded })
        this.triggerEvent('select', { key })
      } else {
        this.setData({ activeKey: key })
        this.triggerEvent('select', { key })
      }
    },
  },
})
