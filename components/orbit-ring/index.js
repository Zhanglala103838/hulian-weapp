// components/orbit-ring/index.js — 轨道环绕动效展示器（items, radius, duration）
function buildNodes(items) {
  const list = Array.isArray(items) ? items : []
  const total = list.length
  if (!total) return []
  return list.map((label, idx) => ({
    id: idx,
    label: String(label),
    angle: Math.round((360 / total) * idx),
  }))
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    items: { type: Array, value: [] },
    radius: { type: Number, value: 90 },
    duration: { type: Number, value: 12 },
    customStyle: { type: String, value: '' },
  },
  data: {
    nodes: [],
    stageSize: 276,
    trackSize: 180,
  },
  observers: {
    'items, radius'(items, radius) {
      const r = Math.max(48, Number(radius) || 90)
      this.setData({
        nodes: buildNodes(items),
        trackSize: r * 2,
        stageSize: r * 2 + 96,
      })
    },
  },
  lifetimes: {
    attached() {
      const r = Math.max(48, Number(this.data.radius) || 90)
      this.setData({
        nodes: buildNodes(this.data.items),
        trackSize: r * 2,
        stageSize: r * 2 + 96,
      })
    },
  },
})
