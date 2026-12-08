// components/toggle-button/index.js — 切换态按钮（按下/未按下双态切换）
Component({
  properties: {
    pressed: { type: Boolean, value: false },
    label: { type: String, value: '' },
    icon: { type: String, value: '' },
    variant: { type: String, value: 'soft' }, // soft | outline
    size: { type: String, value: 'md' }, // sm | md
    disabled: { type: Boolean, value: false },
  },

  methods: {
    onToggle() {
      if (this.properties.disabled) return
      const next = !this.properties.pressed
      this.setData({ pressed: next })
      this.triggerEvent('change', { pressed: next })
    },
  },
})
