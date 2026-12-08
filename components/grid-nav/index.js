// components/grid-nav/index.js — 宫格导航
// omix → 纯 props；点击不再内嵌 navigateTo，改事件化 bind:itemtap 回传 { item, index }
// items 外部传入 [{ icon, label, url, badge }]，icon 既可为 x-icon 名，也可为图片地址（自动识别）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    // 宫格数据：[{ icon, label, url, badge }]
    items: {
      type: Array,
      value: [],
      observer() {
        this.normalize()
      },
    },
    // 每行列数
    columns: {
      type: Number,
      value: 4,
    },
    // 可选分组标题
    title: {
      type: String,
      value: '',
    },
  },

  data: {
    list: [],
  },

  lifetimes: {
    attached() {
      this.normalize()
    },
  },

  methods: {
    // 预处理：判断 icon 是图片地址还是 x-icon 图标名
    normalize() {
      const urlReg = /^(https?:|\/\/|\/|data:)/i
      const extReg = /\.(png|jpe?g|gif|webp|svg)(\?|$)/i
      const list = (this.data.items || []).map((it) => {
        const icon = it.icon || ''
        return Object.assign({}, it, {
          isImage: urlReg.test(icon) || extReg.test(icon),
        })
      })
      this.setData({ list })
    },

    onItemTap(e) {
      const { index } = e.currentTarget.dataset
      const item = this.data.list[index]
      this.triggerEvent('itemtap', { item, index })
    },
  },
})
