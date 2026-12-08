// progress-timeline 纵向步骤进度时间线
//   done / active 双态圆点 + 连接线染色 + 当前步图标，物流 / 审核 / 提现等流程通用。
//   数据完全 props 注入，无业务耦合。
//
// 状态派生（以 current 为界，0-based）：
//   index <  current  → done   （已完成，圆点填充 + 连接线染色）
//   index === current → active  （进行中，放大圆点 + 图标）
//   index >  current  → pending （未开始，灰点 + 灰线）
//   全部完成：传 current = steps.length（所有步 done，无 active）
//
// 交互：点击某一步 triggerEvent('steptap', { index, step })

Component({
  properties: {
    // 步骤数组：[{ label, desc }]，desc 可空
    steps: { type: Array, value: [] },
    // 当前进行中的步骤索引（0-based）；传 steps.length 表示全部完成
    current: { type: Number, value: 0 },
    // active 圆点内图标名（x-icon 名），审核/物流可换 checked/logistics 等
    activeIcon: { type: String, value: 'clock-o' },
    // active 圆点图标颜色（默认取卡片底色 token，在主色圆点上呈白）
    activeIconColor: { type: String, value: 'var(--color-bg-card)' },
  },
  data: {
    _list: [],
  },
  observers: {
    'steps, current': function (steps, current) {
      this._normalize(steps, current)
    },
  },
  lifetimes: {
    attached() {
      this._normalize(this.data.steps, this.data.current)
    },
  },
  methods: {
    _normalize(steps, current) {
      const arr = Array.isArray(steps) ? steps : []
      const cur = Number(current) || 0
      const last = arr.length - 1
      const _list = arr.map((it, i) => {
        const state = i < cur ? 'done' : i === cur ? 'active' : 'pending'
        return {
          label: (it && it.label) || '',
          desc: (it && it.desc) || '',
          state,
          // 本步下方连接线：本步已完成时染色
          lineDone: i < cur,
          last: i === last,
        }
      })
      this.setData({ _list })
    },
    onStepTap(e) {
      const index = e.currentTarget.dataset.index
      this.triggerEvent('steptap', { index, step: this.data.steps[index] })
    },
  },
})
