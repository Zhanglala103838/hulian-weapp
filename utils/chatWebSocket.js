/**
 * chatWebSocket.js — WebSocket 连接管理器（CJS，与库内其它 util 一致）
 *
 * 一个纯粹的连接管理层：心跳保活 + 指数上限重连 + 快速断开熔断拉黑 + 离线消息队列
 * + on/off 事件总线 + 重连前异步钩子。不含任何业务语义。
 *
 * 去业务化：
 *  - 删 `import { config }`：WS 地址（原 config.imWsUrl）改为 options.url 注入，
 *    支持字符串或 `() => string`（token 拼在 query 上、需要临时刷新等场景）。
 *  - 删内建 `_sendAuth`（type:'auth'+token 是业务握手）：改为 options.authProvider
 *    注入，连接建立后自动 send 其返回值；不需要握手就不传。
 *  - 删全部业务化 send 方法（sendTextMessage / sendImageMessage / sendServiceCard /
 *    sendWechatCard / sendRequestWechat / requestButlerWechat / sendTypingStatus）：
 *    只保留通用 `send(data)`，业务消息体由调用方自行拼装后 send。
 *  - 删 `_handleMessage` 里 butler/user/auth_success 等业务分支：收到消息统一按
 *    `data.type` 派发到事件总线（除心跳 pong 静默吞掉）。auth_success/auth_failed
 *    等语义由调用方 `on('auth_success', ...)` 自行处理。
 *  - 删单例 default 导出：改为工厂 `createChatWebSocket(options)`，每个调用方按
 *    自己的 url/auth 建实例。类本身也一并导出便于继承扩展。
 *
 * 用法：
 *   const { createChatWebSocket } = require('../../utils/chatWebSocket')
 *   const ws = createChatWebSocket({
 *     url: 'wss://your.host/ws',                       // 必填：WS 地址，或 () => string
 *     authProvider: (cred) => ({ type: 'auth', token: cred }), // 可选：连接后自动发的握手包
 *   })
 *   ws.on('message', (m) => { /* 收到业务消息 *\/ })
 *   ws.on('auth_success', () => ws.resetReconnectCount()) // 握手确认后重置重连计数
 *   ws.on('auth_failed', () => ws.close())
 *   ws.on('reconnecting', ({ count, maxCount }) => {})
 *   ws.on('reconnect_failed', ({ message }) => {})
 *   ws.on('before_reconnect', async () => { await refreshSession() }) // 异步钩子，重连前 await
 *   ws.connect(credential)   // credential 不透明，非空即允许重连；close() 后清空
 *   ws.send({ type: 'message', content: 'hi' })
 *
 * 事件（_triggerCallback 派发的内建事件，其余按 data.type 透传）：
 *   connected / disconnected / error / reconnecting / reconnect_failed / before_reconnect
 */

var DEFAULTS = {
  heartbeatInterval: 30000, // 心跳间隔（毫秒）
  heartbeatMessage: { type: 'ping' }, // 心跳包
  pongType: 'pong', // 心跳响应类型，收到即静默吞掉
  maxReconnect: 5, // 指数上限：连续重连次数上限
  reconnectDelay: 3000, // 重连间隔（毫秒）
  quickDisconnectThreshold: 5000, // 判定「快速断开」的连接存活阈值（毫秒）
  maxQuickDisconnect: 5, // 连续快速断开达到此数即熔断拉黑
}

function ChatWebSocket(options) {
  options = options || {}

  this._url = options.url
  this._authProvider = typeof options.authProvider === 'function' ? options.authProvider : null

  this.heartbeatInterval = options.heartbeatInterval || DEFAULTS.heartbeatInterval
  this.heartbeatMessage = options.heartbeatMessage || DEFAULTS.heartbeatMessage
  this.pongType = options.pongType || DEFAULTS.pongType
  this.maxReconnect = options.maxReconnect != null ? options.maxReconnect : DEFAULTS.maxReconnect
  this.reconnectDelay = options.reconnectDelay || DEFAULTS.reconnectDelay
  this.quickDisconnectThreshold =
    options.quickDisconnectThreshold || DEFAULTS.quickDisconnectThreshold
  this.maxQuickDisconnect = options.maxQuickDisconnect || DEFAULTS.maxQuickDisconnect

  this.socket = null
  this.isConnected = false
  this.isConnecting = false
  this.isManualClose = false // 是否主动关闭
  this.isBlocked = false // 是否被熔断阻止重连
  this.reconnectCount = 0
  this.quickDisconnectCount = 0
  this.reconnectTimer = null
  this.heartbeatTimer = null
  this.lastConnectTime = 0
  this.credential = '' // 会话凭据（原 token）：非空即允许重连
  this.callbacks = {}
  this.messageQueue = [] // 离线消息队列：断线时缓存待发消息
}

/**
 * 建立连接。
 * @param {*} [credential] 不透明会话凭据（原 token）；传入即记录，非空时允许自动重连。
 *   会透传给 authProvider(credential)。已有凭据时可不传，沿用上次的。
 */
ChatWebSocket.prototype.connect = function connect(credential) {
  this._clearReconnectTimer()

  if (this.isBlocked) return
  if (this.isConnected) return
  if (this.isConnecting) return

  // 有旧 socket 先关掉
  if (this.socket) {
    try {
      this.socket.close({})
    } catch (e) {
      // 忽略关闭异常
    }
    this.socket = null
  }

  if (credential !== undefined) this.credential = credential
  this.isConnecting = true
  this.isManualClose = false

  var wsUrl = typeof this._url === 'function' ? this._url(this.credential) : this._url
  if (!wsUrl) {
    this.isConnecting = false
    this._triggerCallback('error', { type: 'no_url', error: new Error('缺少 WebSocket 地址（url）') })
    return
  }

  var self = this
  this.socket = wx.connectSocket({
    url: wsUrl,
    fail: function (err) {
      self.isConnecting = false
      self._triggerCallback('error', { type: 'connect_fail', error: err })
    },
  })

  // connectSocket 返回后立即绑定，确保不漏事件
  if (this.socket) {
    this._bindEvents()
  }
}

ChatWebSocket.prototype._bindEvents = function _bindEvents() {
  var self = this

  this.socket.onOpen(function () {
    self.isConnected = true
    self.isConnecting = false
    self.lastConnectTime = Date.now()
    // 不在这里重置 reconnectCount——等调用方握手确认稳定后调 resetReconnectCount()

    // 注入的握手包（原内建 auth）
    if (self._authProvider) {
      var authMsg = self._authProvider(self.credential)
      if (authMsg) self.send(authMsg)
    }

    self._startHeartbeat()
    self._flushMessageQueue()
    self._triggerCallback('connected', {})
  })

  this.socket.onMessage(function (res) {
    var data
    try {
      data = JSON.parse(res.data)
    } catch (e) {
      return
    }
    self._handleMessage(data)
  })

  this.socket.onClose(function (res) {
    var connectionDuration = self.lastConnectTime ? Date.now() - self.lastConnectTime : 0
    self.isConnected = false
    self.isConnecting = false
    self._stopHeartbeat()
    self._triggerCallback('disconnected', res)

    // 仅非主动关闭且有凭据时才尝试重连
    if (!self.isManualClose && self.credential) {
      // 连接后极短时间内断开 = 异常，累积计数触发熔断
      if (connectionDuration < self.quickDisconnectThreshold) {
        self.quickDisconnectCount++
        if (self.quickDisconnectCount >= self.maxQuickDisconnect) {
          self.isBlocked = true
          self._triggerCallback('reconnect_failed', { message: '连接不稳定，请稍后重试' })
          return
        }
      } else {
        // 存活超过阈值，重置快速断开计数
        self.quickDisconnectCount = 0
      }
      self._tryReconnect()
    }
  })

  this.socket.onError(function (err) {
    self._triggerCallback('error', { type: 'socket_error', error: err })
  })
}

/**
 * 收到消息：心跳响应静默吞掉，其余按 data.type 派发到事件总线。
 */
ChatWebSocket.prototype._handleMessage = function _handleMessage(data) {
  var type = data && data.type
  if (type === this.pongType) return // 心跳响应，无需处理
  if (type) this._triggerCallback(type, data)
}

/**
 * 发送消息。未连接时压入离线队列，连接后自动补发。
 * @param {Object} data 任意可 JSON 序列化的消息体
 * @returns {boolean} 是否已即时发出
 */
ChatWebSocket.prototype.send = function send(data) {
  if (!this.isConnected || !this.socket) {
    this.messageQueue.push(data)
    return false
  }
  var self = this
  try {
    this.socket.send({
      data: JSON.stringify(data),
      fail: function () {
        self.messageQueue.push(data)
      },
    })
    return true
  } catch (e) {
    return false
  }
}

ChatWebSocket.prototype._startHeartbeat = function _startHeartbeat() {
  this._stopHeartbeat()
  var self = this
  this.heartbeatTimer = setInterval(function () {
    if (self.isConnected) self.send(self.heartbeatMessage)
  }, this.heartbeatInterval)
}

ChatWebSocket.prototype._stopHeartbeat = function _stopHeartbeat() {
  if (this.heartbeatTimer) {
    clearInterval(this.heartbeatTimer)
    this.heartbeatTimer = null
  }
}

/**
 * 尝试重连：指数计数达上限即放弃；重连前 await before_reconnect 异步钩子。
 */
ChatWebSocket.prototype._tryReconnect = function _tryReconnect() {
  if (this.isManualClose) return

  if (this.reconnectCount >= this.maxReconnect) {
    this._triggerCallback('reconnect_failed', { message: '重连失败，请检查网络后重试' })
    return
  }

  this.reconnectCount++
  this._triggerCallback('reconnecting', {
    count: this.reconnectCount,
    maxCount: this.maxReconnect,
  })

  var self = this
  this.reconnectTimer = setTimeout(function () {
    self._doReconnect()
  }, this.reconnectDelay)
}

ChatWebSocket.prototype._doReconnect = function _doReconnect() {
  var self = this
  if (this.isManualClose) return
  if (this.isConnected || !this.credential) return

  // 重连前触发 before_reconnect 异步钩子，等调用方完成必要检查（如刷新登录）
  Promise.resolve()
    .then(function () {
      return self._triggerAsyncCallback('before_reconnect')
    })
    .then(function () {
      if (!self.isManualClose) {
        self.isConnecting = false // 重置状态以便重新连接
        self.connect(self.credential)
      }
    })
    .catch(function () {
      self._triggerCallback('reconnect_failed', { message: '重连前检查失败' })
    })
}

/**
 * 触发异步回调并等待全部完成（串行 await）。
 */
ChatWebSocket.prototype._triggerAsyncCallback = function _triggerAsyncCallback(type, data) {
  var callbacks = this.callbacks[type] || []
  return callbacks.reduce(function (chain, cb) {
    return chain.then(function () {
      return cb(data)
    })
  }, Promise.resolve())
}

ChatWebSocket.prototype._flushMessageQueue = function _flushMessageQueue() {
  while (this.messageQueue.length > 0) {
    var msg = this.messageQueue.shift()
    this.send(msg)
  }
}

/**
 * 注册事件回调。
 * @param {string} type 事件类型
 * @param {Function} callback 回调
 */
ChatWebSocket.prototype.on = function on(type, callback) {
  if (!this.callbacks[type]) this.callbacks[type] = []
  this.callbacks[type].push(callback)
}

/**
 * 移除事件回调。不传 callback 则移除该类型全部回调。
 * @param {string} type 事件类型
 * @param {Function} [callback] 具体回调
 */
ChatWebSocket.prototype.off = function off(type, callback) {
  if (!callback) {
    delete this.callbacks[type]
  } else if (this.callbacks[type]) {
    this.callbacks[type] = this.callbacks[type].filter(function (cb) {
      return cb !== callback
    })
  }
}

ChatWebSocket.prototype._triggerCallback = function _triggerCallback(type, data) {
  var callbacks = this.callbacks[type]
  if (callbacks && callbacks.length > 0) {
    callbacks.forEach(function (cb) {
      try {
        cb(data)
      } catch (e) {
        // 单个回调异常不影响其它回调
      }
    })
  }
}

ChatWebSocket.prototype._clearReconnectTimer = function _clearReconnectTimer() {
  if (this.reconnectTimer) {
    clearTimeout(this.reconnectTimer)
    this.reconnectTimer = null
  }
}

/**
 * 主动关闭连接并清空凭据/队列/计数。
 */
ChatWebSocket.prototype.close = function close() {
  this.isManualClose = true
  this.credential = ''
  this._stopHeartbeat()
  this._clearReconnectTimer()

  if (this.socket) {
    try {
      this.socket.close({})
    } catch (e) {
      // 忽略关闭异常
    }
    this.socket = null
  }

  this.isConnected = false
  this.isConnecting = false
  this.reconnectCount = 0
  this.messageQueue = []
}

/**
 * 重置重连计数。调用方在握手/业务确认连接稳定后调用（原 auth_success 内建行为）。
 */
ChatWebSocket.prototype.resetReconnectCount = function resetReconnectCount() {
  this.reconnectCount = 0
}

/**
 * 获取连接状态快照。
 */
ChatWebSocket.prototype.getStatus = function getStatus() {
  return {
    isConnected: this.isConnected,
    isConnecting: this.isConnecting,
    isBlocked: this.isBlocked,
    reconnectCount: this.reconnectCount,
  }
}

/**
 * 解除熔断拉黑（用于用户手动重试）。
 */
ChatWebSocket.prototype.resetBlock = function resetBlock() {
  this.isBlocked = false
  this.quickDisconnectCount = 0
  this.reconnectCount = 0
}

/**
 * 工厂：按注入的 url/auth 建一个连接管理器实例。
 * @param {Object} options 见文件头 options 说明
 * @returns {ChatWebSocket}
 */
function createChatWebSocket(options) {
  return new ChatWebSocket(options)
}

module.exports = { ChatWebSocket: ChatWebSocket, createChatWebSocket: createChatWebSocket }
