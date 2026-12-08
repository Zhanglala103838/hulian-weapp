const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { loadRegistry, resolveClosure, executeInit, executeAdd } = require('../scripts/cli')
const { mapPropTsType, renderComponentsDts, buildVsCodeHtmlData } = require('../scripts/generate-types')
const { checkDocSync } = require('../scripts/check-doc-sync')

test('CLI 依赖闭包解析：递归收集子组件、utils 与 store/api 耦合告警', () => {
  const registry = loadRegistry()

  // share-poster -> poster + icon + utils/scrollLock.js
  const c1 = resolveClosure(registry, { components: ['x-share-poster'] })
  assert.deepEqual(c1.errors, [])
  assert.deepEqual(c1.directComponents, ['share-poster'])
  assert.deepEqual(c1.transitiveComponents, ['icon', 'poster'])
  assert.deepEqual(c1.utils, ['utils/scrollLock.js'])

  // 区块 discovery-feed -> 5 个直接组件 + 子组件 icon + utils/scrollLock.js
  const c2 = resolveClosure(registry, { blocks: ['discovery-feed'] })
  assert.equal(c2.errors.length, 0)
  assert.ok(c2.components.includes('draggable-sheet'))
  assert.ok(c2.components.includes('icon'))
  assert.ok(c2.utils.includes('utils/scrollLock.js'))

  // 整页模板 account-profile-page -> 多级子组件 + uploadHelper + scrollLock + skeleton.wxss
  const c3 = resolveClosure(registry, { templates: ['account-profile-page'] })
  assert.equal(c3.errors.length, 0)
  assert.ok(c3.utils.includes('utils/uploadHelper.js'))
  assert.ok(c3.utils.includes('utils/scrollLock.js'))
  assert.ok(c3.styles.includes('styles/skeleton.wxss'))
  assert.ok(c3.warnings.storeCoupled.includes('nav-bar'))

  // 未知组件报错清晰
  const c4 = resolveClosure(registry, { components: ['non-existent-widget'] })
  assert.equal(c4.errors.length, 1)
})

test('CLI 按需拷贝落盘：init + add 幂等保护已有文件、生成子集 .d.ts 且拒绝写入母版自身', () => {
  const registry = loadRegistry()

  // 安全护栏：禁止把母版自身作为 --target
  assert.throws(() => {
    executeAdd({
      registry,
      request: { components: ['button'] },
      targetRoot: path.resolve(__dirname, '..'),
    })
  }, /不能是 hulian-weapp 母版仓库自身/)

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hulian-cli-test-'))
  try {
    const initRes = executeInit({ targetRoot: tmpDir, withThemes: true })
    assert.ok(initRes.report.created.includes('styles/tokens.wxss'))
    assert.ok(initRes.report.created.includes('styles/themes.wxss'))
    assert.ok(fs.existsSync(path.join(tmpDir, 'hulian.json')))

    // 模拟下游修改了品牌主色，验证后续 add 不会覆盖 styles/tokens.wxss
    const tokenPath = path.join(tmpDir, 'styles', 'tokens.wxss')
    fs.writeFileSync(tokenPath, '/* custom brand tokens */\n', 'utf8')

    const addRes = executeAdd({
      registry,
      request: { components: ['action-sheet', 'icon'] },
      targetRoot: tmpDir,
    })
    assert.equal(addRes.ok, true)
    assert.ok(fs.existsSync(path.join(tmpDir, 'components', 'action-sheet', 'index.js')))
    assert.ok(fs.existsSync(path.join(tmpDir, 'components', 'icon', 'icons.js')), '附属数据文件 icons.js 须一并拷入')
    assert.ok(fs.existsSync(path.join(tmpDir, 'utils', 'scrollLock.js')))
    assert.equal(fs.readFileSync(tokenPath, 'utf8'), '/* custom brand tokens */\n', '不得覆盖下游自定义 tokens.wxss')

    // 验证子集类型声明只包含已安装的 2 个组件
    const subsetDts = fs.readFileSync(path.join(tmpDir, 'types', 'hulian-components.d.ts'), 'utf8')
    assert.match(subsetDts, /@component-count 2/)
    assert.match(subsetDts, /export interface ActionSheetProps/)
    assert.match(subsetDts, /export interface IconProps/)

    // 二次重复执行默认跳过已存在文件
    const addAgain = executeAdd({
      registry,
      request: { components: ['action-sheet'] },
      targetRoot: tmpDir,
    })
    assert.equal(addAgain.report.created.length, 0)
    assert.ok(addAgain.report.skipped.length > 0)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})

test('类型生成器：字面量联合类型、optionalTypes 与 VS Code HTML Custom Data 映射准确', () => {
  assert.equal(
    mapPropTsType({ name: 'variant', type: 'String', enum: ['solid', 'outline'] }),
    "'solid' | 'outline' | (string & {})"
  )
  assert.equal(
    mapPropTsType({ name: 'value', type: 'any', optionalTypes: ['Array', 'String'] }),
    'any[] | string'
  )

  const sampleComp = [
    {
      name: 'demo-btn',
      path: 'components/demo-btn/index',
      category: 'base',
      categoryName: '基础',
      description: '示例按钮',
      propMeta: [
        { name: 'openType', type: 'String', default: '', enum: ['share', 'contact'] },
        { name: 'disabled', type: 'Boolean', default: false },
      ],
      events: ['click'],
    },
  ]
  const dts = renderComponentsDts(sampleComp, '2.0.0')
  assert.match(dts, /openType\?: 'share' \| 'contact' \| \(string & \{\}\);/)
  assert.match(dts, /click\?: \(event: HulianCustomEvent<any>\) => void;/)

  const htmlData = buildVsCodeHtmlData(sampleComp)
  assert.equal(htmlData.tags[0].name, 'x-demo-btn')
  const attrNames = htmlData.tags[0].attributes.map((a) => a.name)
  assert.ok(attrNames.includes('open-type'))
  assert.ok(attrNames.includes('openType'))
  assert.ok(attrNames.includes('bind:click'))
})

test('文档同步守卫 checkDocSync：可精准拦截滞后的 README 与官网统计卡数字', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hulian-docsync-'))
  try {
    fs.mkdirSync(path.join(tmpDir, 'docs'), { recursive: true })
    fs.mkdirSync(path.join(tmpDir, 'site'), { recursive: true })
    const fakeLive = {
      summary: { components: 184, categories: 15, templates: 6, utils: 25, behaviors: 6 },
    }
    fs.writeFileSync(path.join(tmpDir, 'docs', 'registry.json'), JSON.stringify({ summary: fakeLive.summary }))
    fs.writeFileSync(path.join(tmpDir, 'README.md'), '内置 45 个久经验证的组件')
    fs.writeFileSync(path.join(tmpDir, 'site', 'index.html'), '<div class="stat"><b>45</b><span>内置组件</span></div>')

    const { violations } = checkDocSync(tmpDir, { liveRegistry: fakeLive })
    const kinds = violations.map((v) => v.kind)
    assert.ok(kinds.includes('stale-readme-components'))
    assert.ok(kinds.includes('legacy-readme-count'))
    assert.ok(kinds.includes('stale-site-hero-stat'))
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})
