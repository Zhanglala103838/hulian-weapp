// scripts/check-skyline-compat.js — Skyline 兼容性 fitness function（零依赖）
// 扫 vant 引用残留 / 属性选择器 [attr] / 通配选择器 *，命中即 exit 1。
// 交互层真机 only 无法自动化测——这条静态门禁是下游 clone 继承的唯一自动化安全网。
// 【只扫源码目标】：不扫 docs/.agents/scripts/test 等（那里合法讨论 vant，扫了会自爆误报）。
const fs = require('node:fs')
const path = require('node:path')

// 默认扫描目标（源码），CLI 无参时用之；测试可传单个目录/文件
const DEFAULT_TARGETS = ['components', 'pages', 'custom-tab-bar', 'styles', 'app.json']
const SKIP_DIRS = new Set(['node_modules', 'miniprogram_npm', '.git'])
const SCAN_EXT = ['.wxml', '.wxss', '.json', '.js']
// 属性选择器：形如 .foo[bar] / tag[attr=..]（只在 .wxss 里算）
const ATTR_SELECTOR = /\[[a-zA-Z][\w-]*(\s*[~|^$*]?=\s*("[^"]*"|'[^']*'|[\w-]+))?\s*\]\s*\{/
const UNIVERSAL_SELECTOR = /(^|[\s,}])\*\s*(\{|,)/
const VANT_REF = /van-[a-z-]+|@vant\/weapp/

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

// rootDir 可为目录或文件（测试传 fixture 目录；CLI 传源码目标列表逐个调）
function scanSkylineCompat(rootDir) {
  const violations = []
  for (const file of collect(rootDir, [])) {
    const ext = path.extname(file)
    if (!SCAN_EXT.includes(ext)) continue
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const ln = i + 1
      if (VANT_REF.test(line)) violations.push({ file, line: ln, kind: 'vant-ref', snippet: line.trim() })
      if (ext === '.wxss') {
        if (ATTR_SELECTOR.test(line)) violations.push({ file, line: ln, kind: 'attr-selector', snippet: line.trim() })
        if (UNIVERSAL_SELECTOR.test(line)) violations.push({ file, line: ln, kind: 'universal-selector', snippet: line.trim() })
      }
    })
  }
  return { violations }
}

module.exports = { scanSkylineCompat, DEFAULT_TARGETS }

// CLI 入口：无参扫 DEFAULT_TARGETS 源码目标；有参扫指定路径
if (require.main === module) {
  const targets = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_TARGETS
  const violations = targets.flatMap((t) => scanSkylineCompat(t).violations)
  if (violations.length) {
    console.error(`✗ skyline-compat: ${violations.length} 处违规`)
    for (const v of violations) console.error(`  [${v.kind}] ${v.file}:${v.line}  ${v.snippet}`)
    process.exit(1)
  }
  console.log('✓ skyline-compat ok')
}
