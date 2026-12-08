// components/glitch-text/index.js — 赛博故障撕裂文字（双错位着色层 + clip-path 切片抖动）
Component({
  options: {
    virtualHost: true,
    styleIsolation: 'apply-shared',
  },
  properties: {
    text: { type: String, value: '' },
    active: { type: Boolean, value: true },
    // 故障周期（秒）
    speed: { type: Number, value: 2.4 },
    customStyle: { type: String, value: '' },
  },
})
