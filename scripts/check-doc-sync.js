#!/usr/bin/env node
// scripts/check-doc-sync.js — 注册表与文档统计数字一致性守卫（防止 README / 官网 / registry / types 数字滞后）
const fs = require('fs')
const path = require('path')
const { buildRegistry } = require('./generate-registry')

function checkDocSync(root, options = {}) {
  const violations = []
  const live = options.liveRegistry || buildRegistry()
  const { components, templates, utils, behaviors, categories } = live.summary

  // 1. docs/registry.json 与实时资产对齐
  const regPath = path.join(root, 'docs', 'registry.json')
  if (!fs.existsSync(regPath)) {
    violations.push({ file: 'docs/registry.json', kind: 'missing-registry', message: '缺少 docs/registry.json，请运行 npm run registry' })
  } else {
    try {
      const disk = JSON.parse(fs.readFileSync(regPath, 'utf8'))
      const keys = ['components', 'templates', 'utils', 'behaviors', 'categories']
      for (const k of keys) {
        if (!disk.summary || disk.summary[k] !== live.summary[k]) {
          violations.push({
            file: 'docs/registry.json',
            kind: 'stale-registry-summary',
            message: `summary.${k} 磁盘值=${disk.summary && disk.summary[k]}，实时值=${live.summary[k]}，请运行 npm run registry`,
          })
        }
      }
    } catch (e) {
      violations.push({ file: 'docs/registry.json', kind: 'invalid-registry-json', message: e.message })
    }
  }

  // 2. README.md 数字校验
  const readmePath = path.join(root, 'README.md')
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, 'utf8')
    if (!readme.includes(`${components} 个`)) {
      violations.push({
        file: 'README.md',
        kind: 'stale-readme-components',
        message: `README.md 未包含当前组件数 "${components} 个"`,
      })
    }
    if (/(?:44|45|176)\s*个(?:久经验证的|原生|x-\*)?\s*组件/.test(readme) || /走查\s*45\s*组件/.test(readme)) {
      violations.push({
        file: 'README.md',
        kind: 'legacy-readme-count',
        message: 'README.md 仍残留历史滞后组件数字（44/45/176）',
      })
    }
  }

  // 3. site/index.html 官网统计卡校验
  const sitePath = path.join(root, 'site', 'index.html')
  if (fs.existsSync(sitePath)) {
    const site = fs.readFileSync(sitePath, 'utf8')
    const expectedStat = `<div class="stat"><b>${components}</b><span>内置组件</span></div>`
    if (!site.includes(expectedStat)) {
      violations.push({
        file: 'site/index.html',
        kind: 'stale-site-hero-stat',
        message: `site/index.html 顶部统计卡未同步为 ${components} 内置组件`,
      })
    }
    if (!site.includes(`<h3>utils</h3><span class="count">${utils}</span>`)) {
      violations.push({
        file: 'site/index.html',
        kind: 'stale-site-utils-count',
        message: `site/index.html utils 数量未同步为 ${utils}`,
      })
    }
    if (!site.includes(`<h3>behaviors</h3><span class="count">${behaviors}</span>`)) {
      violations.push({
        file: 'site/index.html',
        kind: 'stale-site-behaviors-count',
        message: `site/index.html behaviors 数量未同步为 ${behaviors}`,
      })
    }
    if (/(?:45|176)\s*(?:个久经验证的|个|原生)组件/.test(site)) {
      violations.push({
        file: 'site/index.html',
        kind: 'legacy-site-count',
        message: 'site/index.html 仍残留历史滞后组件数字（45/176）',
      })
    }
  }

  // 4. types/components.d.ts 组件声明数量对齐（若已生成）
  const dtsPath = path.join(root, 'types', 'components.d.ts')
  if (fs.existsSync(dtsPath)) {
    const dts = fs.readFileSync(dtsPath, 'utf8')
    const m = dts.match(/@component-count\s+(\d+)/)
    if (!m || Number(m[1]) !== components) {
      violations.push({
        file: 'types/components.d.ts',
        kind: 'stale-component-dts',
        message: `types/components.d.ts 声明组件数(${m ? m[1] : 'missing'})与实时组件数(${components})不一致，请运行 npm run types`,
      })
    }
  }

  return {
    violations,
    summary: { components, categories, templates, utils, behaviors },
  }
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..')
  const { violations, summary } = checkDocSync(root)
  if (violations.length > 0) {
    console.error(`[check-doc-sync] 发现 ${violations.length} 处文档/注册表不同步：`)
    for (const v of violations) {
      console.error(`  ${v.file} [${v.kind}] ${v.message}`)
    }
    process.exit(1)
  }
  console.log(
    `[check-doc-sync] PASS (${summary.components} components, ${summary.categories} categories, ${summary.templates} templates, ${summary.utils} utils, ${summary.behaviors} behaviors)`
  )
}

module.exports = { checkDocSync }
