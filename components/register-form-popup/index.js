// components/register-form-popup/index.js — 会员注册表单弹窗
// 源为孤儿组件（无 js），本文件按事件化契约补写。
//   ① OSS 品牌 logo → slot name="logo"；字段图标 OSS 图 → x-icon
//   ② 「朋友圈跳小程序」提示（业务场景路由）整块删除，硬编码 navigate 改由页面处理
//   ③ getPhoneNumber 不再直连后端解密：授权后 triggerEvent('getphonenumber', e.detail)，
//      页面换取手机号后经 phone 属性回填；提交 triggerEvent('submit', {...})
//   ④ x-rule（/components/ruleDialog）→ 库内 x-rule-dialog，ruleTexts → content(html)
//   ⑤ POS 会员「自动填入」语义 → 中性 readonly 预填（nameReadonly/birthdayReadonly + 「已填入」标签）
//   ⑥ 品牌专属默认文案（“开启敲蚌之旅”等）中性化
import scrollLock from '../../utils/scrollLock'

Component({
  options: {
    // 允许 tokens.wxss 的 page 级变量透入
    addGlobalClass: true,
  },

  properties: {
    // 受控显隐
    show: {
      type: Boolean,
      value: false,
      observer(val) {
        if (val && !this._scrollLocked) {
          this._scrollLocked = true
          scrollLock.lock()
        } else if (!val && this._scrollLocked) {
          this._scrollLocked = false
          scrollLock.unlock()
        }
        if (val) {
          // 每次打开用注入的默认值播种内部表单，并复位浮层
          this.setData({
            realName: this.properties.defaultName || '',
            birthday: this.properties.defaultBirthday || '',
            showBirthdayPicker: false,
            showRule: false,
          })
        }
      },
    },
    // 标题 / 副标题（中性默认文案）
    title: {
      type: String,
      value: '注册',
    },
    subtitle: {
      type: String,
      value: '',
    },
    // 手机号：授权后由页面解密回填展示
    phone: {
      type: String,
      value: '',
    },
    // 预填默认值（如已有资料时注入）
    defaultName: {
      type: String,
      value: '',
    },
    defaultBirthday: {
      type: String,
      value: '',
    },
    // 预填字段是否只读锁定（只读时展示「已填入」标签）
    nameReadonly: {
      type: Boolean,
      value: false,
    },
    birthdayReadonly: {
      type: Boolean,
      value: false,
    },
    // 协议入口文案 + 协议弹窗标题 + 协议正文（html，交 x-rule-dialog 渲染）
    agreementText: {
      type: String,
      value: '《用户隐私及使用条款》',
    },
    agreementTitle: {
      type: String,
      value: '用户隐私及使用条款',
    },
    agreementContent: {
      type: String,
      value: '',
    },
    // 提交按钮文案
    submitText: {
      type: String,
      value: '提交信息',
    },
  },

  data: {
    realName: '',
    birthday: '',
    isAgreen: false,
    showBirthdayPicker: false,
    showRule: false,
    maxYear: new Date().getFullYear(),
  },

  lifetimes: {
    detached() {
      if (this._scrollLocked) {
        this._scrollLocked = false
        scrollLock.unlock()
      }
    },
  },

  methods: {
    noop() {},

    // 关闭主弹窗：仅抛事件，显隐由调用方受控
    onClose() {
      this.triggerEvent('close')
    },

    // 一键授权手机号：不在组件内解密，原样把授权凭据抛给页面
    onGetPhone(e) {
      if (!e.detail || !e.detail.encryptedData) {
        wx.showToast({ title: '需要授权手机号才能继续', icon: 'none' })
        return
      }
      this.triggerEvent('getphonenumber', e.detail)
    },

    onNameInput(e) {
      this.setData({ realName: e.detail.value })
    },

    onShowBirthdayPicker() {
      if (this.properties.birthdayReadonly && this.data.birthday) return
      this.setData({ showBirthdayPicker: true })
    },

    onCloseBirthdayPicker() {
      this.setData({ showBirthdayPicker: false })
    },

    onConfirmBirthday(e) {
      const value = (e.detail && e.detail.value) || ''
      this.setData({
        birthday: value,
        showBirthdayPicker: false,
      })
    },

    onToggleAgree() {
      this.setData({ isAgreen: !this.data.isAgreen })
    },

    onShowRule() {
      this.setData({ showRule: true })
    },

    onCloseRule() {
      this.setData({ showRule: false })
    },

    // 提交：本地校验后回传表单，副作用（去重弹一次/接口写入）由页面承接
    onSubmit() {
      if (!this.data.isAgreen) {
        wx.showToast({ title: '请先阅读并同意协议', icon: 'none' })
        return
      }
      if (!this.data.realName) {
        wx.showToast({ title: '请输入姓名', icon: 'none' })
        return
      }
      this.triggerEvent('submit', {
        name: this.data.realName,
        birthday: this.data.birthday,
        phone: this.properties.phone,
      })
    },
  },
})
