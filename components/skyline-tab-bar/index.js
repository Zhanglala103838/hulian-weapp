// components/skyline-tab-bar/index.js — Skyline 页内自绘底部导航栏
//
// 背景：Skyline 渲染下，微信框架的自定义 tabBar（app.json tabBar.custom + custom-tab-bar/ 目录）三坑真机不可用：
//   ① 定位——Skyline 不自动把组件 fixed 到底部，组件根节点无 position 就按文档流「瓢到顶部」
//   ② 变量——组件内读不到 page{} 定义的 var(--token)（styleIsolation 不穿透变量继承）→ 背景/颜色丢失
//   ③ 事件——框架 custom-tab-bar 的 change/点击真机不触发（开发者工具正常）
// 故弃框架机制，页内自绘（<root-portal> + fixed + 字面色值）。
// 支持双模图标：既可传 { iconOff, iconOn }（或 { off, on }）base64/图片地址，也可传 { icon, activeIcon } HulianUI 图标名。
Component({
  options: { multipleSlots: true },
  externalClasses: ['custom-class', 'item-class', 'label-class'],

  properties: {
    // [{ key?, text, path, iconOff?, iconOn?, off?, on?, icon?, activeIcon?, badge?, dot? }]
    list: { type: Array, value: [] },
    // 当前选中索引（受控，各 tab 页静态传入自身索引，从根源杜绝跨页闪烁）
    selected: { type: Number, value: 0 },
    // 是否显示（弹窗打开时可置 false 临时隐藏底栏）
    show: { type: Boolean, value: true },
    // ★ Skyline <root-portal> 读不到 page 的 var(--token)，颜色一律通过字面量 property 传入
    bgColor: { type: String, value: '#FFFFFF' },
    borderColor: { type: String, value: '#EDEDED' },
    activeColor: { type: String, value: '#07C160' },
    inactiveColor: { type: String, value: '#7A7E83' },
    badgeBgColor: { type: String, value: '#FA5151' },
    badgeTextColor: { type: String, value: '#FFFFFF' },
    // 尺寸与排版定制（满足不同品牌设计稿 1:1 复刻，无需下游二次 fork）
    height: { type: String, value: '100rpx' },
    iconSize: { type: String, value: '44rpx' },
    gap: { type: String, value: '6rpx' },
    fontSize: { type: String, value: '20rpx' },
    fontWeight: { type: String, value: '500' },
    letterSpacing: { type: String, value: '0' },
    fontFamily: { type: String, value: '' },
    // 顶部激活指示条定制（showIndicator=false 可关闭）
    showIndicator: { type: Boolean, value: true },
    indicatorWidth: { type: String, value: '40rpx' },
    indicatorHeight: { type: String, value: '6rpx' },
    indicatorRadius: { type: String, value: '3rpx' },
    // 是否显示顶边微阴影（扁平纸质设计稿可传 false）
    shadow: { type: Boolean, value: true },
    // 是否自动执行 wx.switchTab（开启后当前 tab 重复点击自动防重，无需每页手写 onTab）
    autoSwitch: { type: Boolean, value: false },
  },

  methods: {
    onTabTap(e) {
      const index = Number(e.currentTarget.dataset.index)
      const item = this.data.list[index]
      if (!item) return
      this.triggerEvent('change', { index, path: item.path || '', item })
      if (this.properties.autoSwitch && item.path) {
        const cur = this.data.list[this.properties.selected]
        if (index === this.properties.selected || (cur && cur.path === item.path)) return
        wx.switchTab({
          url: item.path,
          fail: () => wx.reLaunch({ url: item.path }),
        })
      }
    },
  },
})
