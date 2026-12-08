// test/util.test.js — utils 纯函数单测（node:test，零依赖）
const { test } = require('node:test')
const assert = require('node:assert')
const { formatTime, padZero, uuid, isPhone, trimInvisible, rpx2px } = require('../utils/util.js')

test('formatTime 用斜杠分隔（iOS 兼容）', () => {
  const d = new Date('2024/01/05 08:03:09')
  assert.strictEqual(formatTime(d), '2024/01/05 08:03:09')
})

test('padZero 补零', () => {
  assert.strictEqual(padZero(3), '03')
  assert.strictEqual(padZero(12), '12')
})

test('uuid 唯一且 32 位十六进制', () => {
  const a = uuid()
  assert.match(a, /^[0-9a-f]{32}$/)
  assert.notStrictEqual(a, uuid())
})

test('isPhone 大陆手机号', () => {
  assert.strictEqual(isPhone('13800138000'), true)
  assert.strictEqual(isPhone('23800138000'), false)
  assert.strictEqual(isPhone('1380013800'), false)
})

test('trimInvisible 清洗 URL options 不可见字符', () => {
  assert.strictEqual(trimInvisible(' abc\r\n'), 'abc')
  assert.strictEqual(trimInvisible('a\tb'), 'ab')
  assert.strictEqual(trimInvisible(123), '123')
})

test('rpx2px 按 750 设计稿换算', () => {
  assert.strictEqual(rpx2px(750, 375), 375)
  assert.strictEqual(rpx2px(100, 375), 50)
})
