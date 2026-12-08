// components/checkbox/index.js — 复选框（支持半选态、方形/圆形与描述文案）
Component({
  properties: {
    checked: { type: Boolean, value: false },
    label: { type: String, value: '' },
    desc: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
    indeterminate: { type: Boolean, value: false },
    shape: { type: String, value: 'square' }, // square | round
  },

  methods: {
    onToggle() {
      if (this.properties.disabled) return
      const next = this.properties.indeterminate ? true : !this.properties.checked
      this.setData({ checked: next, indeterminate: false })
      this.triggerEvent('change', { checked: next })
    },
  },
})
