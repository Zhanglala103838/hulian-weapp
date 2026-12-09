const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { inferFontsFromDir, sanitizeCssToken, generateFontsWxss } = require('../scripts/gen-fonts-wxss')

test('gen-fonts-wxss：自动推导 .ttf 字体、内联 base64、过滤 CSS 注入字符并拦截越界路径', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hulian-fonts-'))
  try {
    const fontsDir = path.join(tmp, 'assets', 'fonts')
    fs.mkdirSync(fontsDir, { recursive: true })
    fs.writeFileSync(path.join(fontsDir, 'BrandSans-Variable.ttf'), Buffer.from('FAKE_TTF_BYTES'))

    const inferred = inferFontsFromDir(tmp)
    assert.equal(inferred.length, 1)
    assert.equal(inferred[0].family, 'Brand Sans')
    assert.equal(inferred[0].weight, '300 800')

    assert.equal(sanitizeCssToken('Evil"; } body { display:none; /*'), 'Evil  body  display:none /*')

    const res = generateFontsWxss({
      rootDir: tmp,
      fonts: [
        {
          family: 'Brand"; }\n@import "evil',
          file: 'assets/fonts/BrandSans-Variable.ttf',
          weight: '400; color:red',
          style: 'normal',
        },
      ],
    })
    assert.equal(res.count, 1)
    const css = fs.readFileSync(res.dest, 'utf8')
    assert.match(css, /font-family: "Brand @import evil";/)
    assert.match(css, /font-weight: 400 color:red;/)
    assert.match(css, /data:font\/ttf;base64,/)

    // 字体源文件与输出路径越界均必须拒绝
    assert.throws(() => {
      generateFontsWxss({
        rootDir: tmp,
        fonts: [{ family: 'Leak', file: '../outside.ttf' }],
      })
    }, /路径越界/)

    assert.throws(() => {
      generateFontsWxss({
        rootDir: tmp,
        fonts: inferred,
        outRel: '../escape.wxss',
      })
    }, /路径越界/)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
