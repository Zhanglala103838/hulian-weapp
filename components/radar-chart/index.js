// components/radar-chart/index.js — 零 Canvas 矢量多维雷达图（SVG Data-URI，Skyline + WebView 通用）
//
// 纯 JS 计算 N 边形网格、轴辐射线、外圈虚线轮廓、数据多边形、顶点圆点与自适应左右对齐标签，编译为 data:image/svg+xml 交由 <image> 渲染。
function escapeXml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function normalizeSize(val) {
  if (val === undefined || val === null || val === '') return '360rpx'
  const s = String(val).trim()
  return /^\d+(\.\d+)?$/.test(s) ? `${s}rpx` : s
}

function buildRadarSvgDataUri({
  indicators = [],
  levels = 2,
  max = 100,
  floorRatio = 0,
  outerDashed = false,
  showDots = false,
  strokeColor = '#2f5ce0',
  fillColor = 'rgba(47, 92, 224, 0.24)',
  gridColor = 'rgba(47, 92, 224, 0.16)',
  outlineColor = '',
  axisColor = 'rgba(47, 92, 224, 0.12)',
  labelColor = '#6e6e73',
  showLabels = true,
  showValues = false,
  fontSize = 10,
}) {
  const n = Array.isArray(indicators) ? indicators.length : 0
  if (n < 3) return ''

  const vw = showLabels ? 240 : 200
  const vh = 200
  const cx = vw / 2
  const cy = vh / 2
  const radius = showLabels ? 70 : 88
  const labelRadius = showLabels ? 82 : 88
  const ringCount = Math.max(1, Math.min(6, Number(levels) || 2))
  const defaultMax = Number(max) > 0 ? Number(max) : 100
  const floor = Math.max(0, Math.min(0.4, Number(floorRatio) || 0))

  const angleAt = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n
  const coordsAt = (i, r) => {
    const a = angleAt(i)
    return {
      x: cx + r * Math.cos(a),
      y: cy + r * Math.sin(a),
    }
  }
  const pointAt = (i, r) => {
    const pt = coordsAt(i, r)
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
  }

  let parts = ''
  // 1. 同心多边形网格环
  for (let lv = ringCount; lv >= 1; lv--) {
    const r = (radius * lv) / ringCount
    const pts = []
    for (let i = 0; i < n; i++) pts.push(pointAt(i, r))
    const isOuterDash = outerDashed && lv === ringCount
    const ringStroke = isOuterDash && outlineColor ? outlineColor : gridColor
    parts += `<polygon points="${pts.join(' ')}" fill="none" stroke="${escapeXml(ringStroke)}" stroke-width="1"${isOuterDash ? ' stroke-dasharray="3 3"' : ''}/>`
  }

  // 2. 轴辐射线
  for (let i = 0; i < n; i++) {
    const [tx, ty] = pointAt(i, radius).split(',')
    parts += `<line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="${escapeXml(axisColor)}" stroke-width="1"/>`
  }

  // 3. 数据多边形 + 可选顶点圆点
  const dataPts = []
  const dotCoords = []
  for (let i = 0; i < n; i++) {
    const item = indicators[i] || {}
    const itemMax = Number(item.max) > 0 ? Number(item.max) : defaultMax
    const rawVal = Number(item.value !== undefined ? item.value : item.score) || 0
    const rawRatio = Math.max(0, Math.min(1, rawVal / itemMax))
    const ratio = floor > 0 ? floor + rawRatio * (1 - floor) : rawRatio
    const pt = coordsAt(i, radius * ratio)
    dataPts.push(`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    dotCoords.push(pt)
  }
  parts += `<polygon points="${dataPts.join(' ')}" fill="${escapeXml(fillColor)}" stroke="${escapeXml(strokeColor)}" stroke-width="1.8"/>`

  if (showDots) {
    for (let i = 0; i < dotCoords.length; i++) {
      const pt = dotCoords[i]
      parts += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="2.6" fill="${escapeXml(strokeColor)}"/>`
    }
  }

  // 4. 维度标签（按方位自动切换 start / middle / end，防止左右多字中文标签被裁剪或压住图形）
  if (showLabels) {
    for (let i = 0; i < n; i++) {
      const item = indicators[i] || {}
      const pt = coordsAt(i, labelRadius)
      const dx = pt.x - cx
      const anchor = Math.abs(dx) < 6 ? 'middle' : dx > 0 ? 'start' : 'end'
      const rawScore = item.value !== undefined ? item.value : item.score
      const text = showValues && rawScore !== undefined ? `${item.label || ''} ${rawScore}` : (item.label || '')
      if (text) {
        const ly = (pt.y + (Number(fontSize) || 10) * 0.35).toFixed(1)
        parts += `<text x="${pt.x.toFixed(1)}" y="${ly}" fill="${escapeXml(labelColor)}" font-family="sans-serif" font-weight="600" font-size="${Number(fontSize) || 10}" text-anchor="${anchor}">${escapeXml(text)}</text>`
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}">${parts}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

Component({
  externalClasses: ['custom-class'],
  properties: {
    // [{ label: '速度', value: 75, max?: 100 }, ...]（至少 3 项；兼容 { label, score, max }）
    indicators: { type: Array, value: [] },
    // indicators 的别名（兼容 dims 写法）
    dims: { type: Array, value: [] },
    size: { type: String, value: '360rpx' },
    levels: { type: Number, value: 2 },
    max: { type: Number, value: 100 },
    // 0 分维度保留的最小半径比例（0~0.4，如 0.12 防止单维得分时多边形退化为线段）
    floorRatio: { type: Number, value: 0 },
    outerDashed: { type: Boolean, value: false },
    showDots: { type: Boolean, value: false },
    strokeColor: { type: String, value: '#2f5ce0' },
    fillColor: { type: String, value: 'rgba(47, 92, 224, 0.24)' },
    gridColor: { type: String, value: 'rgba(47, 92, 224, 0.16)' },
    outlineColor: { type: String, value: '' },
    axisColor: { type: String, value: 'rgba(47, 92, 224, 0.12)' },
    labelColor: { type: String, value: '#6e6e73' },
    showLabels: { type: Boolean, value: true },
    showValues: { type: Boolean, value: false },
    labelFontSize: { type: Number, value: 10 },
  },

  data: {
    svgUrl: '',
    sizeStr: '360rpx',
  },

  observers: {
    'indicators, dims, size, levels, max, floorRatio, outerDashed, showDots, strokeColor, fillColor, gridColor, outlineColor, axisColor, labelColor, showLabels, showValues, labelFontSize'() {
      this._renderSvg()
    },
  },

  lifetimes: {
    attached() {
      this._renderSvg()
    },
  },

  methods: {
    _renderSvg() {
      const p = this.properties
      const list = Array.isArray(p.indicators) && p.indicators.length > 0 ? p.indicators : p.dims
      this.setData({
        sizeStr: normalizeSize(p.size),
        svgUrl: buildRadarSvgDataUri({
          indicators: list,
          levels: p.levels,
          max: p.max,
          floorRatio: p.floorRatio,
          outerDashed: p.outerDashed,
          showDots: p.showDots,
          strokeColor: p.strokeColor,
          fillColor: p.fillColor,
          gridColor: p.gridColor,
          outlineColor: p.outlineColor,
          axisColor: p.axisColor,
          labelColor: p.labelColor,
          showLabels: p.showLabels,
          showValues: p.showValues,
          fontSize: p.labelFontSize,
        }),
      })
    },
  },
})
