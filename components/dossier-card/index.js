// components/dossier-card/index.js — AI 结构化情报/案卷摘要卡
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '' },
    tag: { type: String, value: '' },
    summary: { type: String, value: '' },
    // [{ label, value }]
    metrics: { type: Array, value: [] },
    // [{ label, value }]
    items: { type: Array, value: [] },
  },
})
