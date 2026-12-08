// test/base64ToPath.test.js — base64 解码边界单测（node:test，零依赖）
// 以 Node 内置 Buffer 作 oracle 对拍纯 JS 解码，覆盖三种 padding + 二进制全字节 + 空白容错。
const { test } = require('node:test')
const assert = require('node:assert')
const { base64ToUint8Array } = require('../utils/base64ToPath.js')

// 用 Buffer 编码得 base64，再各自解码对拍字节
function roundtrip(bytes) {
  const b64 = Buffer.from(bytes).toString('base64')
  const expected = [...Buffer.from(b64, 'base64')]
  const actual = [...base64ToUint8Array(b64)]
  return { b64, expected, actual }
}

test('三种 padding 长度都正确解码', () => {
  // 'a'→YQ==（==）、'ab'→YWI=（=）、'abc'→YWJj（无 padding）
  for (const s of ['', 'a', 'ab', 'abc', 'hello world', 'The quick brown fox jumps']) {
    const bytes = Buffer.from(s, 'utf8')
    const { b64, expected, actual } = roundtrip(bytes)
    assert.deepStrictEqual(actual, expected, `字符串 ${JSON.stringify(s)} → ${b64}`)
  }
})

test('二进制全字节 0..255 无损往返', () => {
  const bytes = Uint8Array.from({ length: 256 }, (_, i) => i)
  const { expected, actual } = roundtrip(bytes)
  assert.deepStrictEqual(actual, expected)
})

test('容忍换行/空白等非法字符', () => {
  const b64 = Buffer.from('hello world', 'utf8').toString('base64')
  const withWhitespace = b64.slice(0, 3) + '\n' + b64.slice(3, 6) + ' \t' + b64.slice(6)
  assert.deepStrictEqual(
    [...base64ToUint8Array(withWhitespace)],
    [...Buffer.from('hello world', 'utf8')],
  )
})

test('空串解码为空字节数组', () => {
  const out = base64ToUint8Array('')
  assert.strictEqual(out.length, 0)
})
