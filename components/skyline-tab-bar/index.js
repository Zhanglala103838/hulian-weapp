// components/skyline-tab-bar/index.js — Skyline 页内自绘底部 tabbar
//
// 背景：Skyline 渲染下，微信框架的自定义 tabBar（app.json tabBar.custom + custom-tab-bar/ 目录）三坑真机不可用：
//   ① 定位——Skyline 不自动把组件 fixed 到底部，组件根节点无 position 就按文档流「瓢到顶部」
//   ② 变量——组件内读不到 page{} 定义的 var(--token)（styleIsolation 不穿透变量继承）→ 背景/颜色丢失
//   ③ 事件——框架 custom-tab-bar 的 change/点击真机不触发（开发者工具正常）
// 故弃框架机制，页内自绘。详见 skill wechat-skyline-custom-tab-bar-unreliable-self-draw。
//
// ⚠ Skyline 真机行为（root-portal fixed 生效 / base64 off/on 切换 / 点击触发）随下游 Skyline 项目实机验，
//   base 是 WebView demo 只验渲染；参见 yh-football docs/skyline-design-gate.md #5「custom-tab-bar 不闪烁」。
// 无业务：tab 列表 / 图标 / 颜色全走 property，页面各自传入；组件只渲染 + 抛 change。
// 导航解耦（与 virtual-tab-bar 一致）：组件只 triggerEvent('change')，页面在 handler 里 wx.switchTab。
// Skyline 页面用法（每 tab 页静态传 selected）：
//   <skyline-tab-bar list="{{tabs}}" selected="{{0}}" bind:change="onTab" />
//   onTab(e){ const { index, path } = e.detail; if (index === 0) return; wx.switchTab({ url: path }) }
Component({
  options: { multipleSlots: true },

  properties: {
    // [{ text, path, iconOff, iconOn }]
    // ★ Skyline 下 base64 图标不能 currentColor 动态变色 → 每图标出 off/on 两份（非选中/选中色）
    list: { type: Array, value: [] },
    // 当前选中索引（受控，各 tab 页静态传入自身索引）
    selected: { type: Number, value: 0 },
    // ★ Skyline 组件读不到 page 的 var(--token)，颜色一律「字面值」经 property 传入（默认微信绿系中性色，页面可覆盖）
    bgColor: { type: String, value: '#FFFFFF' },
    borderColor: { type: String, value: '#EDEDED' },
    activeColor: { type: String, value: '#07C160' },
    inactiveColor: { type: String, value: '#7A7E83' },
  },

  methods: {
    onTabTap(e) {
      const index = Number(e.currentTarget.dataset.index)
      const item = this.data.list[index]
      if (!item) return
      // 导航交给页面：switchTab 目标须是 tabBar.list 里的页；页面 handler 自行 guard 当前 tab 不重复跳
      this.triggerEvent('change', { index, path: item.path || '', item })
    },
  },
})
