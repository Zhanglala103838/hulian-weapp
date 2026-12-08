// templates/account-profile-page/index.js — 账号资料页模板
//
// 去业务化说明：
// - 原 mobx storeBindings / getApp() / 业务接口 / config / tracking / authGuardBehavior 全部剥离，改回原生 Page()。
// - userInfo 为本地占位数据，clone 项目从自己的用户态（store / 接口）注入回填。
// - 头像上传走 utils/uploadHelper.uploadSingle（endpoint / token / 埋点注入化），端点由 clone 项目提供。
// - 资料保存 / 换绑手机 / 实名认证提交 / 退出 / 注销 均为业务点，已标 TODO，接后端处（clone 项目实现）。
// - 骨架 → 真内容切换走 styles/README-skeleton.md 的三阈值状态机（数据回来才 markDone，禁固定 setTimeout）。

const dayjs = require('dayjs')
const { uploadSingle } = require('../../utils/uploadHelper')

Page({
  // 骨架时序配置（不放 data，避免频繁 setData）
  _skConfig: {
    MIN_DISPLAY_MS: 600,
    MAX_TIMEOUT_MS: 8000,
  },
  _skState: { shown: false, startedAt: 0, done: 0, timer: null },

  data: {
    // 骨架 / 入场
    isLoading: true,
    contentReady: false,
    avatarLoaded: false,

    isScrolled: false,

    // 用户资料占位数据 —— clone 项目从用户态注入回填
    // gender: 0=未知 1=男 2=女；realNameAuthentication: '1'=已认证
    userInfo: {
      avatar: '',
      nickname: '',
      gender: 0,
      birthday: '',
      wechatNo: '',
      mobile: '',
      realNameAuthentication: '0',
      realName: '',
      idCardMasked: '',
    },

    // 客服电话（占位，clone 项目按需配置或从配置接口注入）
    servicePhone: '400-000-0000',

    // 实名认证弹窗
    showRealNameAuth: false,
    realNameForm: { name: '', idCard: '' },

    // 昵称编辑弹窗
    showNicknamePopup: false,
    nicknameInput: '',

    // 微信号编辑弹窗
    showWechatNoPopup: false,
    wechatNoInput: '',

    // 性别选择器
    showGenderPicker: false,
    genderActions: [{ name: '未知' }, { name: '男' }, { name: '女' }],

    // 生日选择器
    showDatePicker: false,
    minDate: new Date(1900, 0, 1).getTime(),
    maxDate: Date.now(),
    currentDate: Date.now(),

    // 政策清单弹窗
    showPolicy: false,
    // 协议清单占位内容 —— clone 项目替换为真实政策文案（可从配置接口注入）
    policyProtocols: [
      {
        title: '隐私政策',
        content: '<p style="font-size:28rpx;line-height:2;color:#333;">这里是隐私政策占位文案。clone 项目请替换为真实条款内容。</p>',
      },
      {
        title: '用户协议',
        content: '<p style="font-size:28rpx;line-height:2;color:#333;">这里是用户协议占位文案。clone 项目请替换为真实条款内容。</p>',
      },
    ],
  },

  onLoad() {
    // 骨架三阈值状态机启动
    this._skState.shown = true
    this._skState.startedAt = Date.now()
    this._skState.timer = setTimeout(() => this._hideSkeleton(true), this._skConfig.MAX_TIMEOUT_MS)

    // TODO 接后端处（clone 项目实现）：拉取当前用户资料（头像/昵称/性别/生日/手机号/实名态等），
    // setData 回填 this.data.userInfo 后调用 this._markDone()；无论 success / fail 都要 markDone。
    // 例：fetchUserInfo().then(info => this.setData({ userInfo: info })).finally(() => this._markDone())
    // 模板无真实接口，直接标记数据就绪以驱动骨架收起。
    this._markDone()
  },

  onUnload() {
    clearTimeout(this._skState.timer)
  },

  // 关键数据回来
  _markDone() {
    this._skState.done += 1
    this._hideSkeleton(false)
  },

  // force=true：超时兜底，忽略完成数
  _hideSkeleton(force) {
    if (!this.data.isLoading) return
    if (!force && this._skState.done < 1) return
    const remain = this._skConfig.MIN_DISPLAY_MS - (Date.now() - this._skState.startedAt)
    const hide = () => {
      clearTimeout(this._skState.timer)
      this.setData({ isLoading: false })
      // 隔一帧再触发入场，保证 transition 生效
      setTimeout(() => this.setData({ contentReady: true }), 50)
    }
    remain > 0 ? setTimeout(hide, remain) : hide()
  },

  // page-container 滚动态
  handleScrollStateChange(e) {
    const { isScrolled } = e.detail
    if (this.data.isScrolled !== isScrolled) {
      this.setData({ isScrolled })
    }
  },

  // ---------- 头像 ----------
  // 微信新版 chooseAvatar 授权回调
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    if (!avatarUrl) return
    this.setData({ 'userInfo.avatar': avatarUrl, avatarLoaded: false })
    this._uploadAvatar(avatarUrl)
  },

  onAvatarLoad() {
    this.setData({ avatarLoaded: true })
  },

  onAvatarError() {
    // 加载失败回退到占位（清空 avatar 走 x-icon 占位），不引用任何远程兜底图
    this.setData({ 'userInfo.avatar': '' })
  },

  // 头像上传：uploadSingle 端点/鉴权/埋点全注入化
  _uploadAvatar(filePath) {
    wx.showLoading({ title: '上传中...' })
    // TODO 接后端处（clone 项目实现）：endpoint 换成真实上传接口，getToken 返回鉴权 token，
    // onTrack 接入自己的埋点。上传成功后把 url 回填并调 _saveUserInfo({ avatar: url }) 持久化。
    uploadSingle(filePath, {
      endpoint: '', // TODO 上传接口完整地址
      getToken: () => wx.getStorageSync('token'),
    })
      .then(({ url }) => {
        this.setData({ 'userInfo.avatar': url })
        this._saveUserInfo({ avatar: url })
      })
      .catch((err) => {
        wx.showToast({ title: (err && err.message) || '上传失败，请重试', icon: 'none' })
      })
      .finally(() => {
        wx.hideLoading()
      })
  },

  // ---------- 昵称 ----------
  onEditNickname() {
    this.setData({ showNicknamePopup: true, nicknameInput: this.data.userInfo.nickname || '' })
  },
  onCloseNicknamePopup() {
    this.setData({ showNicknamePopup: false })
  },
  onNicknameInput(e) {
    const value = typeof e.detail.value === 'string' ? e.detail.value : ''
    this.setData({ nicknameInput: value })
  },
  onNicknameBlur(e) {
    const value = typeof e.detail.value === 'string' ? e.detail.value : ''
    if (value !== this.data.nicknameInput) this.setData({ nicknameInput: value })
  },
  // input type=nickname 的“使用微信昵称”回调
  onChooseNickname(e) {
    let nickname = ''
    if (typeof e.detail === 'string') nickname = e.detail
    else if (e.detail && typeof e.detail.value === 'string') nickname = e.detail.value
    else if (e.detail && typeof e.detail.nickName === 'string') nickname = e.detail.nickName
    if (nickname) this.setData({ nicknameInput: nickname })
  },
  onConfirmNickname() {
    const that = this
    // 用 selectorQuery 兜底取 input 实际值（type=nickname 授权填入后 value 可能未同步）
    wx.createSelectorQuery().select('#nicknameInput').fields({ properties: ['value'] }, function (res) {
      const inputValue = (res && res.value) || that.data.nicknameInput || ''
      if (!inputValue || !inputValue.trim()) {
        wx.showToast({ title: '请输入昵称', icon: 'none' })
        return
      }
      that.setData({ showNicknamePopup: false })
      that._saveUserInfo({ nickname: inputValue.trim() })
    }).exec()
  },

  // ---------- 微信号 ----------
  onEditWechatNo() {
    this.setData({ showWechatNoPopup: true, wechatNoInput: this.data.userInfo.wechatNo || '' })
  },
  onCloseWechatNoPopup() {
    this.setData({ showWechatNoPopup: false })
  },
  onWechatNoInput(e) {
    const value = typeof e.detail.value === 'string' ? e.detail.value : ''
    this.setData({ wechatNoInput: value })
  },
  onConfirmWechatNo() {
    const { wechatNoInput } = this.data
    if (!wechatNoInput || !wechatNoInput.trim()) {
      wx.showToast({ title: '请输入微信号', icon: 'none' })
      return
    }
    this.setData({ showWechatNoPopup: false })
    this._saveUserInfo({ wechatNo: wechatNoInput.trim() })
  },

  // ---------- 性别 ----------
  onShowGenderPicker() {
    this.setData({ showGenderPicker: true })
  },
  onCloseGenderPicker() {
    this.setData({ showGenderPicker: false })
  },
  onConfirmGender(e) {
    const item = (e.detail && e.detail.item) || e.detail || {}
    const name = item.name || ''
    this.setData({ showGenderPicker: false })
    const genderMap = { 未知: 0, 男: 1, 女: 2 }
    const gender = genderMap[name] !== undefined ? genderMap[name] : 0
    this._saveUserInfo({ gender })
  },

  // ---------- 生日 ----------
  onShowDatePicker() {
    const { userInfo } = this.data
    const currentDate = userInfo.birthday || dayjs().format('YYYY-MM-DD')
    this.setData({ showDatePicker: true, currentDate, maxYear: new Date().getFullYear() })
  },
  onCloseDatePicker() {
    this.setData({ showDatePicker: false })
  },
  onConfirmDate(e) {
    const birthday = (e.detail && e.detail.value) || ''
    this.setData({ showDatePicker: false })
    if (birthday) this._saveUserInfo({ birthday })
  },

  // ---------- 绑定手机 ----------
  onGetPhoneNumber(e) {
    if (e.detail.errno || !e.detail.code) {
      wx.showToast({ title: '授权失败', icon: 'none' })
      return
    }
    const code = e.detail.code
    // TODO 接后端处（clone 项目实现）：拿 code 调换绑手机号接口，成功后回填 userInfo.mobile。
    // 例：bindMobile({ code }).then(() => this.setData({ 'userInfo.mobile': mobile }))
    wx.showToast({ title: '已获取授权（TODO 接后端换绑）', icon: 'none' })
    void code
  },

  // ---------- 实名认证 ----------
  onShowRealNameAuth() {
    this.setData({ showRealNameAuth: true, realNameForm: { name: '', idCard: '' } })
  },
  onCloseRealNameAuth() {
    this.setData({ showRealNameAuth: false })
  },
  onRealNameInput(e) {
    const { field } = e.currentTarget.dataset
    this.setData({ ['realNameForm.' + field]: e.detail.value })
  },
  onSubmitRealName() {
    const { name, idCard } = this.data.realNameForm
    if (!name) {
      wx.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }
    if (!idCard) {
      wx.showToast({ title: '请输入身份证号', icon: 'none' })
      return
    }
    const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
    if (!idCardReg.test(idCard)) {
      wx.showToast({ title: '身份证号格式不正确', icon: 'none' })
      return
    }
    // TODO 接后端处（clone 项目实现）：调实名认证接口，成功后回填认证态与脱敏证件号。
    // 下面仅本地模拟成功态，方便预览已认证卡片样式。
    const idCardMasked = idCard.substring(0, 4) + '***************'
    this.setData({
      'userInfo.realNameAuthentication': '1',
      'userInfo.realName': name,
      'userInfo.idCardMasked': idCardMasked,
      showRealNameAuth: false,
    })
    wx.showToast({ title: '认证成功（TODO 接后端）', icon: 'none' })
  },

  // ---------- 政策清单 ----------
  onShowPolicy() {
    this.setData({ showPolicy: true })
  },
  onClosePolicy() {
    this.setData({ showPolicy: false })
  },

  // ---------- 客服电话 ----------
  onCallService() {
    wx.makePhoneCall({
      phoneNumber: this.data.servicePhone,
      fail(err) {
        if (err.errMsg !== 'makePhoneCall:fail cancel') {
          wx.showToast({ title: '拨打失败', icon: 'none' })
        }
      },
    })
  },

  // ---------- 保存资料（统一出口） ----------
  _saveUserInfo(params) {
    // TODO 接后端处（clone 项目实现）：调资料保存接口持久化 params，成功后同步用户态。
    // 模板仅本地回填并提示，便于预览交互效果。
    const patch = {}
    Object.keys(params).forEach((key) => {
      patch['userInfo.' + key] = params[key]
    })
    this.setData(patch)
    wx.showToast({ title: '已更新（TODO 接后端保存）', icon: 'none' })
  },

  // ---------- 退出 / 注销 ----------
  onLogout() {
    // TODO 接后端处（clone 项目实现）：清用户态 + token，跳登录页。
    wx.showToast({ title: '退出登录（TODO 接业务）', icon: 'none' })
  },
  onDeleteAccount() {
    // TODO 接后端处（clone 项目实现）：二次确认弹窗 + 调注销接口 + 清态。
    wx.showToast({ title: '注销账号（TODO 接业务）', icon: 'none' })
  },
})
