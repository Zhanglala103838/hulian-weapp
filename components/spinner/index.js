// components/spinner/index.js — 纯 CSS 加载器与容器遮罩（ring / dots / bars，支持语义尺寸与自定义尺寸/颜色）
const PRESET_SIZES = new Set(['sm', 'md', 'lg'])

function resolveCustomSize(size) {
  if (size === undefined || size === null || size === '') return ''
  const str = String(size).trim()
  if (PRESET_SIZES.has(str)) return ''
  return /^\d+(\.\d+)?$/.test(str) ? `${str}px` : str
}

Component({
  properties: {
    type: { type: String, value: 'ring' },
    size: { type: String, optionalTypes: [Number], value: 'md' },
    color: { type: String, value: '' },
    vertical: { type: Boolean, value: true },
    text: { type: String, value: '' },
    overlay: { type: Boolean, value: false },
  },
  data: {
    presetSize: 'md',
    customDim: '',
  },
  observers: {
    size(val) {
      this._syncSize(val)
    },
  },
  lifetimes: {
    attached() {
      this._syncSize(this.properties.size)
    },
  },
  methods: {
    _syncSize(val) {
      const customDim = resolveCustomSize(val)
      this.setData({
        presetSize: customDim ? 'md' : (String(val || 'md').trim() || 'md'),
        customDim,
      })
    },
  },
})
