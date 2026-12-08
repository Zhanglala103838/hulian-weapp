#!/usr/bin/env node
// scripts/generate-registry.js — 生成 docs/registry.json（四层基座单一数据源：Themes / Components / Blocks / Templates / Utils / Behaviors）
const fs = require('fs')
const path = require('path')
const espree = require('espree')

const root = path.resolve(__dirname, '..')

function listDirs(rel) {
  const full = path.join(root, rel)
  if (!fs.existsSync(full)) return []
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()
}

function listFiles(rel, extRe) {
  const full = path.join(root, rel)
  if (!fs.existsSync(full)) return []
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isFile() && extRe.test(d.name))
    .map((d) => d.name)
    .sort()
}

function loadDemoCatalog() {
  const demoPath = path.join(root, 'pages', 'demo', 'index.js')
  const map = new Map()
  const categories = []
  if (!fs.existsSync(demoPath)) return { map, categories }

  const src = fs.readFileSync(demoPath, 'utf8')
  const ast = espree.parse(src, { ecmaVersion: 2022, sourceType: 'module' })

  for (const node of ast.body) {
    if (node.type !== 'VariableDeclaration') continue
    for (const decl of node.declarations) {
      if (decl.id.type === 'Identifier' && decl.id.name === 'SEARCH_INDEX' && decl.init && decl.init.type === 'ArrayExpression') {
        for (const el of decl.init.elements) {
          if (!el || el.type !== 'ObjectExpression') continue
          const item = {}
          for (const p of el.properties) {
            if (p.type === 'Property' && p.key.type === 'Identifier' && p.value.type === 'Literal') {
              item[p.key.name] = p.value.value
            }
          }
          if (item.name) map.set(item.name, item)
        }
      }
      if (decl.id.type === 'Identifier' && decl.id.name === 'CAT_DEFS' && decl.init && decl.init.type === 'ArrayExpression') {
        for (const el of decl.init.elements) {
          if (!el || el.type !== 'ObjectExpression') continue
          const cat = {}
          for (const p of el.properties) {
            if (p.type === 'Property' && p.key.type === 'Identifier' && p.value.type === 'Literal') {
              cat[p.key.name] = p.value.value
            }
          }
          if (cat.id) categories.push(cat)
        }
      }
    }
  }
  return { map, categories }
}

function astLiteralValue(node) {
  if (!node) return undefined
  if (node.type === 'Literal') return node.value
  if (node.type === 'UnaryExpression' && node.operator === '-' && node.argument.type === 'Literal') {
    return -node.argument.value
  }
  if (node.type === 'ArrayExpression' && node.elements.length === 0) return []
  if (node.type === 'ObjectExpression' && node.properties.length === 0) return {}
  return undefined
}

function parseEnumFromComment(text) {
  if (!text) return null
  const clean = text.trim()
  const m = clean.match(/^['"]?([a-zA-Z0-9_-]+)['"]?(?:\s*\|\s*['"]?([a-zA-Z0-9_-]+)['"]?)+$/)
  if (!m) return null
  return clean.split('|').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
}

function parseHeaderDescription(jsSource, compName) {
  const firstLine = (jsSource.split(/\r?\n/)[0] || '').trim()
  const m = firstLine.match(/^\/\/\s*components\/[^/\s]+\/index\.js\s*[—-]\s*(.+)$/)
  if (m) return m[1].trim()
  if (compName === 'page-container') return '主题与暗色模式状态同步页面级包裹容器'
  return ''
}

function walkAst(node, visitor) {
  if (!node || typeof node !== 'object') return
  visitor(node)
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'range') continue
    const val = node[key]
    if (Array.isArray(val)) {
      for (const child of val) walkAst(child, visitor)
    } else if (val && typeof val.type === 'string') {
      walkAst(val, visitor)
    }
  }
}

function analyzeComponentJs(jsSource) {
  if (!jsSource.trim()) {
    return { propMeta: [], events: [], imports: [] }
  }
  const lines = jsSource.split(/\r?\n/)
  const ast = espree.parse(jsSource, {
    ecmaVersion: 2022,
    sourceType: 'module',
    comment: true,
    loc: true,
  })

  const commentsByLine = new Map()
  for (const c of ast.comments || []) {
    const line = c.loc.start.line
    const prev = commentsByLine.get(line) || []
    prev.push(c.value.trim())
    commentsByLine.set(line, prev)
  }

  const propMeta = []
  const eventSet = new Set()
  const importSet = new Set()

  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration' && node.source && typeof node.source.value === 'string') {
      importSet.add(node.source.value)
    }
  }

  walkAst(ast, (node) => {
    // require('...')
    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      node.callee.name === 'require' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal' &&
      typeof node.arguments[0].value === 'string'
    ) {
      importSet.add(node.arguments[0].value)
    }

    // this.triggerEvent('name', ...)
    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'MemberExpression' &&
      node.callee.property.type === 'Identifier' &&
      node.callee.property.name === 'triggerEvent' &&
      node.arguments[0] &&
      node.arguments[0].type === 'Literal' &&
      typeof node.arguments[0].value === 'string'
    ) {
      eventSet.add(node.arguments[0].value)
    }

    // Component({ properties: { ... } })
    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      node.callee.name === 'Component' &&
      node.arguments[0] &&
      node.arguments[0].type === 'ObjectExpression'
    ) {
      const specObj = node.arguments[0]
      const propsField = specObj.properties.find(
        (p) =>
          p.type === 'Property' &&
          ((p.key.type === 'Identifier' && p.key.name === 'properties') ||
            (p.key.type === 'Literal' && p.key.value === 'properties'))
      )
      if (!propsField || propsField.value.type !== 'ObjectExpression') return

      for (const propNode of propsField.value.properties) {
        if (propNode.type !== 'Property') continue
        const propName =
          propNode.key.type === 'Identifier'
            ? propNode.key.name
            : String(propNode.key.value)

        let propType = 'any'
        let optionalTypes = []
        let defaultValue
        let typeLine = propNode.loc.start.line

        if (propNode.value.type === 'Identifier') {
          propType = propNode.value.name
        } else if (propNode.value.type === 'Literal' && propNode.value.value === null) {
          propType = 'any'
        } else if (propNode.value.type === 'ObjectExpression') {
          for (const sub of propNode.value.properties) {
            if (sub.type !== 'Property') continue
            const subKey = sub.key.type === 'Identifier' ? sub.key.name : String(sub.key.value)
            if (subKey === 'type') {
              typeLine = sub.loc.start.line
              if (sub.value.type === 'Identifier') propType = sub.value.name
              else if (sub.value.type === 'Literal' && sub.value.value === null) propType = 'any'
            } else if (subKey === 'optionalTypes' && sub.value.type === 'ArrayExpression') {
              optionalTypes = sub.value.elements
                .filter((e) => e && e.type === 'Identifier')
                .map((e) => e.name)
            } else if (subKey === 'value') {
              defaultValue = astLiteralValue(sub.value)
            }
          }
        }

        // Gather leading comment (line above propNode) or inline trailing comment (on prop start or type line)
        const startLine = propNode.loc.start.line
        const endLine = propNode.loc.end.line
        const candidateComments = []
        if (startLine > 1 && lines[startLine - 2].trim().startsWith('//')) {
          candidateComments.push(...(commentsByLine.get(startLine - 1) || []))
        }
        candidateComments.push(...(commentsByLine.get(startLine) || []))
        if (typeLine !== startLine) candidateComments.push(...(commentsByLine.get(typeLine) || []))
        if (endLine !== startLine && endLine !== typeLine) {
          const endLineStr = lines[endLine - 1] || ''
          if (endLineStr.includes('//')) candidateComments.push(...(commentsByLine.get(endLine) || []))
        }

        let enumValues = null
        let comment = ''
        for (const c of candidateComments) {
          const parsedEnum = propType === 'String' ? parseEnumFromComment(c) : null
          if (parsedEnum && !enumValues) {
            enumValues = parsedEnum
          } else if (!comment && c) {
            comment = c
          }
        }

        const entry = { name: propName, type: propType }
        if (optionalTypes.length > 0) entry.optionalTypes = optionalTypes
        if (defaultValue !== undefined) entry.default = defaultValue
        if (enumValues && enumValues.length > 0) entry.enum = enumValues
        if (comment) entry.comment = comment
        propMeta.push(entry)
      }
    }
  })

  return {
    propMeta,
    events: [...eventSet].sort(),
    imports: [...importSet],
  }
}

function parseSubComponents(jsonPath) {
  if (!fs.existsSync(jsonPath)) return []
  try {
    const json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
    const uc = json.usingComponents || {}
    const deps = new Set()
    for (const target of Object.values(uc)) {
      const m = String(target).match(/\/components\/([^/]+)\//)
      if (m) deps.add(m[1])
    }
    return [...deps].sort()
  } catch (e) {
    return []
  }
}

function classifyRepoImports(fromDir, rawImports) {
  const utils = new Set()
  const api = new Set()
  const behaviors = new Set()
  let usesStore = false

  for (const spec of rawImports) {
    if (spec === 'mobx-miniprogram' || spec === 'mobx-miniprogram-bindings') {
      usesStore = true
      continue
    }
    if (!spec.startsWith('.')) continue
    const resolved = path.relative(root, path.resolve(fromDir, spec)).replace(/\\/g, '/')
    const withJs = resolved.endsWith('.js') ? resolved : `${resolved}.js`
    if (withJs.startsWith('utils/')) utils.add(withJs)
    else if (withJs.startsWith('api/')) api.add(withJs)
    else if (withJs.startsWith('behaviors/')) behaviors.add(withJs)
    else if (withJs.startsWith('store/')) usesStore = true
  }

  return {
    utils: [...utils].sort(),
    api: [...api].sort(),
    behaviors: [...behaviors].sort(),
    usesStore,
  }
}

function buildRegistry() {
  const { map: demoCatalog, categories } = loadDemoCatalog()
  const compNames = listDirs('components')

  const components = compNames.map((name) => {
    const dir = path.join(root, 'components', name)
    const jsPath = path.join(dir, 'index.js')
    const jsonPath = path.join(dir, 'index.json')
    const wxmlPath = path.join(dir, 'index.wxml')
    const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : ''
    const wxml = fs.existsSync(wxmlPath) ? fs.readFileSync(wxmlPath, 'utf8') : ''

    const demoEntry = demoCatalog.get(name)
    const { propMeta, events, imports } = analyzeComponentJs(js)
    const subComps = parseSubComponents(jsonPath)
    const repoDeps = classifyRepoImports(dir, imports)

    return {
      name,
      path: `components/${name}/index`,
      category: demoEntry ? demoEntry.catId : 'page',
      categoryName: demoEntry ? demoEntry.catName : '页面级',
      description: (demoEntry && demoEntry.desc) || parseHeaderDescription(js, name),
      props: propMeta.map((p) => p.name),
      propMeta,
      events,
      dependencies: {
        components: subComps,
        utils: repoDeps.utils,
        api: repoDeps.api,
        behaviors: repoDeps.behaviors,
        store: repoDeps.usesStore,
      },
      usesRootPortal: /<root-portal\b/.test(wxml),
      usesNativeButton: /<button\b/.test(wxml),
    }
  })

  const templates = listDirs('templates').map((name) => {
    const dir = path.join(root, 'templates', name)
    const jsPath = path.join(dir, 'index.js')
    const jsonPath = path.join(dir, 'index.json')
    const wxssPath = path.join(dir, 'index.wxss')
    const js = fs.existsSync(jsPath) ? fs.readFileSync(jsPath, 'utf8') : ''
    const wxss = fs.existsSync(wxssPath) ? fs.readFileSync(wxssPath, 'utf8') : ''
    const { imports } = analyzeComponentJs(js)
    const repoDeps = classifyRepoImports(dir, imports)
    const styles = [...wxss.matchAll(/@import\s+['"]([^'"]+)['"]/g)]
      .map((m) => m[1].replace(/^\/+/, ''))
      .sort()
    return {
      name,
      path: `templates/${name}`,
      dependencies: {
        components: parseSubComponents(jsonPath),
        utils: repoDeps.utils,
        styles,
      },
    }
  })

  const utilsList = listFiles('utils', /\.(js|wxs)$/)
  const behaviorsList = listFiles('behaviors', /\.js$/)

  const registry = {
    schemaVersion: 2,
    generatedBy: 'scripts/generate-registry.js',
    summary: {
      themes: 4,
      colorModes: 2,
      tokenDimensions: 10,
      categories: categories.length || 15,
      components: components.length,
      customTabBar: fs.existsSync(path.join(root, 'custom-tab-bar', 'index.js')) ? 1 : 0,
      blocks: 6,
      templates: templates.length,
      utils: utilsList.length,
      behaviors: behaviorsList.length,
    },
    categories,
    themes: [
      { key: 'default', name: 'Apple 暖蓝', primary: '#2f5ce0', canvas: '#fafaf9' },
      { key: 'champagne', name: '高定香槟', primary: '#9a7448', canvas: '#faf9f7' },
      { key: 'forest', name: '极简森绿', primary: '#15803d', canvas: '#f8faf8' },
      { key: 'terracotta', name: '暖陶土橙', primary: '#c2410c', canvas: '#fbf9f7' },
    ],
    blocks: [
      { id: 'member-portal', name: '会员资产门户区', page: 'pages/demo/blocks/index', components: ['reflective-card', 'stats-panel', 'grid-nav', 'tag', 'section-header'] },
      { id: 'discovery-feed', name: '发现与筛选流', page: 'pages/demo/blocks/index', components: ['search-bar', 'chip-bar', 'editorial-card', 'draggable-sheet', 'action-sheet'] },
      { id: 'checkout-coupon', name: '结算与卡券区', page: 'pages/demo/blocks/index', components: ['coupon-card', 'price-breakdown-list'] },
      { id: 'form-submit-loop', name: '表单提交闭环', page: 'pages/demo/blocks/index', components: ['protocol-agree-row', 'brand-button', 'success-dialog'] },
      { id: 'bento-marketing', name: 'Bento 不对称营销入口', page: 'pages/demo/blocks/index', components: ['tag', 'section-header'] },
      { id: 'ios-setting-group', name: 'iOS 分组设置与安全', page: 'pages/demo/blocks/index', components: ['setting-group', 'section-header'] },
    ],
    templates,
    components,
    utils: utilsList,
    behaviors: behaviorsList,
  }

  return registry
}

if (require.main === module) {
  const registry = buildRegistry()
  const outPath = path.join(root, 'docs', 'registry.json')
  fs.writeFileSync(outPath, JSON.stringify(registry, null, 2) + '\n', 'utf8')
  console.log(
    `[registry] generated ${outPath} (${registry.summary.components} components across ${registry.summary.categories} categories, ${registry.summary.utils} utils, ${registry.summary.behaviors} behaviors, ${registry.summary.templates} templates)`
  )
}

module.exports = { buildRegistry, analyzeComponentJs }
