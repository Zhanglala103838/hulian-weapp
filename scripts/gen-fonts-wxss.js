#!/usr/bin/env node
// scripts/gen-fonts-wxss.js — 把本地 .ttf 字体内联为 styles/fonts.wxss 的 @font-face base64
//
// 背景：小程序 wxss @font-face 的 src 不支持本地相对路径，只能是 https url 或 data: base64；
// 且 Skyline 下 @font-face 仅支持 .ttf 格式。内联 base64 可做到无 CDN/合法域名依赖、离线可用、首屏无 FOUT。
// 原始 ttf 目录请加入 project.config.json packOptions.ignore，避免双份打包。
//
// 用法：
//   node scripts/gen-fonts-wxss.js [--config fonts.json] [--out styles/fonts.wxss]
// 默认读取项目根目录 fonts.json（数组：[{ "family": "Anton", "file": "assets/fonts/Anton-Regular.ttf", "weight": "400", "style": "normal" }]）
// 或扫描 assets/fonts/*.ttf 自动按文件名推导族名。
const fs = require('node:fs')
const path = require('node:path')

function inferFontsFromDir(rootDir, relDir = 'assets/fonts') {
  const dir = path.join(rootDir, relDir)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.ttf'))
    .sort()
    .map((file) => {
      const base = path.basename(file, path.extname(file))
      const isVariable = /variable/i.test(base)
      const familyRaw = base.replace(/-(Regular|Variable|Bold|Medium|Light).*$/i, '')
      const family = familyRaw.replace(/([a-z])([A-Z])/g, '$1 $2')
      return {
        family,
        file: path.posix.join(relDir, file),
        weight: isVariable ? '300 800' : '400',
        style: 'normal',
      }
    })
}

function sanitizeCssToken(val, fallback = '') {
  const raw = String(val == null || val === '' ? fallback : val)
  return raw.replace(/["'\\;\r\n{}]/g, '').trim()
}

function resolveInsideRoot(rootDir, relPath) {
  const absRoot = path.resolve(rootDir)
  const absTarget = path.resolve(absRoot, String(relPath || ''))
  if (absTarget !== absRoot && !absTarget.startsWith(absRoot + path.sep)) {
    throw new Error(`路径越界：${relPath} 不在项目根目录内`)
  }
  return absTarget
}

function generateFontsWxss({ rootDir = path.resolve(__dirname, '..'), fonts, outRel = 'styles/fonts.wxss' } = {}) {
  let list = fonts
  if (!Array.isArray(list)) {
    const cfgPath = path.join(rootDir, 'fonts.json')
    if (fs.existsSync(cfgPath)) {
      list = JSON.parse(fs.readFileSync(cfgPath, 'utf8'))
    } else {
      list = inferFontsFromDir(rootDir)
    }
  }
  if (!list || list.length === 0) {
    throw new Error('未找到字体配置（请提供 fonts.json 或将 .ttf 放入 assets/fonts/）')
  }

  let out =
    '/* styles/fonts.wxss — 本地 .ttf 字体 base64 内联（Skyline @font-face 仅支持 ttf 且不支持相对路径）\n' +
    ' * 原始 .ttf 目录请在 project.config.json packOptions.ignore 中排除，仅此 base64 进包。\n' +
    ' * 自动生成：node scripts/gen-fonts-wxss.js，请勿手改。 */\n\n'

  for (const f of list) {
    const absFile = resolveInsideRoot(rootDir, f.file)
    const b64 = fs.readFileSync(absFile).toString('base64')
    const family = sanitizeCssToken(f.family, 'CustomFont')
    const style = sanitizeCssToken(f.style, 'normal')
    const weight = sanitizeCssToken(f.weight, '400')
    out +=
      '@font-face {\n' +
      `  font-family: "${family}";\n` +
      `  font-style: ${style};\n` +
      `  font-weight: ${weight};\n` +
      `  src: url("data:font/ttf;base64,${b64}") format("truetype");\n` +
      '}\n\n'
  }

  const dest = resolveInsideRoot(rootDir, outRel)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, out, 'utf8')
  return { dest, sizeBytes: fs.statSync(dest).size, count: list.length }
}

if (require.main === module) {
  const argv = process.argv.slice(2)
  let cfgFile = ''
  let outRel = 'styles/fonts.wxss'
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--config') cfgFile = argv[++i] || ''
    else if (argv[i] === '--out') outRel = argv[++i] || outRel
  }
  const rootDir = process.cwd()
  const fonts = cfgFile ? JSON.parse(fs.readFileSync(path.resolve(rootDir, cfgFile), 'utf8')) : undefined
  const res = generateFontsWxss({ rootDir, fonts, outRel })
  console.log(`✓ ${outRel} written (${res.count} fonts, ${(res.sizeBytes / 1024).toFixed(0)} KB)`)
}

module.exports = { inferFontsFromDir, sanitizeCssToken, resolveInsideRoot, generateFontsWxss }
