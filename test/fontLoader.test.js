// test/fontLoader.test.js — 运行时自托管字体加载器单测
const test = require('node:test')
const assert = require('node:assert/strict')
const { normalizeFontBase, buildFontSources, loadFontFaces } = require('../utils/fontLoader')

test('normalizeFontBase 与 buildFontSources 斜杠容错与描述项生成', () => {
  assert.equal(normalizeFontBase('https://cdn.test.com/', '/storage/fonts/'), 'https://cdn.test.com/storage/fonts/')
  assert.equal(normalizeFontBase('https://cdn.test.com'), 'https://cdn.test.com/')

  const list = buildFontSources(
    [
      { family: 'Serif Display', file: 'serif-400.woff2' },
      { family: 'Serif Display', url: 'https://other.cdn.com/serif-700.woff2', weight: '700' },
    ],
    'https://cdn.test.com',
    'fonts'
  )
  assert.equal(list.length, 2)
  assert.equal(list[0].source, 'url("https://cdn.test.com/fonts/serif-400.woff2")')
  assert.equal(list[0].weight, '400')
  assert.equal(list[1].source, 'url("https://other.cdn.com/serif-700.woff2")')
  assert.equal(list[1].weight, '700')
})

test('loadFontFaces：全部成功返回 true，任一失败或无 wx.loadFontFace 静默返回 false', async () => {
  const fonts = [{ family: 'Brand Sans', file: 'brand.woff2' }]
  const ok = await loadFontFaces(fonts, {
    baseUrl: 'https://cdn.test.com',
    wxApi: { loadFontFace: ({ success }) => success() },
  })
  assert.equal(ok, true)

  const failed = await loadFontFaces(fonts, {
    baseUrl: 'https://cdn.test.com',
    wxApi: { loadFontFace: ({ fail }) => fail(new Error('offline')) },
  })
  assert.equal(failed, false)

  const noApi = await loadFontFaces(fonts, { wxApi: null })
  assert.equal(noApi, false)
})
