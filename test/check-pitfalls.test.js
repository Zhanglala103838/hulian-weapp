const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { scanSource, scanRepo } = require('../scripts/check-pitfalls')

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

test('拦截自定义组件 WXSS 中禁用的标签 / ID / 属性 / 通配符选择器，放行 :host 与 @keyframes', () => {
  const wxss = [
    ':host { display: block; }',
    '.ok, .ok::after, :host(.dark) .child:not(.active) { color: red; }',
    '@keyframes spin { from { opacity: 0; } 50%, 100% { opacity: 1; } }',
    '@media (prefers-reduced-motion: reduce) {',
    '  .bg-cols-2 > view { width: 48.5%; }',
    '}',
    '#bad-id { color: blue; }',
    '.btn[disabled] { opacity: 0.4; }',
    '.box > * { box-sizing: border-box; }',
    'button.ok-exempt { margin: 0; } /* allow-pitfall */',
  ].join('\n')
  const violations = scanSource(wxss, 'components/demo/index.wxss')
  assert.equal(violations.length, 4)
  assert.deepEqual(
    violations.map((v) => v.line),
    [5, 7, 8, 9]
  )
  assert.ok(violations.every((v) => v.kind === 'component-wxss-selector'))
})

test('拦截传给子组件属性的类型不兼容字面量与页面初始 data 未声明字段', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pitfall-props-'))
  try {
    const compDir = path.join(tmp, 'components', 'calendar')
    const pageDir = path.join(tmp, 'pages', 'demo')
    fs.mkdirSync(compDir, { recursive: true })
    fs.mkdirSync(pageDir, { recursive: true })

    fs.writeFileSync(path.join(tmp, 'app.json'), JSON.stringify({ pages: ['pages/demo/index'] }))
    fs.writeFileSync(path.join(compDir, 'index.json'), JSON.stringify({ component: true }))
    fs.writeFileSync(
      path.join(compDir, 'index.js'),
      'Component({ properties: { markedDates: { type: Array, value: [] }, max: Number } })'
    )
    fs.writeFileSync(path.join(compDir, 'index.wxml'), '<view class="c"></view>')

    fs.writeFileSync(
      path.join(pageDir, 'index.json'),
      JSON.stringify({ usingComponents: { 'x-calendar': '/components/calendar/index' } })
    )
    fs.writeFileSync(
      path.join(pageDir, 'index.js'),
      'Page({ data: { wrongType: "not-an-array" }, onLoad() { this.setData({ calMarked: [] }) } })'
    )
    fs.writeFileSync(
      path.join(pageDir, 'index.wxml'),
      [
        '<x-calendar markedDates="{{calMarked}}" />',
        '<x-calendar markedDates="{{wrongType}}" />',
        '<x-calendar max="abc" />',
        '<x-calendar max="12" />',
      ].join('\n')
    )

    const violations = scanRepo(tmp)
    assert.equal(violations.length, 3)
    assert.deepEqual(
      violations.map((v) => v.line),
      [1, 2, 3]
    )
    assert.ok(violations.every((v) => v.kind === 'incompatible-component-prop'))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
