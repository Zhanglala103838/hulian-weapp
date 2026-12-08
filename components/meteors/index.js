// components/meteors/index.js — 轻量流星雨背景容器（count, radius）
function buildMeteors(count) {
  const n = Math.max(1, Math.min(16, Number(count) || 6))
  const list = []
  for (let i = 0; i < n; i++) {
    const left = Math.round(((i + 0.5) / n) * 105 - 5)
    const top = Math.round(((i * 37) % 42) - 18)
    const delay = Number(((i * 0.65) % 3.6).toFixed(2))
    const duration = Number((2.2 + ((i * 7) % 5) * 0.45).toFixed(2))
    const width = 96 + ((i * 23) % 64)
    list.push({ id: i, left, top, delay, duration, width })
  }
  return list
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    count: { type: Number, value: 6 },
    radius: { type: String, value: 'lg' },
    customStyle: { type: String, value: '' },
  },
  data: {
    meteors: buildMeteors(6),
  },
  observers: {
    count(val) {
      this.setData({ meteors: buildMeteors(val) })
    },
  },
})
