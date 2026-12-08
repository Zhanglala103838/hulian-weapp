// components/artifact-card/index.js — AI 工件卡片（code / doc / chart / preview）
const TYPE_META = {
  code: { icon: '</>', label: '代码' },
  doc: { icon: '≡', label: '文档' },
  chart: { icon: '◔', label: '图表' },
  preview: { icon: '◈', label: '预览' },
}

Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    title: { type: String, value: '' },
    // 'code' | 'doc' | 'chart' | 'preview'
    type: { type: String, value: 'doc' },
    subtitle: { type: String, value: '' },
    badge: { type: String, value: '' },
  },

  data: {
    typeIcon: '≡',
    typeLabel: '文档',
  },

  observers: {
    type(val) {
      const meta = TYPE_META[val] || TYPE_META.doc
      this.setData({ typeIcon: meta.icon, typeLabel: meta.label })
    },
  },

  lifetimes: {
    attached() {
      const meta = TYPE_META[this.data.type] || TYPE_META.doc
      this.setData({ typeIcon: meta.icon, typeLabel: meta.label })
    },
  },

  methods: {
    onOpenTap() {
      this.triggerEvent('open', {
        title: this.data.title,
        type: this.data.type,
        subtitle: this.data.subtitle,
      })
    },
  },
})
