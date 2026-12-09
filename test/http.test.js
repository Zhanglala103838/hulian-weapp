// test/http.test.js — createHttp 请求工厂单测（baseHeader / isUnauthorizedBody / skipAuth 防自锁 / 401 去抖）
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function loadCreateHttp(wxMock, setTimeoutMock = () => {}) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'api', 'http.js'), 'utf8')
  const sandbox = {
    module: { exports: {} },
    wx: wxMock,
    Date,
    Object,
    Promise,
    setTimeout: setTimeoutMock,
  }
  vm.runInNewContext(src, sandbox)
  return sandbox.module.exports.createHttp
}

test('baseHeader 与 tokenHeader 自动合并，请求级 header 可覆盖', async () => {
  let captured = null
  const createHttp = loadCreateHttp({
    request(opts) {
      captured = opts
      opts.success({ statusCode: 200, data: { code: 1, data: 'ok' } })
    },
  })
  const http = createHttp('https://api.test.com/', {
    tokenHeader: 'X-Auth-Token',
    baseHeader: { server: 1 },
    getToken: () => 'tok_123',
  })
  const res = await http.post('api/test', { a: 1 }, { header: { custom: 'yes' } })
  assert.deepEqual(res, { code: 1, data: 'ok' })
  assert.equal(captured.url, 'https://api.test.com/api/test')
  assert.equal(captured.header.server, 1)
  assert.equal(captured.header['X-Auth-Token'], 'tok_123')
  assert.equal(captured.header.custom, 'yes')
})

test('HTTP 200 业务未登录体（isUnauthorizedBody）触发去抖 onUnauthorized，skipAuth 请求不触发以防自锁', async () => {
  let unauthCount = 0
  let flushTimer = null
  const createHttp = loadCreateHttp(
    {
      request(opts) {
        opts.success({ statusCode: 200, data: { code: 303, msg: 'need login' } })
      },
      showToast() {},
    },
    (fn) => {
      flushTimer = fn
    }
  )
  const http = createHttp('https://api.test.com/', {
    onUnauthorized: () => {
      unauthCount += 1
    },
    isUnauthorizedBody: (body) => Boolean(body && body.code === 303),
  })

  // 1. skipAuth=true 的认证接口返回 303：只 reject，不触发 onUnauthorized
  await assert.rejects(() => http.post('api/login', {}, { skipAuth: true }))
  assert.equal(unauthCount, 0)

  // 2. 并发两个普通请求返回 303：防抖窗口内只触发一次 onUnauthorized，且附带 __reqMeta.unauthorizedBody
  let caughtErr = null
  await Promise.allSettled([
    http.get('api/profile').catch((e) => {
      caughtErr = e
    }),
    http.get('api/orders'),
  ])
  assert.equal(unauthCount, 1)
  assert.equal(caughtErr.__reqMeta.unauthorizedBody, true)

  if (flushTimer) flushTimer()
})

test('onTokenInvalid 无感静默换票：首次失效自动重放并成功；重放仍失效则不再循环并触发 onUnauthorized', async () => {
  let token = 'expired_tok'
  let reqCount = 0
  let refreshCount = 0
  let unauthCount = 0
  let shouldRefreshSucceed = true

  const createHttp = loadCreateHttp({
    request(opts) {
      reqCount += 1
      if (opts.header['X-Token'] === 'fresh_tok') {
        opts.success({ statusCode: 200, data: { code: 0, data: { user: 'alice' } } })
      } else {
        opts.success({ statusCode: 200, data: { code: 303, msg: 'token invalid' } })
      }
    },
    showToast() {},
  })

  const http = createHttp('https://api.test.com/', {
    tokenHeader: 'X-Token',
    getToken: () => token,
    isUnauthorizedBody: (body) => Boolean(body && body.code === 303),
    onTokenInvalid: async () => {
      refreshCount += 1
      if (shouldRefreshSucceed) {
        token = 'fresh_tok'
        return true
      }
      return true // 模拟换票返回 true 但服务端仍拒绝该 token，验证 _retried 防死循环
    },
    onUnauthorized: () => {
      unauthCount += 1
    },
  })

  // 1. 首次 303 -> 触发 onTokenInvalid -> 换为 fresh_tok -> 自动重放成功
  const okRes = await http.get('api/me', {}, { headers: { 'X-Extra': '1' } })
  assert.deepEqual(okRes, { code: 0, data: { user: 'alice' } })
  assert.equal(refreshCount, 1)
  assert.equal(reqCount, 2)
  assert.equal(unauthCount, 0)

  // 2. 重放后依然 303 -> 仅重放一次，不陷入死循环，且触发 onUnauthorized
  token = 'still_bad_tok'
  shouldRefreshSucceed = false
  reqCount = 0
  refreshCount = 0
  await assert.rejects(() => http.get('api/me'))
  assert.equal(refreshCount, 1)
  assert.equal(reqCount, 2)
  assert.equal(unauthCount, 1)

  // 3. skipAuthRefresh=true 时跳过静默换票与 onUnauthorized
  reqCount = 0
  refreshCount = 0
  await assert.rejects(() => http.post('api/auth/refresh', {}, { skipAuthRefresh: true }))
  assert.equal(refreshCount, 0)
  assert.equal(reqCount, 1)
  assert.equal(unauthCount, 1)
})
