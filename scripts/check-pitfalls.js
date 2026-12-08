#!/usr/bin/env node
// scripts/check-pitfalls.js — 微信小程序高频踩坑静态守卫
// 扫描源码目录（pages / components / utils / api / behaviors / custom-tab-bar / store / app.js）：
//   1. deprecated-system-info: 禁用已废弃 wx.getSystemInfo / wx.getSystemInfoSync（改用三件套）
//   2. ios-hyphen-date:        禁用 new Date('YYYY-MM-DD...') 连字符字面量（iOS 返回 NaN，需用 '/'）
//   3. navigate-to-tabbar:     拦截 wx.navigateTo 静态指向 app.json tabBar.list 中的路径
//   4. deprecated-autofocus:   拦截 WXML 废弃属性 auto-focus（体验评分审计报错）
//
// 行尾注释 `// allow-pitfall` 或 `<!-- allow-pitfall -->` 可按需豁免。

const fs = require('fs')
const path = require('path')

const DEFAULT_DIRS = ['pages', 'components', 'utils', 'api', 'behaviors', 'custom-tab-bar', 'store']
const DEFAULT_FILES = ['app.js']
const IGNORE_DIRS = new Set(['node_modules', 'miniprogram_npm', '.git', 'lib'])
// 第三方 vendor 源码（与 .eslintignore 对齐）
const IGNORE_FILES = new Set(['utils/qrcode.js', 'components/poster/index.js'])

const RE_SYSTEM_INFO = /\bwx\.getSystemInfo(?:Sync)?\s*\(/
const RE_IOS_HYPHEN_DATE = /\bnew\s+Date\s*\(\s*['"]\d{4}-\d{2}-\d{2}/
const RE_AUTOFOCUS = /\bauto-focus\b/
const RE_NAVIGATE_TO_URL = /\bwx\.navigateTo\s*\(\s*\{[^}]*url\s*:\s*['"]([^'"?]+)/

function loadTabBarPaths(root) {
  const appJsonPath = path.join(root, 'app.json')
  if (!fs.existsSync(appJsonPath)) return new Set()
  try {
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'))
    const list = (appJson.tabBar && appJson.tabBar.list) || []
    const set = new Set()
    for (const item of list) {
      if (item && item.pagePath) {
        const clean = item.pagePath.replace(/^\/+/, '')
        set.add(clean)
        set.add('/' + clean)
      }
    }
    return set
  } catch (e) {
    return new Set()
  }
}

function walkFiles(dir, out) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) walkFiles(path.join(dir, entry.name), out)
    } else if (entry.isFile()) {
      if (/\.(js|wxml)$/.test(entry.name)) out.push(path.join(dir, entry.name))
    }
  }
}

function scanSource(content, relFile, tabPaths) {
  const violations = []
  const isWxml = relFile.endsWith('.wxml')
  const lines = content.split(/\r?\n/)

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (!trimmed || trimmed.includes('allow-pitfall')) continue

    if (isWxml) {
      if (trimmed.startsWith('<!--')) continue
      if (RE_AUTOFOCUS.test(line)) {
        violations.push({ file: relFile, line: i + 1, kind: 'deprecated-autofocus', snippet: trimmed })
      }
      continue
    }

    // 跳过单行注释
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue

    if (RE_SYSTEM_INFO.test(line)) {
      violations.push({ file: relFile, line: i + 1, kind: 'deprecated-system-info', snippet: trimmed })
    }
    if (RE_IOS_HYPHEN_DATE.test(line)) {
      violations.push({ file: relFile, line: i + 1, kind: 'ios-hyphen-date', snippet: trimmed })
    }
    if (tabPaths.size > 0) {
      const m = RE_NAVIGATE_TO_URL.exec(line)
      if (m && tabPaths.has(m[1])) {
        violations.push({ file: relFile, line: i + 1, kind: 'navigate-to-tabbar', snippet: trimmed })
      }
    }
  }
  return violations
}

function scanRepo(root, options = {}) {
  const tabPaths = options.tabPaths ? new Set(options.tabPaths) : loadTabBarPaths(root)
  const files = []
  const dirs = options.dirs || DEFAULT_DIRS
  const rootFiles = options.files || DEFAULT_FILES

  for (const d of dirs) walkFiles(path.join(root, d), files)
  for (const f of rootFiles) {
    const abs = path.join(root, f)
    if (fs.existsSync(abs)) files.push(abs)
  }

  const all = []
  for (const abs of files) {
    const rel = path.relative(root, abs).replace(/\\/g, '/')
    if (IGNORE_FILES.has(rel)) continue
    const content = fs.readFileSync(abs, 'utf8')
    all.push(...scanSource(content, rel, tabPaths))
  }
  return all
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..')
  const violations = scanRepo(root)
  if (violations.length) {
    console.error(`[check-pitfalls] 发现 ${violations.length} 处微信踩坑违例：`)
    for (const v of violations) {
      console.error(`  ${v.file}:${v.line} [${v.kind}] ${v.snippet}`)
    }
    process.exit(1)
  }
  console.log('[check-pitfalls] PASS (0 violations)')
}

module.exports = { scanSource, scanRepo, loadTabBarPaths }
