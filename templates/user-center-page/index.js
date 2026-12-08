// templates/user-center-page/index.js — 个人中心页模板（原生 Page）
//           交互统一 wx.navigateTo 占位或 TODO（clone 项目实现）。
Page({
  data: {
    // ===== 顶部导航占位高度（onLoad 自算，替代 getApp/globalData） =====
    navBarHeight: 64,

    // ===== 加载时序状态机（详见 /styles/README-skeleton.md 时序契约） =====
    isLoading: true, // true 显示骨架屏
    contentReady: false, // 一帧后置 true 触发入场动画

    // ===== 用户信息（props 注入，默认游客态） =====
    // TODO 接后端处（clone 项目实现）：登录后回填 userInfo
    isLogin: false,
    userInfo: {
      avatar: '', // 头像 url，为空时用 x-icon 占位
      nickname: '',
      points: 0,
      isMember: false,
      memberLevel: '普通会员',
      memberExpire: '',
    },

    // ===== 消息栏 =====
    unreadCount: 0, // TODO 接后端处（clone 项目实现）：站内信未读数

    // ===== 订单预览 =====
    orderTabs: [
      { name: '全部', status: '' },
      { name: '待付款', status: '1', badge: 0 },
      { name: '进行中', status: '2', badge: 0 },
      { name: '待评价', status: '3', badge: 0 },
      { name: '已完成', status: '4' },
    ],
    orderTab: 0,
    orderLoading: false,
    orderList: [], // TODO 接后端处（clone 项目实现）：订单列表

    // ===== 权限标志（吸收 大型项目 权限显隐；由 clone 项目按角色注入） =====
    // TODO 接后端处（clone 项目实现）：根据用户角色/权限接口回填
    permissions: {
      isStaff: false, // 是否门店员工 → 控制「门店中心」分组
      isManager: false, // 是否管理侧 → 控制「功能管理」分组
    },

    // ===== 功能宫格分组（buildMenuGroups 按权限过滤后落此） =====
    menuGroups: [],
  },

  // 全量分组配置：source 为权限门槛（true 表示无门槛始终显示）
  // 每个 item.icon 传 x-icon 图标名（grid-nav 自动识别非图片走 x-icon）
  _menuConfig: [
    {
      key: 'member',
      title: '会员服务',
      columns: 4,
      require: null, // 无门槛
      items: [
        { key: 'orders', icon: 'orders-o', label: '全部订单' },
        { key: 'coupon', icon: 'coupon-o', label: '我的卡券' },
        { key: 'points-mall', icon: 'gift-o', label: '积分商城' },
        { key: 'balance', icon: 'balance-o', label: '我的钱包' },
      ],
    },
    {
      key: 'common',
      title: '常用功能',
      columns: 4,
      require: null,
      items: [
        { key: 'address', icon: 'location-o', label: '地址簿' },
        { key: 'invoice', icon: 'records', label: '发票管理' },
        { key: 'review', icon: 'comment-o', label: '服务评价' },
        { key: 'security', icon: 'shield-o', label: '账户安全' },
        { key: 'history', icon: 'browsing-history-o', label: '浏览记录' },
        { key: 'favorite', icon: 'star-o', label: '我的收藏' },
        { key: 'help', icon: 'question-o', label: '帮助中心' },
        { key: 'feedback', icon: 'service-o', label: '建议反馈' },
      ],
    },
    {
      key: 'store',
      title: '门店中心',
      columns: 4,
      require: 'isStaff', // 权限显隐：门店员工可见
      items: [
        { key: 'store-pass', icon: 'shop-o', label: '门店通', require: 'isStaff' },
        { key: 'leaderboard', icon: 'chart-trending-o', label: '员工榜单', require: 'isStaff' },
      ],
    },
    {
      key: 'manage',
      title: '功能管理',
      columns: 4,
      require: 'isManager', // 权限显隐：管理侧可见
      items: [
        { key: 'act-apply', icon: 'flag-o', label: '活动申请', require: 'isManager' },
        { key: 'manage-pass', icon: 'manager-o', label: '管理通', require: 'isManager' },
        { key: 'pickup-code', icon: 'qr', label: '取货码', require: 'isManager' },
      ],
    },
  ],

  // 时序阈值（详见 README 时序契约）
  MIN_DISPLAY_MS: 600, // 骨架最短展示，防闪
  MAX_TIMEOUT_MS: 8000, // 兜底，防永久骨架

  onLoad() {
    // 自算导航占位高度，替代 getApp/globalData 的 safeArea
    const info = wx.getWindowInfo();
    this.setData({ navBarHeight: (info.statusBarHeight || 20) + 44 });
    this.buildMenuGroups();
  },

  onShow() {
    // 每次显示按需刷新；首屏走骨架时序，非首屏静默刷新
    if (this.data.isLoading) {
      this._startFirstLoad();
    } else {
      this._refresh();
    }
  },

  // ===== 权限过滤：吸收 大型项目 分组/宫格项按权限显隐 =====
  buildMenuGroups() {
    const perm = this.data.permissions || {};
    const groups = this._menuConfig
      .filter((g) => !g.require || perm[g.require])
      .map((g) => ({
        key: g.key,
        title: g.title,
        columns: g.columns,
        items: (g.items || []).filter((it) => !it.require || perm[it.require]),
      }))
      .filter((g) => g.items.length > 0);
    this.setData({ menuGroups: groups });
  },

  // ===== 首屏加载时序 =====
  _startFirstLoad() {
    this._loadStart = Date.now();
    this._revealed = false;

    // 兜底：MAX_TIMEOUT_MS 后无论如何揭示内容
    this._maxTimer = setTimeout(() => {
      if (this._revealed) return;
      this._revealed = true;
      this.setData({ isLoading: false, contentReady: true });
    }, this.MAX_TIMEOUT_MS);

    // 关键任务：成功/失败都要 _markDone，避免永久骨架
    Promise.allSettled([
      this._loadUserInfo(),
      this._loadOrders(),
      this._loadUnread(),
    ]).then(() => this._finishLoading());
  },

  _finishLoading() {
    const elapsed = Date.now() - this._loadStart;
    const wait = Math.max(0, this.MIN_DISPLAY_MS - elapsed);
    setTimeout(() => {
      if (this._revealed) return;
      this._revealed = true;
      if (this._maxTimer) clearTimeout(this._maxTimer);
      // isLoading:false 与 contentReady:true 之间隔一帧，否则 transition 不触发
      this.setData({ isLoading: false });
      setTimeout(() => this.setData({ contentReady: true }), 50);
    }, wait);
  },

  _refresh() {
    this._loadOrders();
    this._loadUnread();
  },

  // ===== 业务数据加载（模板占位，clone 项目替换为真实接口） =====
  _loadUserInfo() {
    // TODO 接后端处（clone 项目实现）：拉取用户信息 → setData({ isLogin, userInfo })
    return Promise.resolve();
  },

  _loadOrders() {
    // TODO 接后端处（clone 项目实现）：按 orderTabs[orderTab].status 拉订单列表 + 各 tab 徽标
    // 期望结构：orderList: [{ id, title, subtitle, statusText, price }]
    return Promise.resolve();
  },

  _loadUnread() {
    // TODO 接后端处（clone 项目实现）：拉站内信未读数 → setData({ unreadCount })
    return Promise.resolve();
  },

  // ===== 交互事件（业务跳转统一标 TODO） =====
  onTapLogin() {
    // TODO 接后端处（clone 项目实现）：唤起登录（可接 x-login-popup）
  },

  onTapProfile() {
    // TODO 接后端处（clone 项目实现）：跳个人资料编辑页
  },

  onTapPoints() {
    // TODO 接后端处（clone 项目实现）：跳积分中心
  },

  onTapMember() {
    // TODO 接后端处（clone 项目实现）：跳会员中心 / 开通会员
  },

  onTapMessage() {
    // TODO 接后端处（clone 项目实现）：跳消息列表
  },

  onOrderTabChange(e) {
    const { index } = e.detail;
    this.setData({ orderTab: index }, () => {
      this.setData({ orderLoading: true });
      // TODO 接后端处（clone 项目实现）：切 tab 重新拉订单，完成后 orderLoading:false
      this._loadOrders();
      this.setData({ orderLoading: false });
    });
  },

  onTapOrder(e) {
    const { id } = e.currentTarget.dataset;
    // TODO 接后端处（clone 项目实现）：跳订单详情 id=id
    void id;
  },

  onViewAllOrders() {
    // TODO 接后端处（clone 项目实现）：跳订单列表页
  },

  onMenuTap(e) {
    const { item } = e.detail || {};
    if (!item) return;
    // TODO 接后端处（clone 项目实现）：按 item.key 路由到对应功能页
    void item;
  },
});
