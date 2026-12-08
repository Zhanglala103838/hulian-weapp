// utils/tracking.js — 埋点骨架
// 能力：内存队列 + 批量阈值/定时 flush + 失败落盘重试(≤200条) + 设备预置属性 + 网络监听 + 页面自动埋点 behavior
// 用法（app.js onLaunch）：
//   import tracking from './utils/tracking'
//   tracking.init({
//     appId: 'wxxxx',
//     report: (events) => mainHttp.post('tracking/report', { events }),  // 上报函数（必填才真正发送）
//     getIdentity: () => ({ user_id: store.userId, openid: store.openid }),
//     getContext: () => ({ scene: store.scene }),
//   })
//   tracking.track('button_click', { button_name: '提交订单' })

let _config = { appId: '', batchSize: 10, flushInterval: 30000, storageKey: 'tracking_queue' }
let _report = null // (events) => Promise
let _getIdentity = () => ({})
let _getContext = () => ({})
let _getPageInfo = (path) => ({ page_name: path, page_category: 'unknown' })

const MAX_RETRY_COUNT = 2
let _queue = []
let _flushTimer = null
let _presetProps = {}
let _networkType = 'unknown'
let _initialized = false
let _sending = false

function _currentPath() {
  try {
    const pages = getCurrentPages()
    if (pages.length) return pages[pages.length - 1].route || ''
  } catch (e) { /* onLaunch 阶段不可用 */ }
  return ''
}

function _collectPresetProps() {
  const props = { $app_id: _config.appId, $lib: 'MiniProgram', $lib_version: '2.0.0' }
  try {
    const dev = wx.getDeviceInfo()
    const app = wx.getAppBaseInfo()
    const win = wx.getWindowInfo()
    props.$brand = dev.brand || ''
    props.$model = dev.model || ''
    props.$os = dev.system || ''
    props.$platform = dev.platform || ''
    props.$screen_width = win.screenWidth || 0
    props.$screen_height = win.screenHeight || 0
    props.$mp_version = app.version || ''
    props.$mp_sdk_version = app.SDKVersion || ''
  } catch (e) { /* 采集失败静默 */ }
  if (typeof __wxConfig === 'object') props.$env_version = __wxConfig.envVersion || ''
  return props
}

function _enqueue(event) {
  _queue.push(event)
  if (_queue.length >= _config.batchSize) _flush()
}

function _flush() {
  if (_queue.length === 0 || _sending) return
  const events = _queue.splice(0)
  // 离线或未配置上报函数：直接落盘，等网络恢复/下次启动补发
  if (!_report || _networkType === 'none') return _saveToStorage(events)
  _sending = true
  Promise.resolve()
    .then(() => _report(events))
    .catch(() => {
      // 超过重试上限的坏数据直接丢弃，防落盘→恢复→失败死循环
      const retryable = []
      for (let i = 0; i < events.length; i++) {
        const item = events[i]
        const nextRetry = (item._retry || 0) + 1
        if (nextRetry <= MAX_RETRY_COUNT) {
          retryable.push(Object.assign({}, item, { _retry: nextRetry }))
        }
      }
      if (retryable.length) _saveToStorage(retryable)
    })
    .finally(() => {
      _sending = false
    })
}

function _saveToStorage(events) {
  try {
    let cached = wx.getStorageSync(_config.storageKey) || []
    cached = cached.concat(events).slice(-200) // 上限 200 条防 storage 爆满
    wx.setStorageSync(_config.storageKey, cached)
  } catch (e) { /* 落盘失败静默 */ }
}

function _restoreFromStorage() {
  try {
    const cached = wx.getStorageSync(_config.storageKey)
    if (cached && cached.length) {
      wx.removeStorageSync(_config.storageKey)
      _queue = cached.concat(_queue)
    }
  } catch (e) { /* 恢复失败静默 */ }
}

function init(options = {}) {
  if (_initialized) return
  if (options.appId) _config.appId = options.appId
  if (options.batchSize) _config.batchSize = options.batchSize
  if (options.flushInterval) _config.flushInterval = options.flushInterval
  if (typeof options.report === 'function') _report = options.report
  if (typeof options.getIdentity === 'function') _getIdentity = options.getIdentity
  if (typeof options.getContext === 'function') _getContext = options.getContext
  if (typeof options.getPageInfo === 'function') _getPageInfo = options.getPageInfo

  _presetProps = _collectPresetProps()
  wx.getNetworkType({ success: (res) => { _networkType = res.networkType || 'unknown' } })
  wx.onNetworkStatusChange((res) => {
    const prev = _networkType
    _networkType = res.networkType || 'unknown'
    // 断网恢复后自动从缓存补发
    if (prev === 'none' && _networkType !== 'none' && res.isConnected !== false) {
      _restoreFromStorage()
      _flush()
    }
  })
  _restoreFromStorage()

  if (_flushTimer) clearInterval(_flushTimer)
  _flushTimer = setInterval(_flush, _config.flushInterval)
  _initialized = true
}

function track(eventName, properties) {
  if (!eventName) return
  const path = _currentPath()
  const pageInfo = _getPageInfo(path)
  _enqueue(
    Object.assign(
      { event: eventName, timestamp: Date.now() },
      _presetProps,
      { $url_path: path, $network_type: _networkType },
      _getContext(),
      pageInfo,
      _getIdentity(),
      properties || {} // 自定义属性最后，允许覆盖自动注入字段
    )
  )
}

function login(userId) {
  if (userId) track('$mp_bindid', { user_id: userId })
}

function flush() { _flush() }

function destroy() {
  if (_flushTimer) { clearInterval(_flushTimer); _flushTimer = null }
  _flush()
  _initialized = false
}

// 页面自动埋点：onShow 报浏览、onHide/onUnload 报离开(含停留时长)
// 用法：Page({ behaviors: [tracking.trackPageBehavior], trackPageName: '首页', ... })
const trackPageBehavior = Behavior({
  definitionFilter(defFields) {
    const pageName = defFields.trackPageName || ''
    const origOnShow = defFields.onShow
    const origOnHide = defFields.onHide
    const origOnUnload = defFields.onUnload

    defFields.onShow = function () {
      this._trackEnterTime = Date.now()
      track('$mp_view_screen', { $page_name: pageName || _currentPath(), $url_path: _currentPath() })
      if (typeof origOnShow === 'function') origOnShow.call(this)
    }
    function reportLeave(ctx) {
      if (ctx._trackEnterTime) {
        track('$mp_page_leave', { $page_name: pageName || _currentPath(), $url_path: _currentPath(), $duration: Date.now() - ctx._trackEnterTime })
        ctx._trackEnterTime = null
      }
    }
    defFields.onHide = function () {
      reportLeave(this)
      if (typeof origOnHide === 'function') origOnHide.call(this)
    }
    defFields.onUnload = function () {
      reportLeave(this)
      if (typeof origOnUnload === 'function') origOnUnload.call(this)
    }
  },
})

module.exports = { init, track, login, flush, destroy, trackPageBehavior }
