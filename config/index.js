// config/index.js — 环境配置（新项目 clone 后改这里的域名，refs README checklist）
const config = {
  isTest: false, // true = 使用 mock 数据，生产必须 false
  webviewAllowHosts: [], // 可选：web-view 允许加载的 HTTPS 域名白名单（如 ['example.com']，空数组表示放行所有合法 HTTPS 业务域名）
}

// __wxConfig.envVersion: develop=开发版 trial=体验版 release=正式版
switch ((typeof __wxConfig === 'object' && __wxConfig.envVersion) || 'release') {
  case 'develop':
    config.serverUrl = 'https://dev-api.example.com/' // TODO: 主后端开发环境
    config.subServerUrl = 'https://dev-api2.example.com/' // TODO: 副后端（单后端项目删除）
    break
  case 'trial':
    config.serverUrl = 'https://trial-api.example.com/'
    config.subServerUrl = 'https://trial-api2.example.com/'
    break
  case 'release':
  default:
    config.serverUrl = 'https://api.example.com/'
    config.subServerUrl = 'https://api2.example.com/'
    break
}

export { config }
