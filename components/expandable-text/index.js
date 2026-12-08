// components/expandable-text/index.js — 长文本折叠/展开组件（text, lines, expandText, collapseText）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    lines: { type: Number, value: 3 },
    expandText: { type: String, value: '展开' },
    collapseText: { type: String, value: '收起' },
    defaultExpanded: { type: Boolean, value: false },
    customStyle: { type: String, value: '' },
  },
  data: {
    expanded: false,
    needToggle: true,
  },
  observers: {
    'text, lines'() {
      if (this._mounted) {
        this._measureOverflow()
      }
    },
  },
  lifetimes: {
    attached() {
      this._mounted = true
      this.setData({ expanded: !!this.data.defaultExpanded })
    },
    ready() {
      this._measureOverflow()
    },
    detached() {
      this._mounted = false
      if (this._measureTimer) {
        clearTimeout(this._measureTimer)
        this._measureTimer = null
      }
    },
  },
  methods: {
    _measureOverflow() {
      if (this._measureTimer) clearTimeout(this._measureTimer)
      this._measureTimer = setTimeout(() => {
        if (!this._mounted) return
        const query = this.createSelectorQuery()
        query.select('.x-expandable-measure-clamp').boundingClientRect()
        query.select('.x-expandable-measure-full').boundingClientRect()
        query.exec((res) => {
          if (!this._mounted || !Array.isArray(res)) return
          const clampRect = res[0]
          const fullRect = res[1]
          if (clampRect && fullRect && fullRect.height > 0 && clampRect.height > 0) {
            this.setData({ needToggle: fullRect.height > clampRect.height + 2 })
          }
        })
        this._measureTimer = null
      }, 40)
    },
    onToggle() {
      const next = !this.data.expanded
      this.setData({ expanded: next })
      this.triggerEvent('change', { expanded: next })
    },
  },
})
