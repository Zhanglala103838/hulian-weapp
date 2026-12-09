// scripts/check-skyline-compat.js — Skyline 兼容性 fitness function（零依赖）
// 扫 vant 引用残留 / 属性选择器 [attr] / 通配选择器 *，命中即 exit 1。
// 交互层真机 only 无法自动化测——这条静态门禁是下游 clone 继承的唯一自动化安全网。
// 【只扫源码目标】：不扫 docs/.agents/scripts/test 等（那里合法讨论 vant，扫了会自爆误报）。
const fs = require('node:fs')
const path = require('node:path')

// 默认扫描目标（源码），CLI 无参时用之；测试可传单个目录/文件
const DEFAULT_TARGETS = ['components', 'pages', 'custom-tab-bar', 'styles', 'templates', 'app.json', 'package.json']
const SKIP_DIRS = new Set(['node_modules', 'miniprogram_npm', '.git'])
const SCAN_EXT = ['.wxml', '.wxss', '.json', '.js']
// 属性选择器：形如 .foo[bar] / tag[attr=..]（只在 .wxss 里算）。
// 整文件匹配 + g flag：`\s` 含换行，故「选择器与 { 分行」也能命中（M-2）。
const ATTR_SELECTOR = /\[[a-zA-Z][\w-]*(?:\s*[~|^$*]?=\s*(?:"[^"]*"|'[^']*'|[\w-]+))?\s*\]\s*\{/g
// 通配符：* 前是行首/空白/, /}，后接 { 或 ,（允许 * 与 { 跨行）。lookbehind 让 index 落在 * 上。
const UNIVERSAL_SELECTOR = /(?<=^|[\s,}])\*\s*[{,]/gm
// vant 引用：van- 需词界（前接行首或非小写字母），避免 caravan-icon 等子串误报（M-1）。
const VANT_REF = /(?:^|[^a-z])van-[a-z-]+|@vant\/weapp/

// 收集 target（文件或目录）下所有待扫文件
function collect(target, acc) {
  if (!fs.existsSync(target)) return acc
  const stat = fs.statSync(target)
  if (stat.isFile()) { acc.push(target); return acc }
  for (const name of fs.readdirSync(target)) {
    if (SKIP_DIRS.has(name)) continue
    collect(path.join(target, name), acc)
  }
  return acc
}

// 整文件文本中，把 match.index 反算成 1-based 行号，snippet 取该行
function matchAll(text, lines, regex, kind, file, acc) {
  regex.lastIndex = 0
  let m
  while ((m = regex.exec(text)) !== null) {
    const line = text.slice(0, m.index).split('\n').length
    acc.push({ file, line, kind, snippet: (lines[line - 1] || '').trim() })
    if (m.index === regex.lastIndex) regex.lastIndex++ // 防零宽死循环
  }
}

// rootDir 可为目录或文件（测试传 fixture 目录；CLI 传源码目标列表逐个调）
function scanSkylineCompat(rootDir) {
  const violations = []
  for (const file of collect(rootDir, [])) {
    const ext = path.extname(file)
    if (!SCAN_EXT.includes(ext)) continue
    const text = fs.readFileSync(file, 'utf8')
    const lines = text.split('\n')
    // vant 引用：逐行（引用总在同一行内），词界防子串误报
    lines.forEach((line, i) => {
      if (VANT_REF.test(line)) violations.push({ file, line: i + 1, kind: 'vant-ref', snippet: line.trim() })
    })
    // 选择器类：整文件匹配，支持选择器与 { 跨行
    if (ext === '.wxss') {
      matchAll(text, lines, ATTR_SELECTOR, 'attr-selector', file, violations)
      matchAll(text, lines, UNIVERSAL_SELECTOR, 'universal-selector', file, violations)
    }
  }
  return { violations }
}

module.exports = { scanSkylineCompat, DEFAULT_TARGETS }

// CLI 入口：无参或 --all 扫 DEFAULT_TARGETS 源码目标；有参扫指定路径
if (require.main === module) {
  const args = process.argv.slice(2)
  const targets = args.length && !args.includes('--all') ? args : DEFAULT_TARGETS
  const violations = targets.flatMap((t) => scanSkylineCompat(t).violations)
  if (violations.length) {
    console.error(`✗ skyline-compat: ${violations.length} 处违规`)
    for (const v of violations) console.error(`  [${v.kind}] ${v.file}:${v.line}  ${v.snippet}`)
    process.exit(1)
  }
  console.log('✓ skyline-compat ok')
}
