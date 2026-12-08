// components/accent-scope/index.js — 局部换色作用域容器（源自 Hulian UI AccentScope）
// 通过预设或自定义主色，在不修改全局主题的情况下局部覆盖 --color-primary 语义色族
const PRESETS = {
  blue: { primary: '#2f5ce0', soft: '#eef3fd', border: '#c7d7fa', hover: '#254cc2' },
  emerald: { primary: '#0d9488', soft: '#f0fdfa', border: '#99f6e4', hover: '#0f766e' },
  violet: { primary: '#7c3aed', soft: '#f5f3ff', border: '#ddd6fe', hover: '#6d28d9' },
  coral: { primary: '#e11d48', soft: '#fff1f2', border: '#fecdd3', hover: '#be123c' },
  amber: { primary: '#d97706', soft: '#fffbeb', border: '#fde68a', hover: '#b45309' },
  champagne: { primary: '#9a7448', soft: '#f7f3ed', border: '#e3d5c3', hover: '#7f5e39' },
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'blue' | 'emerald' | 'violet' | 'coral' | 'amber' | 'champagne'
    preset: { type: String, value: '' },
    // 自定义主色（优先级高于 preset）
    primary: { type: String, value: '' },
    soft: { type: String, value: '' },
    border: { type: String, value: '' },
  },
  data: {
    scopeStyle: '',
  },
  observers: {
    'preset, primary, soft, border': function (preset, primary, soft, border) {
      const p = PRESETS[preset] || null
      const vars = []
      const cPrimary = primary || (p && p.primary)
      const cSoft = soft || (p && p.soft)
      const cBorder = border || (p && p.border)
      const cHover = p && p.hover
      if (cPrimary) vars.push(`--color-primary: ${cPrimary}`)
      if (cSoft) vars.push(`--color-primary-soft: ${cSoft}`)
      if (cBorder) vars.push(`--color-primary-border: ${cBorder}`)
      if (cHover) vars.push(`--color-primary-hover: ${cHover}`)
      this.setData({ scopeStyle: vars.join('; ') })
    },
  },
})
