// components/slider-field/index.js — 语义滑块（基于原生 slider）
Component({
  properties: {
    label: { type: String, value: '' },
    value: { type: Number, value: 0 },
    min: { type: Number, value: 0 },
    max: { type: Number, value: 100 },
    step: { type: Number, value: 1 },
    showValue: { type: Boolean, value: true },
    unit: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
  },

  data: {
    innerValue: 0,
  },

  observers: {
    value(val) {
      this.setData({ innerValue: Number(val) || 0 })
    },
  },

  lifetimes: {
    attached() {
      this.setData({ innerValue: Number(this.properties.value) || 0 })
    },
  },

  methods: {
    onChanging(e) {
      const value = e.detail.value
      this.setData({ innerValue: value })
      this.triggerEvent('changing', { value })
    },

    onChange(e) {
      const value = e.detail.value
      this.setData({ innerValue: value, value })
      this.triggerEvent('change', { value })
    },
  },
})
