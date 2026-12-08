#!/usr/bin/env node
// scripts/add-icon.js — 从本地 HulianUI / Lucide 图标源按名同步 SVG 到 components/icon/icons.js
// 用法：
//   npm run icon:add -- bell-ring rocket
//   npm run icon:add -- --list
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const ICONS_FILE = path.join(ROOT, 'components/icon/icons.js')

function findLucideIconsDir() {
  if (process.env.LUCIDE_ICONS_DIR && fs.existsSync(process.env.LUCIDE_ICONS_DIR)) {
    return process.env.LUCIDE_ICONS_DIR
  }
  const candidates = [
    path.join(ROOT, 'node_modules/lucide-react/dist/esm/icons'),
    path.resolve(ROOT, '../../hulian/node_modules/.pnpm'),
    path.resolve(ROOT, '../hulian/node_modules/.pnpm'),
  ]
  for (const cand of candidates) {
    if (!fs.existsSync(cand)) continue
    if (cand.endsWith('icons')) return cand
    // 在 pnpm store 中查找 lucide-react@*
    const entries = fs.readdirSync(cand).filter((d) => d.startsWith('lucide-react@'))
    for (const ent of entries) {
      const iconsDir = path.join(cand, ent, 'node_modules/lucide-react/dist/esm/icons')
      if (fs.existsSync(iconsDir)) return iconsDir
    }
  }
  return ''
}

function nodesToSvgInner(nodes) {
  return nodes
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs)
        .filter(([k]) => k !== 'key')
        .map(([k, v]) => `${k}="${String(v)}"`)
        .join(' ')
      return `<${tag} ${attrStr}/>`
    })
    .join('')
}

function writeIconsFile(iconsObj) {
  const sortedKeys = Object.keys(iconsObj).sort()
  const lines = [
    '// components/icon/icons.js — HulianUI 矢量图标集（源自 @hulianui/ui/_icons + Lucide ISC License）',
    '// 零第三方依赖，供 components/icon 以 SVG data-URI mask-image 方式渲染（WebView + Skyline 通用）',
    'const ICONS = {',
    ...sortedKeys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(iconsObj[k])},`),
    '}',
    '',
    'module.exports = ICONS',
    '',
  ]
  fs.writeFileSync(ICONS_FILE, lines.join('\n'), 'utf8')
}

function main() {
  const args = process.argv.slice(2).filter(Boolean)
  const current = { ...require(ICONS_FILE) }

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log('用法:')
    console.log('  npm run icon:add -- <icon-name> [icon-name2 ...]')
    console.log('  npm run icon:add -- --list')
    console.log('可选环境变量: LUCIDE_ICONS_DIR=/path/to/lucide-react/dist/esm/icons')
    process.exit(0)
  }

  if (args.includes('--list')) {
    const keys = Object.keys(current).sort()
    console.log(`已收录 ${keys.length} 个图标:\n${keys.join(', ')}`)
    process.exit(0)
  }

  const lucideDir = findLucideIconsDir()
  if (!lucideDir) {
    console.error('[add-icon] 未找到本地 lucide-react 图标目录，请设置环境变量 LUCIDE_ICONS_DIR')
    process.exit(1)
  }

  const added = []
  const skipped = []
  const missing = []

  for (const rawName of args) {
    const name = rawName.trim().toLowerCase()
    if (!name || name.startsWith('-')) continue
    if (current[name]) {
      skipped.push(name)
      continue
    }
    const mjsPath = path.join(lucideDir, `${name}.mjs`)
    const jsPath = path.join(lucideDir, `${name}.js`)
    const filePath = fs.existsSync(mjsPath) ? mjsPath : (fs.existsSync(jsPath) ? jsPath : '')
    if (!filePath) {
      missing.push(name)
      continue
    }
    const content = fs.readFileSync(filePath, 'utf8')
    const match = content.match(/const __iconNode = (\[[\s\S]*?\]);/)
    if (!match) {
      missing.push(name)
      continue
    }
    const arr = Function(`"use strict"; return (${match[1]})`)()
    current[name] = nodesToSvgInner(arr)
    added.push(name)
  }

  if (added.length > 0) {
    writeIconsFile(current)
  }

  console.log(`[add-icon] 源目录: ${lucideDir}`)
  if (added.length) console.log(`[add-icon] 已新增 (${added.length}): ${added.join(', ')}`)
  if (skipped.length) console.log(`[add-icon] 已存在跳过 (${skipped.length}): ${skipped.join(', ')}`)
  if (missing.length) {
    console.error(`[add-icon] 未找到 (${missing.length}): ${missing.join(', ')}`)
    process.exit(1)
  }
  console.log(`[add-icon] 当前总计 ${Object.keys(current).length} 个图标`)
}

main()
