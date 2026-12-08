// templates/tab-list-page/index.js
// 通用「状态 Tab + 分页列表 + 空态」页模板
//     + my/invoiceRecord（状态戳章 / 行级 btnLoading / 保留N天+清空 操作栏）抽共性，去业务化重写。
//
// 去业务化说明：
//   - 原 mobx createStoreBindings / getApp() / 业务接口 全部剔除；本模板 0 全局耦合。
//   - 数据请求点全部用 mock + `// TODO 接后端处（clone 项目实现）` 标注，替换 fetchPage 即可。
//   - 需要登录门禁的页面：外层套 x-page-access-guard，或引入 behaviors/authGuardBehavior，本模板不内置。
//   - 也可改用库内 behaviors/listLoader.js（pageNum 约定 + api/normalize）替换本文件的手写分页；
//     本模板为演示「骨架时序契约」保留手写状态机，字段沿用全站 list/currpage/hasMore 约定。
//
// 时序契约（见 styles/README-skeleton.md）：
//   MIN_DISPLAY_MS 防闪（骨架至少显示这么久）/ MAX_TIMEOUT_MS 防永久骨架（超时兜底揭示）；
//   数据 setData 完成才切内容，禁 onLoad 固定 setTimeout；isLoading:false → contentReady:true 间隔一帧。

const MIN_DISPLAY_MS = 600   // 骨架最短展示时长，防一闪而过
const MAX_TIMEOUT_MS = 8000  // 首屏最长兜底，防接口永不返回卡死骨架

Page({
  data: {
    // —— 导航栏滚动态 ——
    isScrolled: false,

    // —— 加载体验状态机 ——
    showSkeleton: true,   // 首屏骨架
    contentReady: false,  // 内容揭示（stagger 入场开关）
    isLoading: false,     // 分页请求进行中
    isRefreshing: false,  // 下拉刷新中
    loadError: false,     // 本次请求失败

    // —— 状态 Tab（对象数组 [{ name, badge }]，badge>0 显徽标）——
    tabs: [
      { name: '全部' },
      { name: '进行中', badge: 0 },
      { name: '已完成' },
    ],
    activeTab: 0,

    // —— 分页列表（沿用全站约定 list/currpage/hasMore）——
    list: [],
    currpage: 1,
    pagesize: 10,
    hasMore: true,

    // —— 底部列表态：loading | error | empty | nomore | more ——
    listStatus: 'loading',

    // —— 可选变体：行级操作按钮 loading（key = item.id + '_' + action）——
    btnLoading: {},

    // —— 可选变体：'保留最近30天记录 + 清空' 操作栏开关（不需要置 false 即隐藏）——
    showToolbar: true,
    toolbarText: '仅保留最近 30 天记录',
  },

  onLoad() {
    this._skeletonStart = Date.now()
    // 防永久骨架：超时兜底强行揭示
    this._maxTimer = setTimeout(() => this._revealContent(), MAX_TIMEOUT_MS)
    this.refreshList()
  },

  onUnload() {
    if (this._maxTimer) clearTimeout(this._maxTimer)
  },

  // ========== 数据加载 ==========

  /**
   * 请求一页数据（纯数据函数：翻译成 Promise<{ list, total }>）
   * TODO 接后端处（clone 项目实现）——把下面 mock 换成真实接口，例如：
   *   return apiXxx.list({ status: this.data.tabs[this.data.activeTab].name, currpage, pagesize })
   *     .then(res => ({ list: res.data.list || [], total: res.data.total || 0 }))
   */
  fetchPage(currpage, pagesize) {
    const { activeTab } = this.data
    // —— Mock：模拟网络延迟 + 分页；真实项目整段删除 ——
    return new Promise((resolve) => {
      setTimeout(() => {
        const total = 23
        const start = (currpage - 1) * pagesize
        const rows = []
        for (let i = start; i < Math.min(start + pagesize, total); i++) {
          rows.push({
            id: activeTab + '-' + i,
            title: '列表项标题 ' + (i + 1),
            desc: '这里是副标题 / 描述文案占位',
            amount: (99 + i).toFixed(2),
            time: '2026-07-0' + ((i % 8) + 1) + ' 10:30',
            // status: 1 进行中 / 2 已完成 —— 决定戳章样式
            status: i % 3 === 0 ? 1 : 2,
          })
        }
        resolve({ list: rows, total })
      }, 500)
    })
  },

  /**
   * 加载列表（refresh=true 时重置到第一页）
   */
  loadList(refresh) {
    if (this.data.isLoading) return
    if (!refresh && !this.data.hasMore) return

    const currpage = refresh ? 1 : this.data.currpage
    this.setData({
      isLoading: true,
      loadError: false,
      listStatus: refresh ? this.data.listStatus : 'loading',
    })

    this.fetchPage(currpage, this.data.pagesize)
      .then(({ list: newRows, total }) => {
        const list = refresh ? newRows : this.data.list.concat(newRows)
        this.setData({
          list,
          currpage: currpage + 1,
          hasMore: list.length < total,
          isLoading: false,
          isRefreshing: false,
        })
        this._syncStatus()
        this._revealContent() // 首屏：数据到位才揭示
      })
      .catch(() => {
        this.setData({ isLoading: false, isRefreshing: false, loadError: true })
        this._syncStatus()
        this._revealContent()
      })
  },

  refreshList() {
    this.setData({ list: [], currpage: 1, hasMore: true })
    this.loadList(true)
  },

  /**
   * 根据当前分页/错误态派生底部 list-state-view 的 status 枚举
   */
  _syncStatus() {
    const { list, isLoading, loadError, hasMore } = this.data
    let listStatus
    if (loadError) listStatus = 'error'
    else if (list.length === 0) listStatus = isLoading ? 'loading' : 'empty'
    else listStatus = hasMore ? 'more' : 'nomore'
    this.setData({ listStatus })
  },

  /**
   * 揭示首屏内容：满足最短展示时长后关骨架，隔一帧再触发 stagger 入场
   */
  _revealContent() {
    if (!this.data.showSkeleton) return
    if (this._maxTimer) { clearTimeout(this._maxTimer); this._maxTimer = null }

    const elapsed = Date.now() - (this._skeletonStart || 0)
    const wait = Math.max(0, MIN_DISPLAY_MS - elapsed)
    setTimeout(() => {
      this.setData({ showSkeleton: false })
      // isLoading:false 与 contentReady:true 之间隔一帧，否则 transition 不触发
      setTimeout(() => this.setData({ contentReady: true }), 50)
    }, wait)
  },

  // ========== 交互事件 ==========

  handleScrollStateChange(e) {
    const { isScrolled } = e.detail
    if (this.data.isScrolled !== isScrolled) this.setData({ isScrolled })
  },

  /**
   * 状态 Tab 切换（x-sub-tabs bind:change，detail={ index, item }）
   */
  onTabChange(e) {
    const { index } = e.detail
    if (index === this.data.activeTab) return
    this.setData({ activeTab: index, contentReady: false })
    this.refreshList()
  },

  /**
   * 下拉刷新（x-page-container bind:refresherrefresh）
   */
  onRefresh() {
    this.setData({ isRefreshing: true })
    this.refreshList()
  },

  /**
   * 触底加载更多（x-page-container bind:scrolltolower）
   * 注意：x-page-container 内部是 scroll-view，页面 onReachBottom 不会触发，走组件事件。
   */
  loadMore() {
    this.loadList(false)
  },

  /**
   * 列表错误态点击重试（x-list-state-view bind:retry）
   */
  onRetry() {
    this.loadList(!this.data.list.length)
  },

  /**
   * 点击列表项
   * TODO 接后端处（clone 项目实现）——跳详情或抛事件，例如：
   *   wx.navigateTo({ url: '/pages/xxx/detail?id=' + e.currentTarget.dataset.id })
   */
  onItemTap(e) {
    const { id } = e.currentTarget.dataset
    wx.showToast({ title: '点击了 ' + id, icon: 'none' })
  },

  /**
   * 可选变体：行级操作按钮（演示 btnLoading[id_action] loading 态）
   * TODO 接后端处（clone 项目实现）——把 setTimeout 换成真实接口调用
   */
  onRowAction(e) {
    const { id, action } = e.currentTarget.dataset
    const key = id + '_' + action
    if (this.data.btnLoading[key]) return
    this.setData({ ['btnLoading.' + key]: true })
    setTimeout(() => {
      this.setData({ ['btnLoading.' + key]: false })
      wx.showToast({ title: action + ' 完成', icon: 'none' })
    }, 800)
  },

  /**
   * 可选变体：清空列表（配合 showToolbar 操作栏）
   * TODO 接后端处（clone 项目实现）——确认后调用清空接口再刷新
   */
  onClearAll() {
    wx.showModal({
      title: '提示',
      content: '确定清空全部记录？',
      success: (res) => {
        if (!res.confirm) return
        // TODO 接后端处（clone 项目实现）：apiXxx.clearAll().then(() => this.refreshList())
        this.setData({ list: [], hasMore: false })
        this._syncStatus()
        wx.showToast({ title: '已清空', icon: 'none' })
      },
    })
  },
})
