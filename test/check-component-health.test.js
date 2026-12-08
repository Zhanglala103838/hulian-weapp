const test = require('node:test')
const assert = require('node:assert/strict')
const { checkComponentSource } = require('../scripts/check-component-health')

test('拦截 root-portal 裸 var(--token) 无 fallback', () => {
  const v = checkComponentSource({
    name: 'demo-modal',
    wxml: '<root-portal><view class="box"></view></root-portal>',
    wxss: '.box { color: var(--color-text); background: var(--color-bg-card, #ffffff); }',
  })
  assert.equal(v.length, 1)
  assert.equal(v[0].kind, 'root-portal-bare-var')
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
