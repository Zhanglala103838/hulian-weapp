// pages/demo/typography/index.js — 类目：排版与动效文字（14 个组件活示例）
import { themeBehavior } from '../../../behaviors/theme'
import { demoFocusBehavior } from '../../../behaviors/demoFocus'
const { syncNavCompact } = require('../../../utils/pageScaffold')

const SAMPLE_CODE = `// 微信小程序原生组件规范
Component({
  options: { styleIsolation: 'apply-shared' },
  properties: { title: { type: String, value: 'Hello' } },
})`

const SAMPLE_LONG_TEXT =
  '本模板库坚持微信小程序原生优先原则，零第三方 UI 库依赖，全面兼容 Skyline 渲染引擎与暗色语义令牌体系。排版组件从语义标题、正文章节到动效文字与轻量 Markdown 渲染一应俱全，帮助业务团队在保持极小包体积的同时，交付克制、清晰、高完成度的移动端阅读与交互体验。'

const SAMPLE_MARKDOWN = `# 轻量原生 Markdown 渲染器

支持 **加粗强调**、*斜体* 与 \`inline code\` 语法，零第三方依赖，直接消费主题令牌。

## 核心特性
- 标题层级：支持 H1 ~ H3 自动排版
- 列表与引用：适合公告、帮助文档与更新日志
- 代码块：支持横向滚动与一键复制

> 设计原则：克制留白，让内容成为视觉主角。

\`\`\`js
const greeting = 'Hello MiniProgram'
console.log(greeting)
\`\`\`

---

以上内容均由纯原生 WXML 数组渲染完成。`

Page({
  behaviors: [themeBehavior, demoFocusBehavior],
  data: {
    navCompact: false,
    sampleCode: SAMPLE_CODE,
    sampleLongText: SAMPLE_LONG_TEXT,
    sampleMarkdown: SAMPLE_MARKDOWN,
    typingTexts: [
      '微信小程序原生优先',
      '零第三方依赖，Skyline 就绪',
      '三层语义设计令牌驱动',
    ],
    rotateWords: ['更轻快', '更克制', '更一致', '更优雅'],
    kbdSearch: ['⌘', 'K'],
    kbdSave: ['Ctrl', 'Shift', 'S'],
    blurActive: true,
    glitchActive: true,
    tickerAmount: 128456.8,
    tickerUsers: 9842,
  },

  onPageScroll(e) {
    syncNavCompact(this, e)
  },

  onUnload() {
    if (this._blurTimer) {
      clearTimeout(this._blurTimer)
      this._blurTimer = null
    }
  },

  onReplayBlur() {
    this.setData({ blurActive: false })
    if (this._blurTimer) clearTimeout(this._blurTimer)
    this._blurTimer = setTimeout(() => {
      this.setData({ blurActive: true })
      this._blurTimer = null
    }, 120)
  },

  onToggleGlitch() {
    this.setData({ glitchActive: !this.data.glitchActive })
  },

  onRandomTicker() {
    const amount = Number((Math.random() * 900000 + 10000).toFixed(2))
    const users = Math.floor(Math.random() * 50000 + 1000)
    this.setData({ tickerAmount: amount, tickerUsers: users })
  },
})
