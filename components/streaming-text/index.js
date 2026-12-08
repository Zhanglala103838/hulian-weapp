// components/streaming-text/index.js — AI 流式文本（支持闪烁光标）
Component({
  options: {
    styleIsolation: 'apply-shared',
  },

  properties: {
    text: { type: String, value: '' },
    streaming: { type: Boolean, value: false },
    cursorChar: { type: String, value: '▍' },
    selectable: { type: Boolean, value: true },
  },
})
