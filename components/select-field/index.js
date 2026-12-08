// components/select-field/index.js — 原生选择器输入行（selector / date / time）
Component({
  properties: {
    mode: { type: String, value: 'selector' }, // selector | date | time
    label: { type: String, value: '' },
    options: { type: Array, value: [] },
    value: {
      type: String,
      optionalTypes: [Number],
      value: '',
    },
    placeholder: { type: String, value: '请选择' },
    error: { type: String, value: '' },
    required: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    start: { type: String, value: '' },
    end: { type: String, value: '' },
  },

  data: {
    rangeLabels: [],
    pickerIndex: 0,
    displayText: '',
  },

  observers: {
    'mode, options, value'() {
      this._syncDisplay()
    },
  },

  lifetimes: {
    attached() {
      this._syncDisplay()
    },
  },

  methods: {
    _normalizeOptions() {
      const list = Array.isArray(this.properties.options) ? this.properties.options : []
      return list.map((item) => {
        if (item && typeof item === 'object') {
          return { label: String(item.label ?? item.value ?? ''), value: item.value, raw: item }
        }
        return { label: String(item), value: item, raw: item }
      })
    },

    _syncDisplay() {
      const { mode, value } = this.properties
      if (mode === 'selector') {
        const normalized = this._normalizeOptions()
        const rangeLabels = normalized.map((i) => i.label)
        const idx = normalized.findIndex((i) => i.value === value)
        this.setData({
          rangeLabels,
          pickerIndex: idx >= 0 ? idx : 0,
          displayText: idx >= 0 ? normalized[idx].label : '',
        })
      } else {
        this.setData({
          displayText: value ? String(value) : '',
        })
      }
    },

    onSelectorChange(e) {
      if (this.properties.disabled) return
      const idx = Number(e.detail.value) || 0
      const normalized = this._normalizeOptions()
      const picked = normalized[idx]
      if (!picked) return
      this.setData({
        value: picked.value,
        pickerIndex: idx,
        displayText: picked.label,
      })
      this.triggerEvent('change', {
        value: picked.value,
        label: picked.label,
        index: idx,
        option: picked.raw,
      })
    },

    onNativeChange(e) {
      if (this.properties.disabled) return
      const value = e.detail.value
      this.setData({ value, displayText: value })
      this.triggerEvent('change', { value, label: value })
    },
  },
})
