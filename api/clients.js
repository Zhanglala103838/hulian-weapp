// api/clients.js — http 实例组装。双后端是常态（主后端 + 副后端）；单后端项目删 subHttp 即可
import { createHttp } from './http'
import { config } from '../config/index'
import { store } from '../store/index'

function onUnauthorized() {
  store.clearAuth()
  wx.navigateTo({ url: '/pages/login/index' })
}

export const mainHttp = createHttp(config.serverUrl, {
  tokenHeader: 'TOKEN',
  getToken: () => store.token,
  onUnauthorized,
})

export const subHttp = createHttp(config.subServerUrl, {
  tokenHeader: 'Authorization',
  getToken: () => store.token,
  onUnauthorized,
})
