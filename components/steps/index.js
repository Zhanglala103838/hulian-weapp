// components/steps/index.js — 步骤条（horizontal / vertical）
Component({
  properties: {
    // 步骤列表：[{ title, desc, status }] status 可选 'wait'|'process'|'finish'|'error'
    items: {
      type: Array,
      value: [],
      observer() {
        this._computeSteps()
      },
    },
    current: {
      type: Number,
      value: 0,
      observer() {
        this._computeSteps()
      },
    },
    // 'horizontal' | 'vertical'
    direction: {
      type: String,
      value: 'horizontal',
    },
    clickable: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    computedItems: [],
  },

  lifetimes: {
    attached() {
      this._computeSteps()
    },
  },

  methods: {
    _computeSteps() {
      const items = this.properties.items || []
      const current = Number(this.properties.current) || 0
      const computedItems = items.map((item, idx) => {
        let status = item.status
        if (!status) {
          if (idx < current) status = 'finish'
          else if (idx === current) status = 'process'
          else status = 'wait'
        }
        return {
          title: item.title || '',
          desc: item.desc || '',
          status,
          number: idx + 1,
          isFirst: idx === 0,
          isLast: idx === items.length - 1,
        }
      })
      this.setData({ computedItems })
    },

    onStepTap(e) {
      if (!this.properties.clickable) return
      const idx = Number(e.currentTarget.dataset.index)
      const items = this.properties.items || []
      if (idx < 0 || idx >= items.length) return
      this.triggerEvent('change', {
        current: idx,
        item: items[idx],
      })
    },
  },
})
