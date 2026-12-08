/**
 * TraceId 生成工具 · 纯函数零依赖
 *
 * 为跨栈请求打统一 trace 标识，便于日志系统（Loki/Grafana、Jaeger/OpenTelemetry）
 * 按单次用户动作串联多条请求。
 *
 * - genTraceId()      生成 32 位 hex 的 trace id（uuidv4 去横线，通过 ^[A-Za-z0-9_-]{8,64}$ 校验）
 * - genTraceparent()  生成 W3C Trace Context 的 traceparent 头值
 */

function randHex(n) {
  let s = ''
  for (let i = 0; i < n; i++) {
    s += Math.floor(Math.random() * 16).toString(16)
  }
  return s
}

/**
 * 生成一个新的 trace id，对应一次用户发起的动作。
 * 约定：一次页面跳转 / 一次顶层点击生成一个 trace id，而非每个 HTTP 请求一个；
 * 同一动作内的多条请求应共享同一个 trace id。
 * @returns {string} 32 位 hex 字符串
 */
function genTraceId() {
  return randHex(32)
}

/**
 * 由 trace id 构造 W3C Trace Context 的 `traceparent` 头值。
 * 格式：`00-<traceid32>-<spanid16>-<flags2>`
 * - version 00
 * - 32 位 hex trace id
 * - 16 位 hex 随机 span id（每请求一个）
 * - flags 01（sampled）
 * @param {string} [traceId] 复用的 trace id；非法或缺省时自动生成
 * @returns {string} traceparent 头值
 */
function genTraceparent(traceId) {
  const tid = (traceId && /^[0-9a-f]{32}$/.test(traceId)) ? traceId : genTraceId()
  const span = randHex(16)
  return `00-${tid}-${span}-01`
}

module.exports = {
  genTraceId,
  genTraceparent,
}
