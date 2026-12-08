// pages/demo/scaffold/index.js — 类目：页面级 · utils/pageScaffold helper 活示例
// 演示三件事：① initNav 胶囊让位测量 ② 骨架时序状态机（initSkeleton→markDone→content-gate 揭示）
// ③ teardown 卸载清理（切页无 setData-after-unload 告警）。接后端时 _loadMock 换成 fetch().finally(markDone)。
import { themeBehavior } from '../../../behaviors/theme'
const sc = require('../../../utils/pageScaffold')

Page({
  behaviors: [themeBehavior],
  data: {
    ...sc.navData(),
    list: [],
  },

  onLoad() {
    sc.initNav(this)      // 测量状态栏/导航条/胶囊让位，写入 data（供自绘导航页用）
    sc.initSkeleton(this) // 启动骨架时序
    this._loadMock()
  },

  onUnload() {
    sc.teardown(this)     // 清理全部 timer，杜绝 setData-after-unload
  },

  // 模拟一路异步数据：回来后 setData + markDone
  _loadMock() {
    setTimeout(() => {
      this.setData({
        list: [
          { id: 1, title: '数据一', desc: '骨架收起后 stagger 逐条入场' },
          { id: 2, title: '数据二', desc: 'markDone 满足最短展示时长(600ms)才揭示' },
          { id: 3, title: '数据三', desc: 'MAX_TIMEOUT(8s) 兜底防永久骨架' },
        ],
      })
      sc.markDone(this)
    }, 900)
  },

  // 重放：复位骨架 → 重新起时序 → 再拉一次 mock
  reload() {
    this.setData({ isLoading: true, contentReady: false, list: [] })
    sc.initSkeleton(this)
    this._loadMock()
  },

  goBack() {
    sc.goBack('/pages/demo/index')
  },
})
