// templates/auth-login-page/index.js — 登录授权页模板
//       门店拉新弹窗(showQrcode/homeDialog) / storeId 白名单跳转 / OSS logo 与背景图 / getUserProfile
// 两步授权面板：1) 头像+昵称授权  2) 手机号授权；外加“再逛逛”降级入口 + 协议勾选门禁
// 原生 Page()；safeArea 自算(wx.getWindowInfo)；业务请求点用 TODO 标注，交 clone 项目实现
Page({
  data: {
    // 授权步骤：profile（头像昵称） -> phone（手机号）
    step: 'profile',
    avatarUrl: '',
    nickname: '',
    // 协议勾选门禁
    agreed: false,
    showPolicy: false,
    policyIndex: 0,
    // 协议内容由 clone 项目注入：[{ title, content(html) }]
    // TODO 接后端处（clone 项目实现）：拉取/注入用户协议、隐私政策文案
    protocols: [],
    // 底部安全区（px）
    safeBottom: 0,
    // 微信登录 code，用于后端换取 openid / 手机号，业务侧消费
    loginCode: '',
  },

  onLoad() {
    // 底部安全区自算，替代原 store.bottomLift
    const info = wx.getWindowInfo()
    const safe = info.safeArea || {}
    const safeBottom = safe.bottom ? info.screenHeight - safe.bottom : 0
    this.setData({ safeBottom })

    // 预取 wx.login code（标准登录能力，非业务）
    wx.login({
      success: (res) => {
        this.setData({ loginCode: res.code })
      },
    })
  },

  // ---- 步骤一：头像 + 昵称 ----
  onChooseAvatar(e) {
    // e.detail.avatarUrl 为微信返回的本地临时头像路径（用户自有，非业务 OSS）
    this.setData({ avatarUrl: e.detail.avatarUrl })
  },

  onNicknameInput(e) {
    this.setData({ nickname: e.detail.value })
  },

  onProfileConfirm() {
    if (!this.data.avatarUrl) {
      wx.showToast({ title: '请先授权头像', icon: 'none' })
      return
    }
    if (!this.data.nickname.trim()) {
      wx.showToast({ title: '请填写昵称', icon: 'none' })
      return
    }
    // TODO 接后端处（clone 项目实现）：上报头像/昵称保存用户公开信息
    // 保存成功后进入手机号授权步骤
    this.setData({ step: 'phone' })
  },

  // ---- 步骤二：手机号授权 ----
  onGetPhoneNumber(e) {
    // 用户拒绝授权：detail 无 code（新版）/ 无 iv（旧版）
    if (!e.detail || (!e.detail.code && !e.detail.iv)) {
      wx.showToast({ title: '已取消授权', icon: 'none' })
      return
    }
    if (!this.data.agreed) {
      wx.showToast({ title: '请先阅读并同意协议', icon: 'none' })
      return
    }
    wx.showLoading({ title: '提交中', mask: true })
    // TODO 接后端处（clone 项目实现）：
    //   用 e.detail.code（或 encryptedData/iv）+ this.data.loginCode 向后端换取手机号，
    //   完成会员注册并取回登录 token 写入本地存储 / 全局登录态，再按业务跳转。
    // 下面仅做演示占位：拿到结果后收起 loading 并回到来源页。
    wx.hideLoading()
    this.finishLogin()
  },

  // ---- 降级：再逛逛 ----
  browseMore() {
    this.leaveLogin()
  },

  // ---- 协议门禁 ----
  toggleAgree() {
    this.setData({ agreed: !this.data.agreed })
  },

  openPolicy(e) {
    this.setData({
      policyIndex: Number(e.currentTarget.dataset.index) || 0,
      showPolicy: true,
    })
  },

  onPolicyAgree() {
    this.setData({ agreed: true, showPolicy: false })
  },

  onPolicyClose() {
    this.setData({ showPolicy: false })
  },

  // ---- 通用离场：优先返回来源页，否则由 clone 项目决定落地页 ----
  finishLogin() {
    // TODO 接后端处（clone 项目实现）：登录成功后的落地跳转（首页 / 来源页 / 活动页）
    this.leaveLogin()
  },

  leaveLogin() {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      wx.navigateBack({ delta: 1 })
    } else {
      // TODO 接后端处（clone 项目实现）：无上一页时的兜底落地页（如 switchTab 首页）
    }
  },
})
