// api/modules/auth.js — 登录流程骨架。各项目后端不同，接口路径是 TODO 挂点，流程结构勿改
// 认证请求一律 skipAuth：401 交给调用方处理，不触发全局 onUnauthorized（防自锁 / 防登录页叠登录页）
import { mainHttp } from '../clients'

export default {
  // wx.login 的 code 换 openid/token。返回结构约定：{ openid, unionid, token, userInfo, isBindMobile }
  login(code) {
    // TODO(新项目): 替换为真实登录接口路径
    return mainHttp.post('auth/login', { code }, { skipAuth: true })
  },

  // 手机号快捷绑定（button open-type="getPhoneNumber" 的 e.detail）
  bindMobile({ encryptedData, iv, code }) {
    // TODO(新项目): 替换为真实绑定接口路径
    return mainHttp.post('auth/bindMobile', { encryptedData, iv, code }, { skipAuth: true })
  },
}
