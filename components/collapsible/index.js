// components/collapsible/index.js — 单项折叠展开容器
Component({
  properties: {
    title: {
      type: String,
      value: '',
    },
    subtitle: {
      type: String,
      value: '',
    },
    // 受控展开态；传 null 则由 defaultOpen 初始化内部状态
    open: {
      type: null,
      optionalTypes: [Boolean],
      value: null,
      observer(val) {
        if (typeof val === 'boolean') {
          this.setData({ isOpen: val })
        }
      },
    },
    defaultOpen: {
      type: Boolean,
      value: false,
    },
    disabled: {
      type: Boolean,
      value: false,
    },
    bordered: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    isOpen: false,
  },

  lifetimes: {
    attached() {
      const initial = typeof this.properties.open === 'boolean'
        ? this.properties.open
        : Boolean(this.properties.defaultOpen)
      this.setData({ isOpen: initial })
    },
  },

  methods: {
    onToggle() {
      if (this.properties.disabled) return
      const nextOpen = !this.data.isOpen
      if (typeof this.properties.open !== 'boolean') {
        this.setData({ isOpen: nextOpen })
      }
      this.triggerEvent('change', { open: nextOpen })
    },
  },
})
