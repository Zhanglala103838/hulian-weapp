// components/heading/index.js — 语义标题（level 1~6, weight, align, truncate）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 标题级别 1~6
    level: { type: Number, value: 2 },
    // 字重：normal | medium | semibold | bold
    weight: { type: String, value: 'semibold' },
    // 对齐：left | center | right
    align: { type: String, value: 'left' },
    // 单行省略
    truncate: { type: Boolean, value: false },
    // 可选文本属性（未传时使用默认插槽）
    text: { type: String, value: '' },
    customStyle: { type: String, value: '' },
  },
})
