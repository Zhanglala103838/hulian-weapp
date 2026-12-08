// test/normalize.test.js — 响应归一单测
const { test } = require('node:test')
const assert = require('node:assert')
const { handleRes } = require('../api/normalize.js')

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
