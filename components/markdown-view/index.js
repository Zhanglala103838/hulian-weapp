// components/markdown-view/index.js — 轻量纯原生 Markdown 渲染器（零第三方依赖）
function parseInline(text) {
  const tokens = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
  let lastIndex = 0
  let match = re.exec(text)
  while (match) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: text.slice(lastIndex, match.index) })
    }
    const raw = match[0]
    if (raw.startsWith('`')) {
      tokens.push({ type: 'code', text: raw.slice(1, -1) })
    } else if (raw.startsWith('**')) {
      tokens.push({ type: 'bold', text: raw.slice(2, -2) })
    } else {
      tokens.push({ type: 'italic', text: raw.slice(1, -1) })
    }
    lastIndex = re.lastIndex
    match = re.exec(text)
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', text: text.slice(lastIndex) })
  }
  return tokens.length ? tokens : [{ type: 'text', text }]
}

function parseMarkdown(content) {
  const src = String(content || '').replace(/\r\n/g, '\n')
  if (!src.trim()) return []
  const lines = src.split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length) i += 1
      blocks.push({
        type: 'code',
        language: lang || 'code',
        code: codeLines.join('\n'),
      })
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' })
      i += 1
      continue
    }

    // Headings h1-h3
    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/)
    if (hMatch) {
      const level = hMatch[1].length
      blocks.push({
        type: `h${level}`,
        tokens: parseInline(hMatch[2].trim()),
      })
      i += 1
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      blocks.push({
        type: 'quote',
        tokens: parseInline(quoteLines.join(' ')),
      })
      continue
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(parseInline(lines[i].trim().replace(/^[-*+]\s+/, '')))
        i += 1
      }
      blocks.push({ type: 'list', items })
      continue
    }

    // Paragraph (merge consecutive plain lines)
    const paraLines = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }
    blocks.push({
      type: 'paragraph',
      tokens: parseInline(paraLines.join(' ')),
    })
  }

  return blocks
}

Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    content: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
  data: {
    blocks: [],
    copiedIndex: -1,
  },
  observers: {
    content(val) {
      this.setData({ blocks: parseMarkdown(val) })
    },
  },
  lifetimes: {
    attached() {
      this.setData({ blocks: parseMarkdown(this.data.content) })
    },
    detached() {
      if (this._copyTimer) {
        clearTimeout(this._copyTimer)
        this._copyTimer = null
      }
    },
  },
  methods: {
    onCopyCode(e) {
      const { code, index } = e.currentTarget.dataset
      if (!code) return
      wx.setClipboardData({
        data: code,
        success: () => {
          this.setData({ copiedIndex: index })
          if (this._copyTimer) clearTimeout(this._copyTimer)
          this._copyTimer = setTimeout(() => {
            this._copyTimer = null
            this.setData({ copiedIndex: -1 })
          }, 1500)
        },
      })
    },
  },
})
