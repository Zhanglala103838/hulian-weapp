const test = require('node:test')
const assert = require('node:assert/strict')
const { createServerTime, findDateHeader } = require('../utils/serverTime')

test('findDateHeader 忽略大小写匹配 HTTP/2 小写 date 头', () => {
  assert.equal(findDateHeader({ date: 'Tue, 08 Dec 2026 03:00:00 GMT' }), 'Tue, 08 Dec 2026 03:00:00 GMT')
  assert.equal(findDateHeader({ Date: 'Tue, 08 Dec 2026 03:00:00 GMT' }), 'Tue, 08 Dec 2026 03:00:00 GMT')
  assert.equal(findDateHeader({}), '')
})

test('正常偏差内直接返回 ok 并按 +500ms 中点补偿计算 offsetMs', async () => {
  const serverEpoch = Date.parse('Tue, 08 Dec 2026 03:00:00 GMT')
  let clock = serverEpoch - 1000 // 本地慢 1000ms
  const st = createServerTime({
    probeUrl: 'https://example.com/robots.txt',
    now: () => clock,
    request: ({ success }) => {
      clock += 100 // rtt = 100ms
      success({ header: { date: 'Tue, 08 Dec 2026 03:00:00 GMT' } })
    },
  })
  const res = await st.check()
  assert.equal(res.status, 'ok')
  assert.equal(res.skewed, false)
  // serverMs(0) + 500 - (sentAt(-1000) + 50) = 1450
  assert.equal(res.offsetMs, 1450)
  assert.equal(st.now(), clock + 1450)
})

test('首次超阈值会复测一次：第二次正常则不误拦，第二次仍超则判 skewed', async () => {
  const serverStr = 'Tue, 08 Dec 2026 03:10:00 GMT'
  const serverEpoch = Date.parse(serverStr)
  let calls = 0
  let clock = serverEpoch - 10 * 60 * 1000 // 慢 10 分钟
  const st = createServerTime({
    probeUrl: 'https://example.com/robots.txt',
    confirmDelayMs: 0,
    now: () => clock,
    request: ({ success }) => {
      calls += 1
      success({ header: { date: serverStr } })
    },
  })
  const res = await st.check()
  assert.equal(calls, 2)
  assert.equal(res.status, 'skewed')
  assert.equal(st.isSkewed(), true)
})

test('高 RTT (>maxRttMs) 丢弃样本，弱网返回 unknown 且保留上一次结论', async () => {
  let clock = Date.parse('Tue, 08 Dec 2026 03:00:00 GMT')
  const st = createServerTime({
    probeUrl: 'https://example.com/robots.txt',
    maxRttMs: 3000,
    now: () => clock,
    request: ({ success }) => {
      clock += 4000 // 超出 maxRttMs
      success({ header: { date: 'Tue, 08 Dec 2026 03:00:00 GMT' } })
    },
  })
  const res = await st.check()
  assert.equal(res.status, 'unknown')
  assert.equal(st.hasChecked(), false)
})

test('并发 check 单飞合并只发一次探针', async () => {
  let calls = 0
  const serverStr = 'Tue, 08 Dec 2026 03:00:00 GMT'
  const serverEpoch = Date.parse(serverStr)
  const st = createServerTime({
    probeUrl: 'https://example.com/robots.txt',
    now: () => serverEpoch,
    request: ({ success }) => {
      calls += 1
      setTimeout(() => success({ header: { date: serverStr } }), 10)
    },
  })
  const [r1, r2] = await Promise.all([st.check(), st.check()])
  assert.equal(calls, 1)
  assert.equal(r1.status, 'ok')
  assert.equal(r2.status, 'ok')
})
