#!/usr/bin/env node
// scripts/cli.js — hulian-weapp 按需取用 CLI（类 shadcn 源码拷贝 + 递归依赖闭包解析 + 子集 .d.ts 类型生成）
const fs = require('fs')
const path = require('path')
const { renderComponentsDts, buildVsCodeHtmlData } = require('./generate-types')

const SOURCE_ROOT = path.resolve(__dirname, '..')

function loadRegistry(sourceRoot = SOURCE_ROOT) {
  const regPath = path.join(sourceRoot, 'docs', 'registry.json')
  if (fs.existsSync(regPath)) {
    return JSON.parse(fs.readFileSync(regPath, 'utf8'))
  }
  return require('./generate-registry').buildRegistry()
}

function normalizeCompName(raw) {
  return String(raw || '')
    .trim()
    .replace(/^x-/, '')
}

function parseArgs(argv) {
  const positional = []
  const opts = {
    blocks: [],
    templates: [],
    categories: [],
    target: '',
    overwrite: false,
    dryRun: false,
    withTypes: true,
    withThemes: false,
    json: false,
    help: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') {
      opts.help = true
    } else if (arg === '-f' || arg === '--overwrite') {
      opts.overwrite = true
    } else if (arg === '--dry-run') {
      opts.dryRun = true
    } else if (arg === '--no-types') {
      opts.withTypes = false
    } else if (arg === '--with-themes') {
      opts.withThemes = true
    } else if (arg === '--json') {
      opts.json = true
    } else if (arg === '--target' || arg === '-t') {
      opts.target = argv[++i] || ''
    } else if (arg.startsWith('--target=')) {
      opts.target = arg.slice('--target='.length)
    } else if (arg === '--block' || arg === '-b') {
      const val = argv[++i] || ''
      opts.blocks.push(...val.split(',').map((s) => s.trim()).filter(Boolean))
    } else if (arg.startsWith('--block=')) {
      opts.blocks.push(...arg.slice('--block='.length).split(',').map((s) => s.trim()).filter(Boolean))
    } else if (arg === '--template') {
      const val = argv[++i] || ''
      opts.templates.push(...val.split(',').map((s) => s.trim()).filter(Boolean))
    } else if (arg.startsWith('--template=')) {
      opts.templates.push(...arg.slice('--template='.length).split(',').map((s) => s.trim()).filter(Boolean))
    } else if (arg === '--category' || arg === '-c') {
      const val = argv[++i] || ''
      opts.categories.push(...val.split(',').map((s) => s.trim()).filter(Boolean))
    } else if (arg.startsWith('--category=')) {
      opts.categories.push(...arg.slice('--category='.length).split(',').map((s) => s.trim()).filter(Boolean))
    } else if (!arg.startsWith('-')) {
      positional.push(arg)
    }
  }

  return {
    command: positional[0] || 'help',
    items: positional.slice(1),
    opts,
  }
}

/**
 * 解析组件 / 区块 / 整页模板的完整传递依赖闭包
 */
function resolveClosure(registry, request = {}) {
  const compMap = new Map(registry.components.map((c) => [c.name, c]))
  const blockMap = new Map((registry.blocks || []).map((b) => [b.id, b]))
  const tplMap = new Map((registry.templates || []).map((t) => [t.name, t]))

  const seedComponents = []
  const selectedTemplates = []
  const selectedBlocks = []
  const errors = []

  // 1. 直接指定组件
  for (const raw of request.components || []) {
    const name = normalizeCompName(raw)
    if (!name) continue
    if (!compMap.has(name)) {
      errors.push(`未知组件 "${raw}"（运行 hulian-weapp list 查看全部 ${registry.components.length} 个组件）`)
      continue
    }
    seedComponents.push(name)
  }

  // 2. 按类目拉取
  for (const catId of request.categories || []) {
    const matched = registry.components.filter((c) => c.category === catId)
    if (matched.length === 0) {
      errors.push(`未知组件类目 "${catId}"`)
      continue
    }
    for (const c of matched) seedComponents.push(c.name)
  }

  // 3. 按业务区块拉取
  for (const blockId of request.blocks || []) {
    const block = blockMap.get(blockId)
    if (!block) {
      errors.push(`未知业务区块 "${blockId}"（可选: ${[...blockMap.keys()].join(', ')}）`)
      continue
    }
    selectedBlocks.push(block)
    for (const c of block.components || []) seedComponents.push(c)
  }

  // 4. 按整页模板拉取
  const styleSet = new Set(['styles/tokens.wxss'])
  const utilSet = new Set()
  for (const tplName of request.templates || []) {
    const tpl = tplMap.get(tplName)
    if (!tpl) {
      errors.push(`未知整页模板 "${tplName}"（可选: ${[...tplMap.keys()].join(', ')}）`)
      continue
    }
    selectedTemplates.push(tpl)
    const deps = tpl.dependencies || {}
    for (const c of deps.components || []) seedComponents.push(c)
    for (const u of deps.utils || []) utilSet.add(u)
    for (const s of deps.styles || []) styleSet.add(s)
  }

  // 5. BFS 递归解析子组件与工具依赖
  const visitedComps = new Set()
  const queue = [...seedComponents]
  const storeCoupled = []
  const apiCoupled = []

  while (queue.length > 0) {
    const name = queue.shift()
    if (visitedComps.has(name)) continue
    const meta = compMap.get(name)
    if (!meta) {
      errors.push(`依赖的子组件 "${name}" 在注册表中不存在`)
      continue
    }
    visitedComps.add(name)
    const deps = meta.dependencies || {}
    for (const sub of deps.components || []) {
      if (!visitedComps.has(sub)) queue.push(sub)
    }
    for (const u of deps.utils || []) utilSet.add(u)
    for (const b of deps.behaviors || []) utilSet.add(b)
    if (deps.store) storeCoupled.push(name)
    if (Array.isArray(deps.api) && deps.api.length > 0) {
      apiCoupled.push({ component: name, api: deps.api })
    }
  }

  const directSet = new Set(seedComponents)
  const allComponents = [...visitedComps].sort()
  const transitiveOnly = allComponents.filter((n) => !directSet.has(n))

  return {
    errors,
    directComponents: [...directSet].filter((n) => visitedComps.has(n)).sort(),
    transitiveComponents: transitiveOnly,
    components: allComponents,
    templates: selectedTemplates.map((t) => t.name).sort(),
    blocks: selectedBlocks.map((b) => b.id).sort(),
    utils: [...utilSet].sort(),
    styles: [...styleSet].sort(),
    warnings: {
      storeCoupled: storeCoupled.sort(),
      apiCoupled,
    },
  }
}

function copyFileSafe(srcFile, destFile, { overwrite = false, dryRun = false } = {}) {
  const exists = fs.existsSync(destFile)
  if (exists && !overwrite) {
    return 'skipped'
  }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(destFile), { recursive: true })
    fs.copyFileSync(srcFile, destFile)
  }
  return exists ? 'overwritten' : 'created'
}

function copyDirRecursive(srcDir, destDir, opts, report, relPrefix) {
  if (!fs.existsSync(srcDir)) return
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue
    const srcFull = path.join(srcDir, entry.name)
    const destFull = path.join(destDir, entry.name)
    const relPath = `${relPrefix}/${entry.name}`
    if (entry.isDirectory()) {
      copyDirRecursive(srcFull, destFull, opts, report, relPath)
    } else if (entry.isFile()) {
      const status = copyFileSafe(srcFull, destFull, opts)
      report[status].push(relPath)
    }
  }
}

function syncTargetSubsetTypes(targetRoot, registry, { dryRun = false } = {}) {
  const targetCompRoot = path.join(targetRoot, 'components')
  const installedNames = new Set()
  if (fs.existsSync(targetCompRoot)) {
    for (const entry of fs.readdirSync(targetCompRoot, { withFileTypes: true })) {
      if (entry.isDirectory()) installedNames.add(entry.name)
    }
  }
  const subset = registry.components.filter((c) => installedNames.has(c.name))
  if (subset.length === 0) return []

  const written = ['types/hulian-components.d.ts', 'types/hulian.html-data.json']
  if (!dryRun) {
    const typesDir = path.join(targetRoot, 'types')
    fs.mkdirSync(typesDir, { recursive: true })
    fs.writeFileSync(path.join(typesDir, 'hulian-components.d.ts'), renderComponentsDts(subset), 'utf8')
    fs.writeFileSync(
      path.join(typesDir, 'hulian.html-data.json'),
      JSON.stringify(buildVsCodeHtmlData(subset), null, 2) + '\n',
      'utf8'
    )
  }
  return written
}

function executeInit({ targetRoot, sourceRoot = SOURCE_ROOT, overwrite = false, dryRun = false, withThemes = false }) {
  const absTarget = path.resolve(targetRoot)
  if (absTarget === path.resolve(sourceRoot)) {
    throw new Error('目标目录不能是 hulian-weapp 母版仓库自身，请通过 --target 指定外部小程序项目路径')
  }

  const report = { created: [], overwritten: [], skipped: [] }
  const styleFiles = ['styles/tokens.wxss']
  if (withThemes) styleFiles.push('styles/themes.wxss')

  for (const rel of styleFiles) {
    const status = copyFileSafe(path.join(sourceRoot, rel), path.join(absTarget, rel), { overwrite, dryRun })
    report[status].push(rel)
  }

  const manifestRel = 'hulian.json'
  const manifestDest = path.join(absTarget, manifestRel)
  if (!fs.existsSync(manifestDest) || overwrite) {
    if (!dryRun) {
      fs.mkdirSync(absTarget, { recursive: true })
      fs.writeFileSync(
        manifestDest,
        JSON.stringify(
          {
            $schema: 'https://hulian-weapp.local/schema/hulian.json',
            componentsDir: 'components',
            stylesDir: 'styles',
            types: true,
          },
          null,
          2
        ) + '\n',
        'utf8'
      )
    }
    report[fs.existsSync(manifestDest) && overwrite ? 'overwritten' : 'created'].push(manifestRel)
  } else {
    report.skipped.push(manifestRel)
  }

  return { targetRoot: absTarget, report }
}

function executeAdd({
  registry,
  request,
  targetRoot,
  sourceRoot = SOURCE_ROOT,
  overwrite = false,
  dryRun = false,
  withTypes = true,
}) {
  const absTarget = path.resolve(targetRoot)
  if (absTarget === path.resolve(sourceRoot)) {
    throw new Error('目标目录不能是 hulian-weapp 母版仓库自身，请通过 --target <dir> 指定要拷入的目标小程序项目')
  }

  const closure = resolveClosure(registry, request)
  if (closure.errors.length > 0) {
    return { ok: false, closure, report: null }
  }
  if (closure.components.length === 0 && closure.templates.length === 0) {
    return {
      ok: false,
      closure: { ...closure, errors: ['未指定任何组件、区块或页面模板'] },
      report: null,
    }
  }

  const report = { created: [], overwritten: [], skipped: [], typesUpdated: [] }
  const copyOpts = { overwrite, dryRun }

  // 1. 样式文件（tokens.wxss 默认确保存在，不强制覆盖下游自定义品牌色）
  for (const relStyle of closure.styles) {
    const srcStyle = path.join(sourceRoot, relStyle)
    if (!fs.existsSync(srcStyle)) continue
    const status = copyFileSafe(srcStyle, path.join(absTarget, relStyle), {
      overwrite: relStyle === 'styles/tokens.wxss' ? false : overwrite,
      dryRun,
    })
    report[status].push(relStyle)
  }

  // 2. 依赖的 utils / behaviors
  for (const relUtil of closure.utils) {
    const srcUtil = path.join(sourceRoot, relUtil)
    if (!fs.existsSync(srcUtil)) continue
    const status = copyFileSafe(srcUtil, path.join(absTarget, relUtil), copyOpts)
    report[status].push(relUtil)
  }

  // 3. 全部组件目录（含递归子目录与附属数据文件如 icons.js / areaData.js / lib/*）
  for (const compName of closure.components) {
    copyDirRecursive(
      path.join(sourceRoot, 'components', compName),
      path.join(absTarget, 'components', compName),
      copyOpts,
      report,
      `components/${compName}`
    )
  }

  // 4. 整页模板（落 templates/<name>，方便用户放入 pages/ 并改业务接口）
  for (const tplName of closure.templates) {
    copyDirRecursive(
      path.join(sourceRoot, 'templates', tplName),
      path.join(absTarget, 'templates', tplName),
      copyOpts,
      report,
      `templates/${tplName}`
    )
  }

  // 5. 生成目标项目已安装子集的 .d.ts 与 VS Code HTML Custom Data
  if (withTypes) {
    if (dryRun) {
      report.typesUpdated.push('types/hulian-components.d.ts', 'types/hulian.html-data.json')
    } else {
      report.typesUpdated.push(...syncTargetSubsetTypes(absTarget, registry, { dryRun }))
    }
  }

  return {
    ok: true,
    targetRoot: absTarget,
    closure,
    report,
  }
}

function printHelp() {
  console.log(`hulian-weapp — 微信小程序原生组件按需取用 CLI

用法:
  node scripts/cli.js list [--category <cat>] [--json]
  node scripts/cli.js info <component>
  node scripts/cli.js init --target <dir> [--with-themes] [--overwrite] [--dry-run]
  node scripts/cli.js add <component...> --target <dir> [--overwrite] [--dry-run] [--no-types]
  node scripts/cli.js add --block <block-id> --target <dir>
  node scripts/cli.js add --template <template-name> --target <dir>
  node scripts/cli.js add --category <category-id> --target <dir>

选项:
  -t, --target <dir>       目标微信小程序项目根目录（必填，如 ../my-app）
  -b, --block <id>         按高频业务区块拉取整组组件（逗号分隔多个）
      --template <name>    拉取整页模板及其依赖的全部组件、utils 与 skeleton 样式
  -c, --category <id>      按类目批量拉取组件（如 forms-kit / overlay / ai）
  -f, --overwrite          覆盖目标项目中已存在的同名组件/工具文件（styles/tokens.wxss 始终保护不覆盖）
      --dry-run            仅预览依赖闭包与将写入的文件清单，不实际落盘
      --no-types           跳过在目标项目生成 types/hulian-components.d.ts
`)
}

function runCli(argv = process.argv.slice(2)) {
  const { command, items, opts } = parseArgs(argv)
  if (opts.help || command === 'help') {
    printHelp()
    return 0
  }

  const registry = loadRegistry()

  if (command === 'list') {
    const comps = opts.categories.length
      ? registry.components.filter((c) => opts.categories.includes(c.category))
      : registry.components
    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            summary: registry.summary,
            categories: registry.categories,
            blocks: registry.blocks,
            templates: registry.templates,
            components: comps.map((c) => ({ name: c.name, category: c.category, description: c.description })),
          },
          null,
          2
        )
      )
      return 0
    }
    console.log(
      `Hulian Weapp 资产总览: ${registry.summary.components} 组件 (${registry.summary.categories} 类目) · ${registry.summary.blocks} 业务区块 · ${registry.summary.templates} 整页模板\n`
    )
    const grouped = new Map()
    for (const c of comps) {
      const list = grouped.get(c.category) || []
      list.push(c.name)
      grouped.set(c.category, list)
    }
    for (const [cat, names] of grouped.entries()) {
      console.log(`  [${cat}] (${names.length}): ${names.join(', ')}`)
    }
    if (!opts.categories.length) {
      console.log(`\n业务区块 (--block): ${(registry.blocks || []).map((b) => b.id).join(', ')}`)
      console.log(`整页模板 (--template): ${(registry.templates || []).map((t) => t.name).join(', ')}`)
    }
    return 0
  }

  if (command === 'info') {
    const targetName = normalizeCompName(items[0])
    const comp = registry.components.find((c) => c.name === targetName)
    if (!comp) {
      console.error(`[hulian-weapp] 未找到组件 "${items[0] || ''}"`)
      return 1
    }
    const closure = resolveClosure(registry, { components: [comp.name] })
    console.log(`<x-${comp.name}> [${comp.categoryName}] — ${comp.description}`)
    console.log(`路径: ${comp.path}`)
    console.log(
      `Props (${comp.propMeta.length}): ${
        comp.propMeta
          .map((p) => `${p.name}:${p.enum ? p.enum.join('|') : p.type}${p.default !== undefined ? `=${JSON.stringify(p.default)}` : ''}`)
          .join(', ') || '无'
      }`
    )
    console.log(`Events (${comp.events.length}): ${comp.events.map((e) => `bind:${e}`).join(', ') || '无'}`)
    console.log(`传递子组件: ${closure.transitiveComponents.join(', ') || '无'}`)
    console.log(`工具依赖: ${closure.utils.join(', ') || '无'}`)
    return 0
  }

  if (command === 'init') {
    const targetRoot = opts.target || process.cwd()
    const res = executeInit({
      targetRoot,
      overwrite: opts.overwrite,
      dryRun: opts.dryRun,
      withThemes: opts.withThemes,
    })
    const prefix = opts.dryRun ? '[dry-run] ' : ''
    console.log(`${prefix}已在 ${res.targetRoot} 初始化 Hulian Weapp 设计 Token:`)
    for (const f of res.report.created) console.log(`  + ${f}`)
    for (const f of res.report.overwritten) console.log(`  ~ ${f} (overwritten)`)
    for (const f of res.report.skipped) console.log(`  = ${f} (exists, skipped)`)
    console.log(`\n下一步: 请确认目标项目的 app.wxss 顶部已引入:\n  @import "/styles/tokens.wxss";`)
    return 0
  }

  if (command === 'add') {
    const targetRoot = opts.target || process.cwd()
    const res = executeAdd({
      registry,
      request: {
        components: items,
        blocks: opts.blocks,
        templates: opts.templates,
        categories: opts.categories,
      },
      targetRoot,
      overwrite: opts.overwrite,
      dryRun: opts.dryRun,
      withTypes: opts.withTypes,
    })

    if (!res.ok) {
      for (const err of res.closure.errors) console.error(`[hulian-weapp] ✗ ${err}`)
      return 1
    }

    const { closure, report } = res
    const prefix = opts.dryRun ? '[dry-run] ' : ''
    console.log(
      `${prefix}依赖闭包解析完成 → 目标目录: ${res.targetRoot}\n` +
        `  组件 (${closure.components.length}): ${closure.components.join(', ')}` +
        (closure.transitiveComponents.length ? ` (含自动解析子组件: ${closure.transitiveComponents.join(', ')})` : '') +
        (closure.utils.length ? `\n  工具 (${closure.utils.length}): ${closure.utils.join(', ')}` : '') +
        (closure.templates.length ? `\n  模板 (${closure.templates.length}): ${closure.templates.join(', ')}` : '')
    )

    console.log(
      `  文件变更: 新增 ${report.created.length} · 覆盖 ${report.overwritten.length} · 跳过已存在 ${report.skipped.length}` +
        (report.typesUpdated.length ? ` · 类型同步 (${report.typesUpdated.join(', ')})` : '')
    )

    if (closure.warnings.storeCoupled.length > 0) {
      console.warn(
        `\n[提示] 组件 ${closure.warnings.storeCoupled.join(', ')} 引用了 store/index 与 mobx-miniprogram-bindings；若目标项目未使用 mobx 全局态，请一并拷入 store/index.js 或将对应字段改为普通 properties。`
      )
    }
    if (closure.warnings.apiCoupled.length > 0) {
      for (const item of closure.warnings.apiCoupled) {
        console.warn(`[提示] 组件 ${item.component} 引用了 ${item.api.join(', ')}，请在目标项目按实际登录接口替换。`)
      }
    }

    if (closure.directComponents.length > 0) {
      const ucSnippet = {}
      for (const name of closure.directComponents) {
        ucSnippet[`x-${name}`] = `/components/${name}/index`
      }
      console.log(`\n页面/组件 index.json 注册片段:\n"usingComponents": ${JSON.stringify(ucSnippet, null, 2)}`)
    }
    return 0
  }

  console.error(`[hulian-weapp] 未知子命令 "${command}"（运行 --help 查看帮助）`)
  return 1
}

if (require.main === module) {
  try {
    const code = runCli()
    process.exit(code)
  } catch (err) {
    console.error(`[hulian-weapp] ✗ ${err.message}`)
    process.exit(1)
  }
}

module.exports = {
  loadRegistry,
  normalizeCompName,
  parseArgs,
  resolveClosure,
  executeInit,
  executeAdd,
  runCli,
}
