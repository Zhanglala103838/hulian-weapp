// components/gradient-text/index.js — 动效渐变文字（gradient | aurora | shiny）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    // 'gradient' | 'aurora' | 'shiny'
    variant: { type: String, value: 'gradient' },
    // 'sm' | 'md' | 'lg' | 'xl' | '2xl'
    size: { type: String, value: 'xl' },
    // 'medium' | 'semibold' | 'bold'
    weight: { type: String, value: 'bold' },
    customStyle: { type: String, value: '' },
  },
})
