const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { checkComponentSource, scanPagePortalBareVars, isPortalDisabledForTag } = require('../scripts/check-component-health')

test('拦截直接与间接(嵌套 base-popup) root-portal 裸 var(--token) 无 fallback', () => {
  const v = checkComponentSource({
    name: 'demo-modal',
    wxml: '<root-portal><view class="box"></view></root-portal>',
    wxss: '.box { color: var(--color-text); background: var(--color-bg-card, #ffffff); }',
  })
  assert.equal(v.length, 1)
  assert.equal(v[0].kind, 'root-portal-bare-var')

  const vTransitive = checkComponentSource({
    name: 'demo-wrapped-popup',
    wxml: '<x-base-popup><view class="slot"></view></x-base-popup>',
    wxss: '.slot { padding: var(--space-md); }',
    transitiveRootPortal: true,
  })
  assert.equal(vTransitive.length, 1)
  assert.equal(vTransitive[0].kind, 'root-portal-bare-var')
})

test('拦截 <button> 缺少 width !important 与 <slot> fallback', () => {
  const v = checkComponentSource({
    name: 'demo-btn',
    wxml: '<button class="b">go</button><slot name="x"><view>fallback</view></slot>',
    wxss: '.b { width: 100%; }',
  })
  assert.deepEqual(
    v.map((x) => x.kind).sort(),
    ['button-missing-width', 'slot-fallback-node']
  )
})

test('拦截硬编码 hex 但放行 #fff/#000 和 var fallback', () => {
  const v = checkComponentSource({
    name: 'demo-card',
    wxml: '<view class="c"></view>',
    wxss: [
      '.a { color: #ffffff; background: #000; }',
      '.b { color: var(--color-text, #1d1d1f); }',
      '.c { color: #171C61; }',
    ].join('\n'),
  })
  assert.equal(v.length, 1)
  assert.equal(v[0].kind, 'hardcode-hex-in-wxss')
})

test('拦截页面级 <root-portal> 子树对应的 WXSS 裸 var(--token)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portal-page-'))
  try {
    const pageDir = path.join(tmp, 'pages', 'detail')
    fs.mkdirSync(pageDir, { recursive: true })
    fs.writeFileSync(
      path.join(pageDir, 'index.wxml'),
      '<view class="main"><text class="title">hi</text></view><root-portal><view class="cta-bar"><view class="cta-btn">go</view></view></root-portal>'
    )
    fs.writeFileSync(
      path.join(pageDir, 'index.wxss'),
      [
        '.title { color: var(--color-text); }',
        '.cta-bar { background: var(--canvas); }',
        '.cta-btn { color: var(--ink, #0E1F18); }',
      ].join('\n')
    )
    const v = scanPagePortalBareVars(tmp)
    assert.equal(v.length, 1)
    assert.equal(v[0].kind, 'page-root-portal-bare-var')
    assert.equal(v[0].line, 2)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('显式声明 use-portal="{{false}}" 的子组件引用不传播间接 root-portal 限制', () => {
  assert.equal(
    isPortalDisabledForTag('<x-base-popup show="{{show}}" use-portal="{{false}}"></x-base-popup>', 'x-base-popup'),
    true
  )
  assert.equal(
    isPortalDisabledForTag('<x-base-popup show="{{show}}"></x-base-popup>', 'x-base-popup'),
    false
  )
})

test('页面级扫描：跳过自闭合 <x-bottom-bar /> 与 use-portal="{{false}}"，不误吞中间普通节点', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portal-page-selfclose-'))
  try {
    const pageDir = path.join(tmp, 'pages', 'order')
    fs.mkdirSync(pageDir, { recursive: true })
    fs.writeFileSync(
      path.join(pageDir, 'index.wxml'),
      [
        '<x-bottom-bar spacer="{{true}}" />',
        '<view class="normal-card">normal</view>',
        '<x-bottom-bar use-portal="{{false}}"><view class="inline-bar">ok</view></x-bottom-bar>',
      ].join('\n')
    )
    fs.writeFileSync(
      path.join(pageDir, 'index.wxss'),
      [
        '.normal-card { color: var(--color-text); }',
        '.inline-bar { background: var(--color-bg-card); }',
      ].join('\n')
    )
    const v = scanPagePortalBareVars(tmp)
    assert.deepEqual(v, [])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
