// behaviors/demoFocus.js — 为类目演示页提供单组件专属展示模式（?comp=<name>）
function applyOptions(ctx, options) {
  const opts = options || ctx.options || {}
  const comp = opts.comp ? decodeURIComponent(opts.comp).trim() : ''
  const desc = opts.desc ? decodeURIComponent(opts.desc).trim() : ''
  if (comp && comp !== ctx.data.focusComp) {
    ctx.setData({ focusComp: comp, focusDesc: desc })
  }
}

export const demoFocusBehavior = Behavior({
  data: {
    focusComp: '',
    focusDesc: '',
  },

  lifetimes: {
    attached() {
      applyOptions(this, this.options)
    },
    ready() {
      applyOptions(this, this.options)
    },
  },

  methods: {
    onLoad(options) {
      applyOptions(this, options)
    },
  },
})
