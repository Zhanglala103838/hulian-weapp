// api/clients.js — http 实例组装。双后端是常态（主后端 + 副后端）；单后端项目删 subHttp 即可
import { createHttp } from './http'
import { config } from '../config/index'
import { store } from '../store/index'
const { tokenManager } = require('./tokenManager')
const { isNeedLogin } = require('./normalize')
const safeNav = require('../utils/safeNav')

function onUnauthorized() {
  store.clearAuth()
  safeNav.to('/pages/login/index')
}

function getAuthToken() {
  return store.token || tokenManager.getToken()
}

export const mainHttp = createHttp(config.serverUrl, {
  tokenHeader: 'TOKEN',
  getToken: getAuthToken,
  onUnauthorized,
  isUnauthorizedBody: isNeedLogin,
})

export const subHttp = createHttp(config.subServerUrl, {
  tokenHeader: 'Authorization',
  getToken: getAuthToken,
  onUnauthorized,
  isUnauthorizedBody: isNeedLogin,
})
