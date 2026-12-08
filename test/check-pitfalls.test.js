const test = require('node:test')
const assert = require('node:assert/strict')
const { scanSource } = require('../scripts/check-pitfalls')

test('命中 4 类微信踩坑违例', () => {
  const tabPaths = new Set(['pages/home/index', '/pages/home/index'])
  const jsSample = [
    'const info = wx.getSystemInfoSync()',
    "const d = new Date('2026-12-08')",
    "wx.navigateTo({ url: '/pages/home/index?a=1' })",
  ].join('\n')
  const jsViolations = scanSource(jsSample, 'pages/demo/x.js', tabPaths)
  assert.deepEqual(
    jsViolations.map((v) => v.kind),
    ['deprecated-system-info', 'ios-hyphen-date', 'navigate-to-tabbar']
  )

  const wxmlViolations = scanSource('<input auto-focus value="{{v}}" />', 'pages/demo/x.wxml', tabPaths)
  assert.deepEqual(wxmlViolations.map((v) => v.kind), ['deprecated-autofocus'])
})

test('注释与 allow-pitfall 豁免不误报', () => {
  const tabPaths = new Set(['/pages/home/index'])
  const sample = [
    '// wx.getSystemInfoSync() 注释不应报错',
    "const d = new Date('2026/12/08')",
    'wx.getSystemInfo() // allow-pitfall',
  ].join('\n')
  const violations = scanSource(sample, 'utils/ok.js', tabPaths)
  assert.equal(violations.length, 0)
})
