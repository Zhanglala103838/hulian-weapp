// utils/serverTime.js — 服务器校时器
//
// 目的：检测用户设备时钟偏差，并为活动倒计时/开始结束判断提供校准后的服务端时间 now()。
// 关键防坑设计：
//   1. 探针 URL 必须命中「不走 CDN 的源站静态文件」（如 nginx 直出 robots.txt），CDN 缓存的 Date 头是旧值会导致误判；
//   2. HTTP/2 响应头键名为小写 `date`，必须忽略大小写查找；
//   3. Date 头只精确到秒，加 DATE_HEADER_MIDPOINT_MS(500ms) 中点补偿；
//   4. 丢弃 rtt < 0（测量期间改表）或 rtt > maxRttMs 的高误差样本；
//   5. 首次超阈值不直接判偏，延迟 confirmDelayMs 复测一次，避免网络抖动误拦；
//   6. 并发 check 单飞合并；弱网/断网返回 'unknown' 并保留上一次结论。

const DEFAULT_OPTS = {
  probeUrl: '',
  maxSkewMs: 5 * 60 * 1000, // 默认 5 分钟
  maxRttMs: 3000,
  timeoutMs: 5000,
  confirmDelayMs: 300,
  dateMidpointMs: 500,
}

function findDateHeader(header) {
  if (!header || typeof header !== 'object') return ''
  const keys = Object.keys(header)
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === 'date') return header[keys[i]]
  }
  return ''
}

function createServerTime(options = {}) {
  const cfg = Object.assign({}, DEFAULT_OPTS, options)
  const getNow = typeof cfg.now === 'function' ? cfg.now : () => Date.now()
  const doRequest = typeof cfg.request === 'function'
    ? cfg.request
    : (reqOpt) => wx.request(reqOpt)

  let _offsetMs = 0
  let _skewed = false
  let _checked = false
  let _inflight = null

  function probeOnce(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null)
      const sentAt = getNow()
      try {
        doRequest({
          url,
          method: 'HEAD',
          timeout: cfg.timeoutMs,
          success: (res) => {
            const recvAt = getNow()
            const rtt = recvAt - sentAt
            if (rtt < 0 || rtt > cfg.maxRttMs) return resolve(null)
            const rawDate = findDateHeader(res && res.header)
            if (!rawDate) return resolve(null)
            const serverMs = Date.parse(rawDate)
            if (!Number.isFinite(serverMs)) return resolve(null)
            const offsetMs = Math.round(serverMs + cfg.dateMidpointMs - (sentAt + rtt / 2))
            resolve({ offsetMs, rtt })
          },
          fail: () => resolve(null),
        })
      } catch (e) {
        resolve(null)
      }
    })
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  function check(probeUrl) {
    if (_inflight) return _inflight
    const targetUrl = probeUrl || cfg.probeUrl
    _inflight = (async () => {
      try {
        const first = await probeOnce(targetUrl)
        if (!first) return { status: 'unknown', skewed: _skewed, offsetMs: _offsetMs }

        if (Math.abs(first.offsetMs) <= cfg.maxSkewMs) {
          _offsetMs = first.offsetMs
          _skewed = false
          _checked = true
          return { status: 'ok', skewed: false, offsetMs: _offsetMs }
        }

        // 首次超阈值：延迟复测防单次抖动误杀
        if (cfg.confirmDelayMs > 0) await delay(cfg.confirmDelayMs)
        const second = await probeOnce(targetUrl)
        if (!second) return { status: 'unknown', skewed: _skewed, offsetMs: _offsetMs }

        _offsetMs = second.offsetMs
        _skewed = Math.abs(second.offsetMs) > cfg.maxSkewMs
        _checked = true
        return {
          status: _skewed ? 'skewed' : 'ok',
          skewed: _skewed,
          offsetMs: _offsetMs,
        }
      } finally {
        _inflight = null
      }
    })()
    return _inflight
  }

  return {
    check,
    now: () => getNow() + _offsetMs,
    getOffsetMs: () => _offsetMs,
    isSkewed: () => _skewed,
    hasChecked: () => _checked,
    reset: () => {
      _offsetMs = 0
      _skewed = false
      _checked = false
      _inflight = null
    },
  }
}

const defaultInstance = createServerTime()

module.exports = {
  createServerTime,
  findDateHeader,
  check: defaultInstance.check,
  now: defaultInstance.now,
  getOffsetMs: defaultInstance.getOffsetMs,
  isSkewed: defaultInstance.isSkewed,
  hasChecked: defaultInstance.hasChecked,
  reset: defaultInstance.reset,
}
