// test/check-skyline-compat.test.js — Skyline 兼容性扫描器单测（node:test，零依赖）
const { test } = require('node:test')
const assert = require('node:assert')
const path = require('node:path')
const { scanSkylineCompat } = require('../scripts/check-skyline-compat.js')

const FIX = path.join(__dirname, 'fixtures', 'skyline-compat')

test('clean fixture 无 violation', () => {
  const { violations } = scanSkylineCompat(path.join(FIX, 'clean'))
  assert.strictEqual(violations.length, 0)
})

test('dirty fixture 命中三类：vant 引用 / 属性选择器 / 通配符', () => {
  const { violations } = scanSkylineCompat(path.join(FIX, 'dirty'))
  const kinds = new Set(violations.map(v => v.kind))
  assert.ok(kinds.has('vant-ref'), '应命中 vant 引用（wxml 标签 + json 声明）')
  assert.ok(kinds.has('attr-selector'), '应命中属性选择器 [disabled]')
  assert.ok(kinds.has('universal-selector'), '应命中通配符 *')
})

test('每条 violation 带 file/line/kind/snippet', () => {
  const { violations } = scanSkylineCompat(path.join(FIX, 'dirty'))
  for (const v of violations) {
    assert.ok(v.file && typeof v.line === 'number' && v.kind && v.snippet)
  }
})
