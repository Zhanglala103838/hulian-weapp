// test/normalize.test.js — 响应归一单测
const { test } = require('node:test')
const assert = require('node:assert')
const { handleRes, safeCall, isNeedLogin } = require('../api/normalize.js')

test('主后端 err===0 判成功，取 data/msg', () => {
  const r = handleRes({ err: 0, data: { id: 1 }, msg: 'ok' })
  assert.strictEqual(r.ok, true)
  assert.deepStrictEqual(r.data, { id: 1 })
})

test('主后端 err!==0 判失败', () => {
  assert.strictEqual(handleRes({ err: 1, msg: '越权' }).ok, false)
})

test('副后端 code===200 与 code===1 都判成功', () => {
  assert.strictEqual(handleRes({ code: 200, data: [] }).ok, true)
  assert.strictEqual(handleRes({ code: 1, data: [] }).ok, true)
})

test('副后端 code===500 判失败，msg 取 message', () => {
  const r = handleRes({ code: 500, message: '服务器错误' })
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.msg, '服务器错误')
})

test('字符串码 "0"/"200" 也判成功（弱类型后端）', () => {
  assert.strictEqual(handleRes({ err: '0', data: 1 }).ok, true)
  assert.strictEqual(handleRes({ code: '200', data: 1 }).ok, true)
})

test('未知格式视为成功，data=整个响应', () => {
  const r = handleRes({ name: 'x' })
  assert.strictEqual(r.ok, true)
  assert.deepStrictEqual(r.data, { name: 'x' })
})

test('空/非对象响应判失败', () => {
  assert.strictEqual(handleRes(null).ok, false)
  assert.strictEqual(handleRes(undefined).ok, false)
})

test('可配置成功码', () => {
  const r = handleRes({ status: 'OK' }, { errField: 'status', errOkValues: ['OK'] })
  assert.strictEqual(r.ok, true)
})

test('业务信封未登录码（code===303 / data.type===need login）识别且 safeCall 不误弹网络异常 toast', async () => {
  const r = handleRes({ code: 303, msg: '请先登录', data: { type: 'need login' } })
  assert.strictEqual(r.ok, false)
  assert.strictEqual(r.needLogin, true)
  assert.strictEqual(isNeedLogin({ code: 303 }), true)
  assert.strictEqual(isNeedLogin({ code: 1, data: { type: 'need login' } }), true)

  const toasts = []
  const rejected = await safeCall(Promise.reject({ code: 303, msg: '请先登录' }), {
    onToast: (t) => toasts.push(t),
  })
  assert.strictEqual(rejected.ok, false)
  assert.strictEqual(rejected.needLogin, true)
  assert.strictEqual(toasts.length, 0)
})
