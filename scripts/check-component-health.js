#!/usr/bin/env node
// scripts/check-component-health.js — 小程序组件库视觉与结构自动化体检雷达（npm run check:ui）
// 机械化拦截 5 类高频视觉/结构坑：
//   1. root-portal-bare-var : 使用 <root-portal> 的组件 WXSS 中出现裸 var(--xxx)（无字面量 fallback），真机必丢样式
//   2. button-missing-width : 使用原生 <button> 的组件 WXSS 中未声明 width: ... !important（style:v2 强制 184px 坑）
//   3. slot-fallback-node   : WXML 中 <slot> 内部含子元素（微信小程序原生不支持 slot fallback，会被直接吞掉）
//   4. unregistered-demo    : components/<name> 未在 pages/demo/ 中注册活示例
//   5. hardcode-hex-in-wxss : 组件 WXSS 中不在 var(..., #hex) fallback 内且非 #fff/#ffffff/#000/#000000 的硬编码 hex
//
// 行尾注释 `/* allow-ui */` 或 `<!-- allow-ui -->` 可按需豁免。

const fs = require('fs')
const path = require('path')

// 第三方 vendor 或内置基础库包装组件，豁免部分规则
const VENDOR_COMPONENTS = new Set(['poster'])
// 允许不单独在 demo 页注册的内部/框架专用组件（如已被其他组件内嵌或特殊演示）
const DEMO_EXEMPT = new Set(['nav-bar', 'page-container'])

const RE_BARE_VAR = /var\(\s*--[a-zA-Z0-9-]+\s*\)/g
const RE_SLOT_FALLBACK = /<slot[^>]*>[^<]*<[a-zA-Z]/
const RE_HEX_COLOR = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g
const SAFE_HEX = new Set(['#fff', '#ffffff', '#000', '#000000'])

function listComponentDirs(root) {
  const compRoot = path.join(root, 'components')
  if (!fs.existsSync(compRoot)) return []
  return fs
    .readdirSync(compRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()
}

function collectDemoRegisteredComponents(root) {
  const demoRoot = path.join(root, 'pages', 'demo')
  const registered = new Set()
  if (!fs.existsSync(demoRoot)) return registered

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.json')) {
        try {
          const json = JSON.parse(fs.readFileSync(full, 'utf8'))
          const uc = json.usingComponents || {}
          for (const target of Object.values(uc)) {
            const m = String(target).match(/\/components\/([^/]+)\//)
            if (m) registered.add(m[1])
          }
        } catch (e) {}
      }
    }
  }
  walk(demoRoot)
  return registered
}

function isPortalDisabledForTag(wxml, tagName) {
  if (!wxml || !tagName) return false
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`<${escaped}\\b([^>]*)>`, 'g')
  let found = false
  let m
  while ((m = re.exec(wxml))) {
    found = true
    const attrs = m[1] || ''
    if (!/\buse-portal\s*=\s*"\{\{\s*false\s*\}\}"/.test(attrs)) {
      return false
    }
  }
  return found
}

function checkComponentSource({ name, wxml = '', wxss = '', transitiveRootPortal = false }) {
  const violations = []
  if (VENDOR_COMPONENTS.has(name)) return violations

  const directRootPortal = /<root-portal\b/.test(wxml) && !/<root-portal\b[^>]*enable="\{\{\s*false\s*\}\}"/.test(wxml)
  const hasRootPortal = Boolean(transitiveRootPortal) || directRootPortal
  const hasButton = /<button\b/.test(wxml)

  // 1. 检查 WXML 中 <slot> fallback 节点
  const wxmlLines = wxml.split(/\r?\n/)
  for (let i = 0; i < wxmlLines.length; i++) {
    const line = wxmlLines[i]
    if (line.includes('allow-ui') || line.trim().startsWith('<!--')) continue
    if (RE_SLOT_FALLBACK.test(line)) {
      violations.push({
        component: name,
        file: `components/${name}/index.wxml`,
        line: i + 1,
        kind: 'slot-fallback-node',
        snippet: line.trim(),
      })
    }
  }

  // 2. 检查 WXSS 行级规则（跳过 /* ... */ 多行块注释）
  const wxssLines = wxss.split(/\r?\n/)
  let inBlockComment = false
  for (let i = 0; i < wxssLines.length; i++) {
    const line = wxssLines[i]
    const trimmed = line.trim()
    if (inBlockComment) {
      if (trimmed.includes('*/')) inBlockComment = false
      continue
    }
    if (trimmed.startsWith('/*')) {
      if (!trimmed.includes('*/')) inBlockComment = true
      continue
    }
    if (!trimmed || trimmed.startsWith('*') || line.includes('allow-ui')) continue

    // 2a. <root-portal> 组件内禁止裸 var(--xxx) 无 fallback
    if (hasRootPortal && RE_BARE_VAR.test(line)) {
      RE_BARE_VAR.lastIndex = 0
      violations.push({
        component: name,
        file: `components/${name}/index.wxss`,
        line: i + 1,
        kind: 'root-portal-bare-var',
        snippet: trimmed,
      })
    }
    RE_BARE_VAR.lastIndex = 0

    // 2b. 检查非 var(..., #hex) fallback 的硬编码 hex（跳过 linear-gradient / rgba / var fallback）
    if (!hasRootPortal && !trimmed.includes('var(') && !trimmed.includes('linear-gradient')) {
      const matches = line.match(RE_HEX_COLOR) || []
      const bad = matches.filter((h) => !SAFE_HEX.has(h.toLowerCase()))
      if (bad.length > 0) {
        violations.push({
          component: name,
          file: `components/${name}/index.wxss`,
          line: i + 1,
          kind: 'hardcode-hex-in-wxss',
          snippet: `${bad.join(', ')} | ${trimmed}`,
        })
      }
    }
  }

  // 3. <button> 组件检查是否处理了 style:v2 下的 width: ... !important
  if (hasButton && !/width\s*:[^;]*!important/.test(wxss) && !wxss.includes('allow-ui-button')) {
    violations.push({
      component: name,
      file: `components/${name}/index.wxss`,
      line: 1,
      kind: 'button-missing-width',
      snippet: '组件使用原生 <button>，WXSS 需显式声明 width: auto/100% !important 以防 style:v2 强制 184px',
    })
  }

  return violations
}

function buildTransitivePortalSet(root, names) {
  const directPortal = new Set()
  const subDeps = new Map()

  for (const name of names) {
    const dir = path.join(root, 'components', name)
    const wxmlPath = path.join(dir, 'index.wxml')
    const jsonPath = path.join(dir, 'index.json')
    const wxml = fs.existsSync(wxmlPath) ? fs.readFileSync(wxmlPath, 'utf8') : ''
    if (/<root-portal\b/.test(wxml) && !/<root-portal\b[^>]*enable="\{\{\s*false\s*\}\}"/.test(wxml)) {
      directPortal.add(name)
    }

    const deps = []
    if (fs.existsSync(jsonPath)) {
      try {
        const json = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
        for (const [tag, target] of Object.entries(json.usingComponents || {})) {
          const m = String(target).match(/\/components\/([^/]+)\//)
          if (m && !isPortalDisabledForTag(wxml, tag)) {
            deps.push(m[1])
          }
        }
      } catch (e) {}
    }
    subDeps.set(name, deps)
  }

  const portalSet = new Set(directPortal)
  function checkPortal(name, stack = new Set()) {
    if (portalSet.has(name)) return true
    if (stack.has(name)) return false
    stack.add(name)
    for (const sub of subDeps.get(name) || []) {
      if (checkPortal(sub, stack)) {
        portalSet.add(name)
        return true
      }
    }
    return false
  }
  for (const name of names) checkPortal(name)
  return portalSet
}

function listPageDirs(root) {
  const pageRoot = path.join(root, 'pages')
  if (!fs.existsSync(pageRoot)) return []
  return fs
    .readdirSync(pageRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()
}

// 扫描页面 WXML 中的 <root-portal> 与 <x-bottom-bar> 子树 class 集合，并在对应页面 WXSS 中拦截裸 var(--xxx)（无字面量 fallback）
function scanPagePortalBareVars(root, options = {}) {
  const pageNames = options.pages || listPageDirs(root)
  const violations = []
  const MODIFIER_EXCLUDE = new Set(['flare', 'ghost', 'outline', 'neutral', 'cancel', 'active', 'disabled', 'selected', 'on', 'off'])

  for (const pageName of pageNames) {
    const dir = path.join(root, 'pages', pageName)
    const wxmlPath = path.join(dir, 'index.wxml')
    const wxssPath = path.join(dir, 'index.wxss')
    if (!fs.existsSync(wxmlPath) || !fs.existsSync(wxssPath)) continue
    const wxml = fs.readFileSync(wxmlPath, 'utf8')
    if (!/<(?:root-portal|x-bottom-bar)\b/.test(wxml)) continue

    const portalBlocks = [
      ...wxml.matchAll(/<root-portal((?:[^>/]|\/(?!>))*)>([\s\S]*?)<\/root-portal>/g),
      ...wxml.matchAll(/<x-bottom-bar((?:[^>/]|\/(?!>))*)>([\s\S]*?)<\/x-bottom-bar>/g),
    ]
      .filter((m) => {
        const attrs = m[1] || ''
        return !/\b(?:enable|use-portal)\s*=\s*"\{\{\s*false\s*\}\}"/.test(attrs)
      })
      .map((m) => m[2])
      .join('\n')
    const portalClasses = new Set()
    for (const m of portalBlocks.matchAll(/class="([^"]+)"/g)) {
      const cleaned = m[1].replace(/\{\{[^}]*\}\}/g, ' ')
      for (const tok of cleaned.split(/\s+/)) {
        if (tok && /^[a-zA-Z0-9_-]+$/.test(tok) && !MODIFIER_EXCLUDE.has(tok)) {
          portalClasses.add(`.${tok}`)
        }
      }
    }
    if (portalClasses.size === 0) continue

    const wxss = fs.readFileSync(wxssPath, 'utf8')
    const stripped = wxss.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    const wxssLines = wxss.split(/\r?\n/)
    const ruleRe = /([^{}]+)\{([^{}]*)\}/g
    let rm
    while ((rm = ruleRe.exec(stripped)) !== null) {
      const selectorText = rm[1]
      const bodyText = rm[2]
      const selectorList = selectorText.split(',').map((s) => s.trim())
      const touchesPortal = selectorList.some((sel) =>
        [...portalClasses].some((cls) => {
          const idx = sel.indexOf(cls)
          if (idx === -1) return false
          const after = sel[idx + cls.length]
          return !after || !/[a-zA-Z0-9_-]/.test(after)
        })
      )
      if (!touchesPortal) continue

      const bodyStartOffset = rm.index + rm[0].indexOf('{') + 1
      RE_BARE_VAR.lastIndex = 0
      let vm
      while ((vm = RE_BARE_VAR.exec(bodyText)) !== null) {
        const absIndex = bodyStartOffset + vm.index
        const lineNo = stripped.slice(0, absIndex).split('\n').length
        const rawLine = wxssLines[lineNo - 1] || ''
        if (rawLine.includes('allow-ui')) continue
        violations.push({
          page: pageName,
          file: `pages/${pageName}/index.wxss`,
          line: lineNo,
          kind: 'page-root-portal-bare-var',
          snippet: rawLine.trim(),
        })
      }
      RE_BARE_VAR.lastIndex = 0
    }
  }
  return violations
}

function scanComponentHealth(root, options = {}) {
  const names = options.components || listComponentDirs(root)
  const registered = options.skipDemoCheck ? null : collectDemoRegisteredComponents(root)
  const demoExemptPrefixes = options.demoExemptPrefixes || []
  const portalSet = buildTransitivePortalSet(root, names)
  const all = []

  for (const name of names) {
    const dir = path.join(root, 'components', name)
    const wxmlPath = path.join(dir, 'index.wxml')
    const wxssPath = path.join(dir, 'index.wxss')
    const wxml = fs.existsSync(wxmlPath) ? fs.readFileSync(wxmlPath, 'utf8') : ''
    const wxss = fs.existsSync(wxssPath) ? fs.readFileSync(wxssPath, 'utf8') : ''

    all.push(
      ...checkComponentSource({
        name,
        wxml,
        wxss,
        transitiveRootPortal: portalSet.has(name),
      })
    )

    const isPrefixExempt = demoExemptPrefixes.some((p) => name.startsWith(p))
    if (registered && !DEMO_EXEMPT.has(name) && !isPrefixExempt && !registered.has(name)) {
      all.push({
        component: name,
        file: `components/${name}`,
        line: 1,
        kind: 'unregistered-demo',
        snippet: `组件 ${name} 未在 pages/demo/ 中注册活示例`,
      })
    }
  }

  if (options.scanPages !== false) {
    all.push(...scanPagePortalBareVars(root, options))
  }
  return all
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..')
  const argv = process.argv.slice(2)
  const skipDemoCheck = argv.includes('--skip-demo')
  const violations = scanComponentHealth(root, { skipDemoCheck })
  if (violations.length) {
    console.error(`[check-component-health] 发现 ${violations.length} 处组件/页面视觉与结构隐患：`)
    for (const v of violations) {
      console.error(`  ${v.file}:${v.line} [${v.kind}] ${v.snippet}`)
    }
    process.exit(1)
  }
  console.log('[check-component-health] PASS (0 violations)')
}

module.exports = { checkComponentSource, scanComponentHealth, scanPagePortalBareVars, listComponentDirs, isPortalDisabledForTag }
