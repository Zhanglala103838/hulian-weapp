#!/usr/bin/env node
// scripts/check-pitfalls.js — 微信小程序高频踩坑静态守卫
// 扫描源码目录（pages / components / utils / api / behaviors / custom-tab-bar / store / app.js）：
//   1. deprecated-system-info:      禁用已废弃 wx.getSystemInfo / wx.getSystemInfoSync（改用三件套）
//   2. ios-hyphen-date:             禁用 new Date('YYYY-MM-DD...') 连字符字面量（iOS 返回 NaN，需用 '/'）
//   3. navigate-to-tabbar:          拦截 wx.navigateTo 静态指向 app.json tabBar.list 中的路径
//   4. deprecated-autofocus:        拦截 WXML 废弃属性 auto-focus（体验评分审计报错）
//   5. component-wxss-selector:     拦截自定义组件 WXSS 中微信禁用的标签名 / ID / 属性 / 通配符选择器
//   6. incompatible-component-prop: 拦截传给子组件属性的类型不兼容字面量或页面初始 data 未声明字段
//
// 行尾注释 `// allow-pitfall`、`/* allow-pitfall */` 或 `<!-- allow-pitfall -->` 可按需豁免。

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

function kebabToCamel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
}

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
      if (/\.(js|wxml|wxss)$/.test(entry.name)) out.push(path.join(dir, entry.name))
    }
  }
}

function isComponentWxssFile(absWxssPath) {
  const jsonPath = absWxssPath.replace(/\.wxss$/, '.json')
  if (!fs.existsSync(jsonPath)) return false
  try {
    const cfg = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
    return Boolean(cfg && cfg.component === true)
  } catch (e) {
    return false
  }
}

function scanComponentWxss(content, relFile) {
  const violations = []
  const rawLines = content.split(/\r?\n/)
  const stripped = content.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))

  function parseBlock(str, baseOffset) {
    let depth = 0
    let start = 0
    let inKeyframes = false
    let kfDepth = 0

    for (let i = 0; i < str.length; i++) {
      const ch = str[i]
      if (ch === '{') {
        const rawPre = str.slice(start, i)
        const trimmedPre = rawPre.trim()
        if (!inKeyframes) {
          if (/^@(?:-webkit-)?keyframes\b/i.test(trimmedPre)) {
            inKeyframes = true
            kfDepth = 1
          } else if (/^@(?:media|supports)\b/i.test(trimmedPre)) {
            let d = 1
            let j = i + 1
            while (j < str.length && d > 0) {
              if (str[j] === '{') d++
              else if (str[j] === '}') d--
              j++
            }
            parseBlock(str.slice(i + 1, j - 1), baseOffset + i + 1)
            i = j - 1
            start = j
            continue
          } else if (depth === 0) {
            const withoutImports = rawPre.replace(/(?:^|\n)\s*@(?:import|charset)\s+[^;]+;/g, (m) =>
              m.replace(/[^\n]/g, ' ')
            )
            if (!withoutImports.trim().startsWith('@')) {
              checkSelectorGroup(withoutImports, baseOffset + start)
            }
          }
        } else {
          kfDepth++
        }
        depth++
        start = i + 1
      } else if (ch === '}') {
        depth--
        if (inKeyframes) {
          kfDepth--
          if (kfDepth === 0) inKeyframes = false
        }
        start = i + 1
      }
    }
  }

  function checkSelectorGroup(selGroupText, groupOffset) {
    let partStart = 0
    for (let i = 0; i <= selGroupText.length; i++) {
      if (i === selGroupText.length || selGroupText[i] === ',') {
        const rawPart = selGroupText.slice(partStart, i)
        const sel = rawPart.trim()
        if (sel) {
          const leadingWs = rawPart.length - rawPart.trimStart().length
          const absPos = groupOffset + partStart + leadingWs
          const lineNo = stripped.slice(0, absPos).split('\n').length
          const rawLine = rawLines[lineNo - 1] || ''
          if (!rawLine.includes('allow-pitfall')) {
            const reason = detectDisallowedComponentSelector(sel)
            if (reason) {
              violations.push({
                file: relFile,
                line: lineNo,
                kind: 'component-wxss-selector',
                snippet: `${sel} (${reason})`,
              })
            }
          }
        }
        partStart = i + 1
      }
    }
  }

  parseBlock(stripped, 0)
  return violations
}

function detectDisallowedComponentSelector(sel) {
  if (/#[a-zA-Z_-]/.test(sel)) return 'ID selector'
  if (/\[[^\]]+\]/.test(sel)) return 'attribute selector'
  const cleaned = sel
    .replace(/:host(?:-context)?\([^)]*\)/g, ':host')
    .replace(/:not\(([^)]*)\)/g, ' $1 ')
    .replace(/::?[a-zA-Z-]+(?:\([^)]*\))?/g, '')
  const tokens = cleaned
    .split(/[\s>+~]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  for (const tok of tokens) {
    if (tok === '*') return 'universal selector *'
    if (!tok.startsWith('.')) return `tag selector "${tok}"`
  }
  return null
}

function extractComponentPropTypes(jsPath) {
  if (!fs.existsSync(jsPath)) return null
  const src = fs.readFileSync(jsPath, 'utf8')
  const m = src.match(/\bproperties\s*:\s*\{/)
  if (!m) return {}
  const idx = m.index + m[0].length - 1
  let depth = 0
  let end = idx
  for (let i = idx; i < src.length; i++) {
    if (src[i] === '{') depth++
    else if (src[i] === '}') {
      depth--
      if (depth === 0) {
        end = i
        break
      }
    }
  }
  const block = src.slice(idx + 1, end)
  const props = {}
  let pos = 0
  while (pos < block.length) {
    const ws = block.slice(pos).match(/^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/)
    if (ws) pos += ws[0].length
    if (pos >= block.length) break
    const km = block.slice(pos).match(/^([a-zA-Z_$][\w$]*)\s*:\s*/)
    if (!km) {
      pos++
      continue
    }
    const propName = km[1]
    pos += km[0].length
    if (block[pos] === '{') {
      let bd = 0
      const bStart = pos
      for (; pos < block.length; pos++) {
        if (block[pos] === '{') bd++
        else if (block[pos] === '}') {
          bd--
          if (bd === 0) {
            pos++
            break
          }
        }
      }
      const pBody = block.slice(bStart, pos)
      const types = []
      const tm = pBody.match(/\btype\s*:\s*(String|Number|Boolean|Array|Object|null)\b/)
      if (tm && tm[1] !== 'null') types.push(tm[1])
      const om = pBody.match(/\boptionalTypes\s*:\s*\[([^\]]*)\]/)
      if (om) {
        for (const t of om[1].matchAll(/\b(String|Number|Boolean|Array|Object)\b/g)) {
          types.push(t[1])
        }
      }
      if (types.length) props[propName] = types
    } else {
      const tm = block.slice(pos).match(/^(String|Number|Boolean|Array|Object)\b/)
      if (tm) {
        props[propName] = [tm[1]]
        pos += tm[0].length
      }
    }
    while (pos < block.length && block[pos] !== ',') pos++
    if (block[pos] === ',') pos++
  }
  return props
}

function extractStaticDataInfo(jsPath) {
  if (!fs.existsSync(jsPath)) return { hasLiteralData: false, hasSpread: true, keys: new Map() }
  const src = fs.readFileSync(jsPath, 'utf8')
  const keys = new Map()
  let hasLiteralData = false
  let hasSpread = false

  if (/\bthemeBehavior\b/.test(src)) {
    keys.set('themeClass', 'String')
    keys.set('themeStyle', 'String')
    keys.set('colorMode', 'String')
    keys.set('fontScale', 'Number')
  }
  if (/\bdemoFocusBehavior\b/.test(src)) {
    keys.set('focusComp', 'String')
    keys.set('focusDesc', 'String')
  }

  for (const section of ['data', 'properties']) {
    const re = new RegExp(`\\b${section}\\s*:\\s*\\{`, 'g')
    let m
    while ((m = re.exec(src)) !== null) {
      if (section === 'data') hasLiteralData = true
      const idx = m.index + m[0].length - 1
      let depth = 0
      let end = idx
      for (let i = idx; i < src.length; i++) {
        if (src[i] === '{') depth++
        else if (src[i] === '}') {
          depth--
          if (depth === 0) {
            end = i
            break
          }
        }
      }
      const block = src.slice(idx + 1, end)
      let pos = 0
      while (pos < block.length) {
        const ws = block.slice(pos).match(/^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/)
        if (ws) pos += ws[0].length
        if (pos >= block.length) break
        if (block.slice(pos).startsWith('...')) {
          if (section === 'data') hasSpread = true
          while (pos < block.length && block[pos] !== ',' && block[pos] !== '\n') pos++
          if (block[pos] === ',') pos++
          continue
        }
        const km = block.slice(pos).match(/^([a-zA-Z_$][\w$]*)\s*:\s*/)
        if (!km) {
          pos++
          continue
        }
        const k = km[1]
        pos += km[0].length
        let d1 = 0
        let d2 = 0
        let d3 = 0
        let inStr = null
        const vStart = pos
        for (; pos < block.length; pos++) {
          const c = block[pos]
          if (inStr) {
            if (c === '\\') pos++
            else if (c === inStr) inStr = null
            continue
          }
          if (c === '"' || c === "'" || c === '`') {
            inStr = c
            continue
          }
          if (c === '{') d1++
          else if (c === '}') d1--
          else if (c === '[') d2++
          else if (c === ']') d2--
          else if (c === '(') d3++
          else if (c === ')') d3--
          else if (c === ',' && d1 === 0 && d2 === 0 && d3 === 0) break
        }
        const val = block.slice(vStart, pos).trim()
        let kind = 'expr'
        if (section === 'properties') kind = 'prop'
        else if (val.startsWith('[')) kind = 'Array'
        else if (val.startsWith('{')) kind = 'Object'
        else if (/^["'`]/.test(val)) kind = 'String'
        else if (/^-?\d+(?:\.\d+)?$/.test(val)) kind = 'Number'
        else if (/^(?:true|false)$/.test(val)) kind = 'Boolean'
        else if (val === 'null') kind = 'null'
        else if (val === 'undefined') kind = 'undefined'
        keys.set(k, kind)
        if (block[pos] === ',') pos++
      }
    }
  }

  return { hasLiteralData, hasSpread, keys }
}

function scanComponentPropBindings(root, files) {
  const violations = []
  let globalComps = {}
  const appJsonPath = path.join(root, 'app.json')
  if (fs.existsSync(appJsonPath)) {
    try {
      const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'))
      globalComps = appJson.usingComponents || {}
    } catch (e) {}
  }

  const propCache = new Map()
  function resolveCompJs(fromDir, compRef) {
    const p = compRef.startsWith('/') ? path.join(root, compRef.slice(1)) : path.resolve(fromDir, compRef)
    if (fs.existsSync(p + '.js')) return p + '.js'
    if (fs.existsSync(path.join(p, 'index.js'))) return path.join(p, 'index.js')
    return null
  }

  for (const abs of files) {
    if (!abs.endsWith('.wxml')) continue
    const rel = path.relative(root, abs).replace(/\\/g, '/')
    if (IGNORE_FILES.has(rel)) continue
    const jsonPath = abs.replace(/\.wxml$/, '.json')
    const jsPath = abs.replace(/\.wxml$/, '.js')
    if (!fs.existsSync(jsonPath) || !fs.existsSync(jsPath)) continue

    let cfg
    try {
      cfg = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
    } catch (e) {
      continue
    }
    const using = { ...globalComps, ...(cfg.usingComponents || {}) }
    const tagMap = {}
    for (const [tag, ref] of Object.entries(using)) {
      const cjs = resolveCompJs(path.dirname(jsonPath), String(ref))
      if (!cjs) continue
      if (!propCache.has(cjs)) propCache.set(cjs, extractComponentPropTypes(cjs))
      tagMap[tag] = propCache.get(cjs)
    }
    const tagNames = Object.keys(tagMap).sort((a, b) => b.length - a.length)
    if (!tagNames.length) continue

    const { hasLiteralData, hasSpread, keys: dataKeys } = extractStaticDataInfo(jsPath)
    const rawWxml = fs.readFileSync(abs, 'utf8')
    const rawLines = rawWxml.split(/\r?\n/)
    const wxml = rawWxml
      .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/<template\s+name="[^"]*"[\s\S]*?<\/template>/g, (m) => m.replace(/[^\n]/g, ' '))

    const loopVars = new Set(['item', 'index'])
    for (const m of wxml.matchAll(/wx:for-(?:item|index)="([^"]+)"/g)) loopVars.add(m[1])

    const escapedTags = tagNames.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
    const tagRe = new RegExp(`<(${escapedTags})\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'g')
    let tm
    while ((tm = tagRe.exec(wxml)) !== null) {
      const tag = tm[1]
      const attrsStr = tm[2]
      const props = tagMap[tag]
      if (!props) continue

      const lineNo = wxml.slice(0, tm.index).split('\n').length
      const tagRawBlock = rawWxml.slice(tm.index, tm.index + tm[0].length)
      if ((rawLines[lineNo - 1] || '').includes('allow-pitfall') || tagRawBlock.includes('allow-pitfall')) {
        continue
      }

      const attrRe = /([a-zA-Z_:][\w:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g
      let am
      while ((am = attrRe.exec(attrsStr)) !== null) {
        const rawAttr = am[1]
        if (/^(?:bind|catch|mut-bind|capture-|wx:|data-|id$|class$|style$|slot$|generic:)/.test(rawAttr)) {
          continue
        }
        const propName = props[rawAttr] ? rawAttr : props[kebabToCamel(rawAttr)] ? kebabToCamel(rawAttr) : null
        if (!propName) continue
        const types = props[propName]
        const hasVal = am[2] !== undefined || am[3] !== undefined
        const val = am[2] !== undefined ? am[2] : am[3]

        if (!hasVal) {
          if (!types.includes('Boolean')) {
            violations.push({
              file: rel,
              line: lineNo,
              kind: 'incompatible-component-prop',
              snippet: `<${tag} ${rawAttr}> expects ${types.join('|')}, got boolean shorthand`,
            })
          }
          continue
        }

        if (!val.includes('{{')) {
          if (!types.includes('String')) {
            if (types.includes('Number') && val.trim() !== '' && !Number.isNaN(Number(val))) continue
            violations.push({
              file: rel,
              line: lineNo,
              kind: 'incompatible-component-prop',
              snippet: `<${tag} ${rawAttr}="${val}"> expects ${types.join('|')}, got static string`,
            })
          }
          continue
        }

        const pure = val.match(/^\s*\{\{\s*([a-zA-Z_$][\w$]*)\s*\}\}\s*$/)
        if (!pure) continue
        const ident = pure[1]
        if (ident === 'true' || ident === 'false') {
          if (!types.includes('Boolean')) {
            violations.push({
              file: rel,
              line: lineNo,
              kind: 'incompatible-component-prop',
              snippet: `<${tag} ${rawAttr}="${val}"> expects ${types.join('|')}, got Boolean`,
            })
          }
          continue
        }
        if (loopVars.has(ident)) continue
        if (!hasLiteralData || hasSpread) continue

        if (!dataKeys.has(ident)) {
          violations.push({
            file: rel,
            line: lineNo,
            kind: 'incompatible-component-prop',
            snippet: `<${tag} ${rawAttr}="${val}"> bound key "${ident}" missing from initial data{}`,
          })
        } else {
          const k = dataKeys.get(ident)
          if (['Array', 'Object', 'String', 'Number', 'Boolean'].includes(k) && !types.includes(k)) {
            violations.push({
              file: rel,
              line: lineNo,
              kind: 'incompatible-component-prop',
              snippet: `<${tag} ${rawAttr}="${val}"> data.${ident} is ${k}, expected ${types.join('|')}`,
            })
          } else if ((k === 'null' && !types.includes('Object')) || k === 'undefined') {
            violations.push({
              file: rel,
              line: lineNo,
              kind: 'incompatible-component-prop',
              snippet: `<${tag} ${rawAttr}="${val}"> data.${ident} is ${k}, expected ${types.join('|')}`,
            })
          }
        }
      }
    }
  }

  return violations
}

function scanSource(content, relFile, tabPaths = new Set(), options = {}) {
  if (relFile.endsWith('.wxss')) {
    if (options.isComponentWxss === false) return []
    return scanComponentWxss(content, relFile)
  }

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
    if (abs.endsWith('.wxss') && !isComponentWxssFile(abs)) continue
    const content = fs.readFileSync(abs, 'utf8')
    all.push(...scanSource(content, rel, tabPaths, { isComponentWxss: true }))
  }
  if (options.checkProps !== false) {
    all.push(...scanComponentPropBindings(root, files))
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

module.exports = {
  scanSource,
  scanComponentWxss,
  scanComponentPropBindings,
  scanRepo,
  loadTabBarPaths,
}
