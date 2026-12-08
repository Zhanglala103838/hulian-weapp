#!/usr/bin/env node
// scripts/e2e-smoke.js — 基于 miniprogram-automator 的微信开发者工具真机级 UI 冒烟回归（npm run test:e2e）
//
// 支持两种连接模式：
//   1. 已打开微信开发者工具并开启安全服务端口：
//      WECHAT_DEVTOOLS_PORT=9420 npm run test:e2e
//      （或 WECHAT_DEVTOOLS_WS=ws://127.0.0.1:9420 npm run test:e2e）
//   2. 自动通过开发者工具 CLI 启动本项目：
//      npm run test:e2e
//      （默认探测 macOS /Applications/wechatwebdevtools.app/Contents/MacOS/cli，或通过 WECHAT_DEVTOOLS_CLI 指定）
//
// 加上 `--require` 参数可在未安装 automator 或未打开工具时返回非 0 退出码（用于专用 GUI 回归机）。

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const PROJECT_ROOT = path.resolve(__dirname, '..')
const DEFAULT_MAC_CLI = '/Applications/wechatwebdevtools.app/Contents/MacOS/cli'

function loadAutomator() {
  try {
    return require('miniprogram-automator')
  } catch (e) {
    return null
  }
}

async function connectMiniProgram(automator) {
  const wsEndpoint =
    process.env.WECHAT_DEVTOOLS_WS ||
    (process.env.WECHAT_DEVTOOLS_PORT ? `ws://127.0.0.1:${process.env.WECHAT_DEVTOOLS_PORT}` : '')

  if (wsEndpoint) {
    console.log(`[e2e-smoke] 正在连接已开启的开发者工具自动化端口: ${wsEndpoint}`)
    return {
      miniProgram: await automator.connect({ wsEndpoint }),
      mode: 'connect',
    }
  }

  const cliPath = process.env.WECHAT_DEVTOOLS_CLI || DEFAULT_MAC_CLI
  if (!fs.existsSync(cliPath)) {
    throw new Error(`未找到微信开发者工具 CLI (${cliPath})，请设置 WECHAT_DEVTOOLS_CLI 或 WECHAT_DEVTOOLS_PORT`)
  }

  console.log(`[e2e-smoke] 正在通过 CLI 启动微信开发者工具并加载项目: ${PROJECT_ROOT}`)
  return {
    miniProgram: await automator.launch({
      cliPath,
      projectPath: PROJECT_ROOT,
    }),
    mode: 'launch',
  }
}

async function runSmokeSuite(miniProgram) {
  const pageErrors = []
  miniProgram.on('exception', (err) => {
    pageErrors.push(err)
  })

  // 1. 首页骨架挂载校验
  console.log('[e2e-smoke] 1/5 巡检首页 pages/home/index ...')
  const homePage = await miniProgram.reLaunch('/pages/home/index')
  await homePage.waitFor(400)
  const homeNav = await homePage.$('x-nav-bar')
  assert.ok(homeNav, '首页 x-nav-bar 应正常挂载渲染')

  // 2. 组件目录索引页（184 组件检索与类目过滤）
  console.log('[e2e-smoke] 2/5 巡检组件总目录 pages/demo/index（搜索与分组筛选）...')
  const demoPage = await miniProgram.reLaunch('/pages/demo/index')
  await demoPage.waitFor(500)
  const demoData = await demoPage.data()
  assert.ok(demoData.totalCount >= 180, `demo 目录组件数异常: ${demoData.totalCount}`)

  await demoPage.callMethod('onSearchInput', { detail: { value: 'button' } })
  await demoPage.waitFor(200)
  const searchedData = await demoPage.data()
  assert.ok(
    Array.isArray(searchedData.searchResults) && searchedData.searchResults.length > 0,
    '搜索 "button" 应命中组件结果'
  )
  await demoPage.callMethod('onClearSearch')

  // 3. 主题与暗色模式实验室
  console.log('[e2e-smoke] 3/5 巡检主题实验室 pages/demo/themes/index（换肤与暗色模式联动）...')
  const themePage = await miniProgram.navigateTo('/pages/demo/themes/index')
  await themePage.waitFor(400)
  const themeData = await themePage.data()
  assert.ok(themeData, '主题实验室页面数据应成功初始化')

  // 4. 表单核心控件子页渲染与点击交互
  console.log('[e2e-smoke] 4/5 巡检核心表单组件页 pages/demo/forms-kit/index ...')
  const formsPage = await miniProgram.navigateTo('/pages/demo/forms-kit/index')
  await formsPage.waitFor(500)
  const xButton = await formsPage.$('x-button')
  const xStepper = await formsPage.$('x-stepper-input')
  const xSwitch = await formsPage.$('x-switch-control')
  assert.ok(xButton, 'forms-kit 页应成功渲染 <x-button>')
  assert.ok(xStepper, 'forms-kit 页应成功渲染 <x-stepper-input>')
  assert.ok(xSwitch, 'forms-kit 页应成功渲染 <x-switch-control>')

  // 5. 浮层弹窗子页与业务区块页挂载
  console.log('[e2e-smoke] 5/5 巡检浮层组件页 pages/demo/overlay/index 与业务区块页 ...')
  const overlayPage = await miniProgram.navigateTo('/pages/demo/overlay/index')
  await overlayPage.waitFor(400)
  const xActionSheet = await overlayPage.$('x-action-sheet')
  assert.ok(xActionSheet, 'overlay 页应成功渲染 <x-action-sheet>')

  const blocksPage = await miniProgram.reLaunch('/pages/demo/blocks/index')
  await blocksPage.waitFor(400)
  const blocksData = await blocksPage.data()
  assert.ok(blocksData, '业务区块工作台应正常挂载')

  assert.equal(
    pageErrors.length,
    0,
    `冒烟巡检期间捕获到 ${pageErrors.length} 个运行时异常: ${JSON.stringify(pageErrors)}`
  )
}

async function main() {
  const strictRequired = process.argv.includes('--require')
  const automator = loadAutomator()

  if (!automator) {
    const msg = [
      '[e2e-smoke] 未检测到本地安装的 miniprogram-automator（为保持模板零冗余依赖，默认按需安装）。',
      '  本地启用微信开发者工具 E2E 冒烟只需两步：',
      '  1) npm install --no-save miniprogram-automator',
      '  2) 打开微信开发者工具 → 设置 → 安全设置 → 开启「服务端口」，然后运行：',
      '     npm run test:e2e   （或 WECHAT_DEVTOOLS_PORT=<端口> npm run test:e2e）',
    ].join('\n')
    if (strictRequired) {
      console.error(msg)
      process.exit(1)
    }
    console.log(msg)
    return
  }

  let session = null
  try {
    session = await connectMiniProgram(automator)
  } catch (err) {
    const msg = `[e2e-smoke] 无法连接微信开发者工具 (${err.message})。\n  请确认已打开微信开发者工具并在「设置 → 安全设置」中开启服务端口。`
    if (strictRequired) {
      console.error(msg)
      process.exit(1)
    }
    console.log(msg)
    return
  }

  try {
    await runSmokeSuite(session.miniProgram)
    console.log('[e2e-smoke] ✓ 四层工作台与核心组件 UI 冒烟全部通过 (0 runtime exceptions)')
  } finally {
    if (session.mode === 'connect') {
      session.miniProgram.disconnect()
    } else {
      await session.miniProgram.close()
    }
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('[e2e-smoke] ✗ 冒烟失败:', err)
    process.exit(1)
  })
}

module.exports = { runSmokeSuite }
