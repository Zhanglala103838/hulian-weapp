// components/stack/index.js — 弹性堆叠布局容器（源自 Hulian UI Stack，小程序 rpx 优先）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    // 'column' | 'row'
    direction: { type: String, value: 'column' },
    // 间距（rpx）
    gap: { type: Number, value: 16 },
    // 'start' | 'center' | 'end' | 'stretch' | 'baseline'
    align: { type: String, value: 'stretch' },
    // 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
    justify: { type: String, value: 'start' },
    wrap: { type: Boolean, value: false },
    inline: { type: Boolean, value: false },
    customStyle: { type: String, value: '' },
  },
})
