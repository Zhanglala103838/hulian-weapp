// test/url.test.js — 媒体 / 资源 URL 协议归一与 web-view 外链白名单校验单测
const test = require('node:test')
const assert = require('node:assert/strict')
const { absUrl, decodeDeep, isAllowedWebviewUrl } = require('../utils/url')

test('协议相对 // 按 serverUrl 补齐协议；根相对 / 拼接 serverUrl', () => {
  assert.equal(absUrl('//cdn.test.com/a.png', 'https://api.test.com/'), 'https://cdn.test.com/a.png')
  assert.equal(absUrl('//127.0.0.1:8000/a.png', 'http://127.0.0.1:8000'), 'http://127.0.0.1:8000/a.png')
  assert.equal(absUrl('/storage/a.webp', 'https://api.test.com/'), 'https://api.test.com/storage/a.webp')
})

test('已是绝对 URL / data URI / 空值保持原样或返回空串', () => {
  assert.equal(absUrl('https://oss.test.com/a.webp', 'https://api.test.com'), 'https://oss.test.com/a.webp')
  assert.equal(absUrl('data:image/png;base64,AAA', 'https://api.test.com'), 'data:image/png;base64,AAA')
  assert.equal(absUrl('', 'https://api.test.com'), '')
  assert.equal(absUrl(null, 'https://api.test.com'), '')
})

test('decodeDeep：多层编码逐层解开且上限 3 次、容忍非法 % 序列', () => {
  const once = encodeURIComponent('https://docs.example.com/a?x=1&y=2')
  const twice = encodeURIComponent(once)
  assert.equal(decodeDeep(twice), 'https://docs.example.com/a?x=1&y=2')
  assert.equal(decodeDeep('https://docs.example.com/%E0%A4%A'), 'https://docs.example.com/%E0%A4%A')
})

test('isAllowedWebviewUrl：强制 https:// 协议并精确匹配域名或子域名白名单', () => {
  assert.equal(isAllowedWebviewUrl('https://docs.example.com/policy'), true)
  assert.equal(isAllowedWebviewUrl('http://docs.example.com/policy'), false, '拒绝明文 http')
  assert.equal(isAllowedWebviewUrl('javascript:alert(1)'), false, '拒绝伪协议')
  assert.equal(isAllowedWebviewUrl('data:text/html,<h1>x</h1>'), false, '拒绝 data URI')

  const allow = ['example.com']
  assert.equal(isAllowedWebviewUrl('https://example.com/a', allow), true)
  assert.equal(isAllowedWebviewUrl('https://sub.example.com:8443/a', allow), true)
  assert.equal(isAllowedWebviewUrl('https://evil-example.com/a', allow), false, '防止后缀欺骗')
  assert.equal(isAllowedWebviewUrl('https://attacker.com/?next=https://example.com', allow), false)
})
