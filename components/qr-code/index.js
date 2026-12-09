// components/qr-code/index.js — 零 Canvas 矢量二维码展示器（基于 utils/qrcode 矩阵转 SVG Data-URI，Skyline + WebView 通用）
const QRCode = require('../../utils/qrcode')

function normalizeSize(val) {
  if (val === undefined || val === null || val === '') return '320rpx'
  const s = String(val).trim()
  return /^\d+(\.\d+)?$/.test(s) ? `${s}rpx` : s
}

Component({
  options: { multipleSlots: true },
  externalClasses: ['custom-class', 'badge-class'],

  properties: {
    // 要编码的文本 / URL
    text: { type: String, value: '' },
    // 渲染尺寸（rpx 或带单位字符串）
    size: { type: String, value: '320rpx' },
    // 'L' | 'M' | 'Q' | 'H'
    correctLevel: { type: String, value: 'M' },
    // 二维码静区模块数（建议 1~4）
    margin: { type: Number, value: 2 },
    // 前景深色与背景浅色（SVG 内字面色值）
    colorDark: { type: String, value: '#1d1d1f' },
    colorLight: { type: String, value: '#ffffff' },
    // 中心徽标文字（如编号/首字，带中心徽标时自动提高容错率至 H）
    badgeText: { type: String, value: '' },
    badgeBgColor: { type: String, value: '' },
    badgeTextColor: { type: String, value: '' },
  },

  data: {
    svgUrl: '',
    sizeStr: '320rpx',
  },

  observers: {
    'text, size, correctLevel, margin, colorDark, colorLight, badgeText'() {
      this._renderQr()
    },
  },

  lifetimes: {
    attached() {
      this._renderQr()
    },
  },

  methods: {
    _renderQr() {
      const p = this.properties
      const sizeStr = normalizeSize(p.size)
      if (!p.text) {
        this.setData({ sizeStr, svgUrl: '' })
        return
      }
      const level = p.badgeText && p.correctLevel === 'M' ? 'H' : p.correctLevel
      try {
        const svgUrl = QRCode.toSvgDataUri(p.text, {
          correctLevel: level,
          margin: p.margin,
          colorDark: p.colorDark,
          colorLight: p.colorLight,
        })
        this.setData({ sizeStr, svgUrl })
      } catch (e) {
        this.setData({ sizeStr, svgUrl: '' })
      }
    },

    onTap() {
      this.triggerEvent('tap', { text: this.properties.text, svgUrl: this.data.svgUrl })
    },
  },
})
