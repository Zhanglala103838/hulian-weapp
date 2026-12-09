// components/role-nav-bar/index.js
// 角色工作台顶栏：状态栏占位自适应 + 端名 title + 昵称 + right/extra 双 slot
Component({
  options: {
    multipleSlots: true
  },

  /**
   * 组件的属性列表（对外契约以此为准）
   */
  properties: {
    // 端名 / 标题
    title: {
      type: String,
      value: '工作台'
    },
    // 用户昵称（外部注入）
    nickname: {
      type: String,
      value: ''
    },
    // 昵称缺省占位（nickname 为空时显示）
    defaultNickname: {
      type: String,
      value: '用户'
    },
    // 是否显示右侧插槽
    showRight: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    statusBarHeight: 20,
    capsulePadRight: 96,
    displayName: ''
  },

  /**
   * 组件生命周期
   */
  lifetimes: {
    attached() {
      // 状态栏高度与右侧胶囊避让自算，适配刘海屏 / 灵动岛 / navigationStyle: custom
      try {
        const win = wx.getWindowInfo()
        const statusBarHeight = (win && win.statusBarHeight) || 20
        let capsulePadRight = 96
        if (wx.getMenuButtonBoundingClientRect) {
          const menu = wx.getMenuButtonBoundingClientRect()
          if (win && win.windowWidth && menu && menu.left) {
            capsulePadRight = Math.max(88, win.windowWidth - menu.left + 8)
          }
        }
        this.setData({ statusBarHeight, capsulePadRight })
      } catch (e) {}
    }
  },

  /**
   * 属性联动：昵称为空则回落到缺省占位
   */
  observers: {
    'nickname, defaultNickname': function (nickname, defaultNickname) {
      this.setData({ displayName: nickname || defaultNickname });
    }
  }
})
