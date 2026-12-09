// components/select-popup/index.js — 底部多功能选择弹层（单选 / 多选确认 / NFKC 实时搜索避让键盘 / 可选层级深度级联）
function optionText(option) {
  if (!option || typeof option !== 'object') return ''
  return option.text !== undefined ? String(option.text) : option.label !== undefined ? String(option.label) : ''
}

Component({
  properties: {
    show: { type: Boolean, value: false },
    title: { type: String, value: '请选择' },
    description: { type: String, value: '' },
    note: { type: String, value: '' },
    options: { type: Array, value: [] },
    value: { type: null, value: '' },
    cascade: { type: Boolean, value: false },
    confirmable: { type: Boolean, value: false },
    minDepth: { type: Number, value: 0 },
    searchable: { type: Boolean, value: false },
    searchPlaceholder: { type: String, value: '搜索选项' },
    zIndex: { type: Number, value: 100 },
    emptyText: { type: String, value: '暂无可选项' },
    // 多选：value 传数组，点选只切换勾选，底部「确认选择」再回传 { values, selectedOptions }
    multiple: { type: Boolean, value: false },
    themeStyle: { type: String, value: '' },
    usePortal: { type: Boolean, value: true },
  },

  data: {
    query: '',
    visibleOptions: [],
    anchor: '',
    keyboardHeight: 0,
    confirmDisabled: true,
    picked: [],
    contentMounted: false,
    animateItems: false,
  },

  observers: {
    show(show) {
      if (show) {
        this.setData({
          query: '',
          keyboardHeight: 0,
          picked: Array.isArray(this.data.value) ? this.data.value.slice() : [],
          contentMounted: true,
          animateItems: true,
        })
        this.refreshOptions()
      } else {
        this.setData({ keyboardHeight: 0, animateItems: false })
      }
    },
    'options, value, minDepth'() {
      this.refreshOptions()
    },
  },

  methods: {
    onAfterLeave() {
      if (!this.data.show && this.data.contentMounted) {
        this.setData({ contentMounted: false, query: '' })
      }
    },

    refreshOptions() {
      const normalize = (val) => String(val || '').normalize('NFKC').toLocaleLowerCase()
      const term = normalize(this.data.query).trim()
      const pickedList = Array.isArray(this.data.picked) ? this.data.picked : []
      const isChecked = (option) =>
        this.data.multiple ? pickedList.includes(option.value) : option.value === this.data.value
      const list = Array.isArray(this.data.options) ? this.data.options : []
      const visibleOptions = list
        .map((option, index) => ({
          ...option,
          displayText: optionText(option),
          index,
          checked: isChecked(option),
        }))
        .filter(
          (option) =>
            !term ||
            normalize(option.displayText).includes(term) ||
            normalize(option.searchText).includes(term)
        )
      const selected = !term && visibleOptions.find((option) => option.checked)
      const selectedPath = this.data.cascade ? this.findSelectedPath() : null
      this.setData({
        visibleOptions,
        confirmDisabled: !selectedPath || selectedPath.length < (this.data.minDepth || 0),
        anchor: selected
          ? `select-option-${selected.index}`
          : visibleOptions.length
            ? `select-option-${visibleOptions[0].index}`
            : '',
      })
    },

    search(e) {
      const val = e && e.detail ? e.detail.value : ''
      this.setData({ query: val, anchor: '', animateItems: false }, () => this.refreshOptions())
    },

    resetSearch() {
      this.search({ detail: { value: '' } })
    },

    keyboardChange(e) {
      const h = e && e.detail ? Number(e.detail.height) : 0
      this.setData({ keyboardHeight: Math.max(0, h || 0) })
    },

    close() {
      if (this.data.searchable && typeof wx !== 'undefined' && wx.hideKeyboard) {
        wx.hideKeyboard()
      }
      this.triggerEvent('close')
    },

    select(e) {
      if (!this.data.show) return
      const option = (this.data.options || [])[e.currentTarget.dataset.index]
      if (!option || option.disabled) return
      if (this.data.multiple) {
        const cur = Array.isArray(this.data.picked) ? this.data.picked : []
        const picked = cur.includes(option.value)
          ? cur.filter((v) => v !== option.value)
          : cur.concat(option.value)
        this.setData({ picked }, () => this.refreshOptions())
        return
      }
      if (this.data.searchable && typeof wx !== 'undefined' && wx.hideKeyboard) {
        wx.hideKeyboard()
      }
      this.triggerEvent('select', { value: option.value, option, selectedOptions: [option] })
    },

    confirmMultiple() {
      if (!this.data.show || !this.data.multiple) return
      const cur = Array.isArray(this.data.picked) ? this.data.picked : []
      const selectedOptions = (this.data.options || []).filter((option) => cur.includes(option.value))
      this.triggerEvent('select', {
        values: selectedOptions.map((option) => option.value),
        selectedOptions,
      })
    },

    onCascadeChange(e) {
      if (this.data.show) this.triggerEvent('change', e.detail)
    },

    onCascadeFinish(e) {
      if (this.data.show && !this.data.confirmable) this.triggerEvent('select', e.detail)
    },

    findSelectedPath() {
      const findPath = (options) => {
        for (const option of options || []) {
          if (!option || option.disabled) continue
          if (option.value === this.data.value) return [option]
          const children = option.children && findPath(option.children)
          if (children) return [option, ...children]
        }
        return null
      }
      return findPath(this.data.options || [])
    },

    confirmSelection() {
      if (!this.data.show || !this.data.cascade || !this.data.confirmable) return
      const selectedOptions = this.findSelectedPath()
      if (selectedOptions && selectedOptions.length >= (this.data.minDepth || 0)) {
        this.triggerEvent('select', { value: this.data.value, selectedOptions })
      }
    },
  },
})
