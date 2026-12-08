// components/input-otp/index.js — 验证码 / PIN 格子输入框（隐藏原生 input 驱动）
Component({
  properties: {
    length: { type: Number, value: 6 },
    value: { type: String, value: '' },
    mask: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    type: { type: String, value: 'number' },
  },

  data: {
    focused: false,
    innerValue: '',
    cells: [],
  },

  observers: {
    'value, length, mask'() {
      this._syncCells(this.properties.value, this.data.focused)
    },
  },

  lifetimes: {
    attached() {
      this._syncCells(this.properties.value, false)
    },
  },

  methods: {
    _syncCells(raw, focused) {
      const len = Math.max(1, Number(this.properties.length) || 6)
      const str = String(raw || '').slice(0, len)
      const mask = Boolean(this.properties.mask)
      const activeIdx = focused ? Math.min(str.length, len - 1) : -1
      const cells = []
      for (let i = 0; i < len; i += 1) {
        const ch = str[i] || ''
        cells.push({
          index: i,
          filled: ch !== '',
          display: ch ? (mask ? '•' : ch) : '',
          active: focused && i === activeIdx,
          showCursor: focused && i === str.length,
        })
      }
      this.setData({ innerValue: str, cells })
    },

    onTapBox() {
      if (this.properties.disabled) return
      this.setData({ focused: true })
      this._syncCells(this.data.innerValue, true)
    },

    onFocus() {
      this.setData({ focused: true })
      this._syncCells(this.data.innerValue, true)
    },

    onBlur() {
      this.setData({ focused: false })
      this._syncCells(this.data.innerValue, false)
    },

    onInput(e) {
      if (this.properties.disabled) return
      const len = Math.max(1, Number(this.properties.length) || 6)
      const val = String(e.detail.value || '').slice(0, len)
      this.setData({ value: val })
      this._syncCells(val, true)
      this.triggerEvent('change', { value: val })
      if (val.length === len) {
        this.triggerEvent('complete', { value: val })
      }
    },
  },
})
