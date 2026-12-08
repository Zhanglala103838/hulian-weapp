#!/usr/bin/env node
// scripts/check-template-purity.js — 母版防业务污染守卫
// 机械化校验 pages/ 与 api/modules/ 白名单，防止业务代码混入通用组件库母版。
const fs = require('fs')
const path = require('path')

const RULES = [
  {
    dir: 'pages',
    allow: ['demo', 'home', 'my', 'login', 'webview', 'network-error'],
    rule: '§8 规矩1/3：本仓库永不写业务代码，demo 是唯一功能页。新页面请在 clone 出去的项目里加。',
  },
  {
    dir: 'api/modules',
    allow: ['auth.js', 'common.js'],
    rule: '§8 规矩1：api/modules 只允许 auth/common 骨架，业务域接口写在 clone 出去的项目里。',
  },
]

let failed = false
for (const { dir, allow, rule } of RULES) {
  const abs = path.join(__dirname, '..', dir)
  if (!fs.existsSync(abs)) continue
  for (const name of fs.readdirSync(abs)) {
    if (name === '.DS_Store') continue
    if (!allow.includes(name)) {
      console.error(`✗ ${dir}/${name} 不在模板白名单内\n  ${rule}`)
      failed = true
    }
  }
}
if (failed) process.exit(1)
console.log('✓ template purity ok')
