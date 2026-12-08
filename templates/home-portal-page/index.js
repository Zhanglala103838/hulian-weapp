// templates/home-portal-page/index.js — C 端首页门户页模板（去业务化）
//   - 剥离 mobx storeBindings / getApp() / 业务接口 / apiHl / tracking 埋点 / authGuardBehavior
//   - 所有数据请求点改为本地 demo 数据 + 「// TODO 接后端处（clone 项目实现）」标注
//   - OSS 图标/图片改 x-icon 或占位；文案沉淀在 data.uiConfig 便于换肤换字
//   - 骨架屏三阈值时序状态机保留（MIN_DISPLAY / MAX_TIMEOUT / 关键任务 success+fail 都 markDone）
//   - 管家卡 / VIP 卡为可选业务块，由 showStewardCard / showVipBox 数据开关控制，接后端时回填
//
// 组合的组件：x-grid-nav（金刚区）/ x-media-banner（轮播 banner）/ x-content-box（区块头）/ x-base-popup（城市选择）

Page({
  // ========== 骨架屏配置（不走 data，避免频繁 setData）==========
  _skeletonConfig: {
    MIN_DISPLAY_MS: 600, // 最短展示时长（防闪烁）
    MAX_TIMEOUT_MS: 8000, // 最长超时兜底（防永久骨架）
    // 关键任务：任一完成即可解锁骨架；success / fail 都要 markTaskDone
    CRITICAL_TASKS: ['loadServiceGrid', 'loadRecommend', 'loadStewardStatus'],
  },
  _skeletonState: {
    shown: false, // 本页生命周期是否已展示过骨架（onShow 二次进入不再显示）
    startedAt: 0, // 骨架开始时间戳
    taskDone: {}, // 已完成关键任务集
    maxTimeoutTimer: null, // 8s 超时定时器
  },

  data: {
    // ========== 布局 / 动画状态 ==========
    statusBarHeight: 20, // 状态栏高度（px，onLoad 自算，替代原 getApp globalData）
    isLoading: true, // 是否显示骨架屏
    contentReady: false, // 内容是否就绪（触发分步入场）
    showPopup: false, // 是否有弹窗打开（触发 push-back）

    // ========== UI 文案配置（低耦合，clone 项目改这里换字）==========
    uiConfig: {
      currentCity: '定位中...',
      placeholder: '搜服务、找管家、查订单',
      greeting: '亲爱的用户',
      noStewardStatus: '您还未绑定管家',
      stewardDesc: '专属管家为您提供一对一贴心服务',
      recommendTitle: '为您推荐',
      recommendStewardType: '金牌管家',
      bindStewardBtn: '绑定推荐管家',
      serviceTitle: '同城服务',
      vipTitle: '会员权益',
      vipSubtitle: '超多专属礼遇',
      noteTitle: '生活小帖士',
      viewAll: '查看全部',
      intelligentRecommendTitle: '智能推荐',
      readMore: '阅读更多',
      cityPopupTitle: '服务支持城市',
    },

    // ========== 金刚区（x-grid-nav items：icon 用 x-icon 名或图片地址）==========
    serviceItems: [],

    // ========== Banner 区块（配置驱动四布局）==========
    // 通用 schema：{ id, type:'1'|'2'|'3'|'4', banners:[{ id, image, title, link }] }
    //   type=1 轮播 / 2 左1右1 / 3 左2右1 / 4 左1右2
    //   image 为空时展示占位块；接后端后回填真实图地址
    bannerBlocks: [],
    afterBannerDelay: 3, // banner 之后的 stagger 起始序号

    // ========== 推荐服务 / 生活小帖士 ==========
    recommendList: [],
    noteList: [],

    // ========== 管家卡（可选业务块）==========
    showStewardCard: false, // 默认隐藏，接后端拿到管家状态后开启
    hasSteward: false,
    stewardCard: {
      name: '',
      tags: [], // [{ text }]
    },

    // ========== VIP 权益卡（可选业务块）==========
    showVipBox: false,
    vipRightsList: [], // [{ icon, name }] icon 用 x-icon 名

    // ========== 城市选择弹窗 ==========
    showCityChoose: false,
    cityList: [], // [{ initial, list:[{ name, cityId }] }]
    currentCityId: '',
    currentInitial: 'initial-A',
  },

  // ============================================================
  // 生命周期
  // ============================================================
  onLoad() {
    // 自算状态栏高度（替代 mobx / getApp globalData 注入）
    const { statusBarHeight } = wx.getWindowInfo()
    this.setData({ statusBarHeight })

    // 启动骨架追踪（不用固定 setTimeout，靠真实任务 markDone 收敛）
    this.startSkeletonTracking()

    // 首屏数据加载（去业务化：本地 demo，业务请求点已标 TODO）
    this.loadServiceGrid()
    this.loadBannerBlocks()
    this.loadRecommend()
    this.loadStewardStatus()
    this.loadVipRights()
  },

  onShow() {
    // TODO 接后端处（clone 项目实现）：onShow 校验登录 + 刷新首页各区块数据
  },

  onUnload() {
    if (this._skeletonState.maxTimeoutTimer) {
      clearTimeout(this._skeletonState.maxTimeoutTimer)
      this._skeletonState.maxTimeoutTimer = null
    }
  },

  // ============================================================
  // 骨架屏三阈值状态机
  // ============================================================
  startSkeletonTracking() {
    if (this._skeletonState.shown) return
    this._skeletonState.shown = true
    this._skeletonState.startedAt = Date.now()
    this._skeletonState.taskDone = {}
    this._skeletonState.maxTimeoutTimer = setTimeout(() => {
      this.hideSkeletonWhenReady(true) // 超时兜底，防永久骨架
    }, this._skeletonConfig.MAX_TIMEOUT_MS)
  },

  // 关键任务完成时调用（无论 success / fail 都调）
  markTaskDone(taskName) {
    if (!this._skeletonState.shown) return
    this._skeletonState.taskDone[taskName] = true
    this.hideSkeletonWhenReady(false)
  },

  hideSkeletonWhenReady(force) {
    if (!this.data.isLoading) return // 已隐藏
    const doneCount = Object.keys(this._skeletonState.taskDone).length
    if (!force && doneCount < 1) return // 任一关键任务完成即解锁

    const elapsed = Date.now() - this._skeletonState.startedAt
    const remainMs = this._skeletonConfig.MIN_DISPLAY_MS - elapsed
    const doHide = () => {
      if (this._skeletonState.maxTimeoutTimer) {
        clearTimeout(this._skeletonState.maxTimeoutTimer)
        this._skeletonState.maxTimeoutTimer = null
      }
      this.setData({ isLoading: false })
      // isLoading:false → contentReady:true 之间隔一帧，否则 transition 不触发
      setTimeout(() => this.setData({ contentReady: true }), 50)
    }
    if (remainMs > 0) setTimeout(doHide, remainMs)
    else doHide()
  },

  // ============================================================
  // 数据加载（去业务化：本地 demo；真实请求点已标 TODO）
  // ============================================================
  loadServiceGrid() {
    // TODO 接后端处（clone 项目实现）：拉取同城服务分类列表（按 ctConfigId + sort）
    // 组件 x-grid-nav 的 icon 支持 x-icon 名或图片地址；此处用 x-icon 名占位
    const serviceItems = [
      { icon: 'home-o', label: '家政保洁' },
      { icon: 'gift-o', label: '维修安装' },
      { icon: 'like-o', label: '母婴护理' },
      { icon: 'flower-o', label: '园艺绿植' },
      { icon: 'shop-o', label: '搬家服务' },
      { icon: 'gem-o', label: '美容美甲' },
      { icon: 'medal-o', label: '宠物照护' },
      { icon: 'brush-o', label: '开荒保洁' },
      { icon: 'todo-list-o', label: '代办跑腿' },
      { icon: 'apps-o', label: '全部分类' },
    ]
    this.setData({ serviceItems })
    this.markTaskDone('loadServiceGrid')
  },

  loadBannerBlocks() {
    // TODO 接后端处（clone 项目实现）：拉取首页 Banner 区块配置（configId + bannerBlockLocation）
    // 返回后按通用 schema 归一：{ id, type, banners:[{ id, image, title, link }] }
    // 非轮播区块的位置排序（左1<左2<右1<右2）由后端配置或适配层保证；image 为空展示占位块
    const bannerBlocks = [
      {
        id: 'b1',
        type: '1',
        banners: [
          { id: 'b1-1', image: '', title: '轮播位 1' },
          { id: 'b1-2', image: '', title: '轮播位 2' },
        ],
      },
      {
        id: 'b2',
        type: '2',
        banners: [
          { id: 'b2-1', image: '', title: '左' },
          { id: 'b2-2', image: '', title: '右' },
        ],
      },
      {
        id: 'b3',
        type: '3',
        banners: [
          { id: 'b3-1', image: '', title: '左1' },
          { id: 'b3-2', image: '', title: '左2' },
          { id: 'b3-3', image: '', title: '右' },
        ],
      },
      {
        id: 'b4',
        type: '4',
        banners: [
          { id: 'b4-1', image: '', title: '左' },
          { id: 'b4-2', image: '', title: '右1' },
          { id: 'b4-3', image: '', title: '右2' },
        ],
      },
    ]
    // 轮播区块（type=1）映射为 x-media-banner 需要的 list 结构
    const mediaBanners = {}
    bannerBlocks.forEach((block) => {
      if (block.type === '1') {
        mediaBanners[block.id] = (block.banners || []).map((b) => ({
          type: 'image',
          url: b.image,
        }))
      }
    })
    this.setData({
      bannerBlocks,
      mediaBanners,
      afterBannerDelay: 3 + bannerBlocks.length,
    })
  },

  loadRecommend() {
    // TODO 接后端处（clone 项目实现）：拉取首页推荐服务 + 生活小帖士
    const recommendList = [
      { id: 'r1', title: '示例推荐服务标题一', price: '99', originalPrice: '199', unit: '次', image: '' },
      { id: 'r2', title: '示例推荐服务标题二', price: '128', originalPrice: '', unit: '次', image: '' },
    ]
    const noteList = [
      { id: 'n1', title: '示例小帖士标题一', desc: '这里是小帖士摘要文案，支持两行省略展示。' },
      { id: 'n2', title: '示例小帖士标题二', desc: '这里是小帖士摘要文案，支持两行省略展示。' },
    ]
    this.setData({ recommendList, noteList })
    this.markTaskDone('loadRecommend')
  },

  loadStewardStatus() {
    // TODO 接后端处（clone 项目实现）：拉取管家绑定状态，回填 showStewardCard / hasSteward / stewardCard
    // 默认隐藏；clone 项目按业务判断是否展示、以及已绑定 / 未绑定两态文案
    this.setData({
      showStewardCard: true,
      hasSteward: false,
      stewardCard: {
        name: '',
        tags: [],
      },
    })
    this.markTaskDone('loadStewardStatus')
  },

  loadVipRights() {
    // TODO 接后端处（clone 项目实现）：拉取会员权益配置
    const vipRightsList = [
      { icon: 'discount', name: '专属折扣' },
      { icon: 'clock-o', name: '优先预约' },
      { icon: 'gold-coin-o', name: '积分翻倍' },
      { icon: 'coupon-o', name: '专属优惠券' },
      { icon: 'service-o', name: '专属客服' },
      { icon: 'gift-o', name: '生日礼遇' },
    ]
    this.setData({ showVipBox: true, vipRightsList })
  },

  // ============================================================
  // 弹窗 push-back 联动
  // ============================================================
  onPopupBeforeEnter() {
    this.setData({ showPopup: true })
  },
  onPopupAfterLeave() {
    this.setData({ showPopup: false })
  },

  // ============================================================
  // 顶栏：城市 + 搜索
  // ============================================================
  goSearch() {
    // TODO 接后端处（clone 项目实现）：跳转搜索页
  },

  onOpenCityChoose() {
    this.setData({ showCityChoose: true, showPopup: true })
    if (this.data.cityList.length === 0) this.getCityList()
  },

  onCloseCityChoose() {
    this.setData({ showCityChoose: false, showPopup: false })
  },

  getCityList() {
    // TODO 接后端处（clone 项目实现）：拉取城市列表并按首字母分组
    const cityList = [
      { initial: 'A', list: [{ name: '安庆', cityId: 'a1' }] },
      { initial: 'B', list: [{ name: '北京', cityId: 'b1' }, { name: '保定', cityId: 'b2' }] },
      { initial: 'C', list: [{ name: '成都', cityId: 'c1' }, { name: '重庆', cityId: 'c2' }] },
      { initial: 'H', list: [{ name: '杭州', cityId: 'h1' }, { name: '合肥', cityId: 'h2' }] },
      { initial: 'S', list: [{ name: '上海', cityId: 's1' }, { name: '苏州', cityId: 's2' }] },
    ]
    this.setData({ cityList })
  },

  scrollToInitial(e) {
    const initial = e.currentTarget.dataset.initial
    this.setData({ currentInitial: initial })
  },

  onSelectCity(e) {
    const city = e.currentTarget.dataset.city
    this.setData({
      showCityChoose: false,
      showPopup: false,
      currentCityId: city.cityId,
      'uiConfig.currentCity': String(city.name).replace(/市$/, ''),
    })
    // TODO 接后端处（clone 项目实现）：绑定服务城市 + 重新拉取首页各区块数据
  },

  preventTouchMove() {
    // 阻止滚动穿透
  },

  // ============================================================
  // 金刚区 / Banner / 推荐 / 笔记 / 管家 交互（一律事件化，业务落地标 TODO）
  // ============================================================
  onServiceItemTap(e) {
    // e.detail = { item, index } 来自 x-grid-nav bind:itemtap
    // TODO 接后端处（clone 项目实现）：跳转对应服务详情
  },

  onBannerTap(e) {
    // e.currentTarget.dataset.banner 为通用 banner 项
    // TODO 接后端处（clone 项目实现）：按 banner.link 跳转（内页 / 小程序 / H5）
  },

  onMediaBannerTap(e) {
    // e.detail = { index, item } 来自 x-media-banner bind:itemtap
    // TODO 接后端处（clone 项目实现）：按轮播项配置跳转
  },

  goServeIndex() {
    // TODO 接后端处（clone 项目实现）：跳转服务列表页
  },

  onRecommendTap(e) {
    // TODO 接后端处（clone 项目实现）：跳转推荐服务详情
  },

  goNoteCenter() {
    // TODO 接后端处（clone 项目实现）：跳转内容中心
  },

  onNoteTap(e) {
    // TODO 接后端处（clone 项目实现）：跳转笔记详情
  },

  onStewardBind() {
    // TODO 接后端处（clone 项目实现）：登录校验后跳转管家绑定页
  },
})
